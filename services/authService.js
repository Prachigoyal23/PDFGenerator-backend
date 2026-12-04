const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = process.env.USERS_FILE || path.join(DATA_DIR, 'users.json');
const SECRET_FILE = path.join(DATA_DIR, '.jwt-secret');
const TOKEN_TTL_SECONDS = (parseInt(process.env.TOKEN_TTL_HOURS, 10) || 12) * 3600;

/* ---------- signing secret ---------- */
let cachedSecret;
const getSecret = () => {
  if (cachedSecret) return cachedSecret;
  const env = process.env.JWT_SECRET;
  if (env && env.length >= 16 && !/your_super_secret/i.test(env)) {
    cachedSecret = env;
    return cachedSecret;
  }
  try {
    cachedSecret = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (cachedSecret) return cachedSecret;
  } catch (_) {
    /* create below */
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  cachedSecret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, cachedSecret, { mode: 0o600 });
  return cachedSecret;
};

/* ---------- passwords (scrypt) ---------- */
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
};

const verifyPassword = (password, stored) => {
  try {
    const [scheme, saltHex, hashHex] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch (_) {
    return false;
  }
};

/* ---------- user store ----------
 * MongoDB when connected (hosting), otherwise a JSON file (local use).
 * Only password hashes are ever stored. */
const { getDBStatus } = require('../config/db');
const User = require('../models/User');

const readFileUsers = () => {
  try {
    const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};
const writeFileUsers = (users) => {
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
  const tmp = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(users, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, USERS_FILE);
};

const norm = (u) => String(u || '').trim().toLowerCase();
const publicUser = (u) => ({ username: u.username, name: u.name || u.username });

const findUser = async (username) => {
  const uname = norm(username);
  if (getDBStatus()) return User.findOne({ username: uname }).lean();
  return readFileUsers().find((u) => u.username === uname) || null;
};

const countUsers = async () => (getDBStatus() ? User.countDocuments() : readFileUsers().length);

const addUser = async ({ username, password, name }) => {
  const uname = norm(username);
  if (!uname || !password) throw new Error('Username and password are required.');
  if (String(password).length < 8) throw new Error('Password must be at least 8 characters.');
  const record = { username: uname, name: name || username, passwordHash: hashPassword(password) };
  if (getDBStatus()) {
    await User.findOneAndUpdate({ username: uname }, record, { upsert: true, new: true, setDefaultsOnInsert: true });
    return;
  }
  const users = readFileUsers().filter((u) => u.username !== uname);
  users.push({ ...record, createdAt: new Date().toISOString() });
  writeFileUsers(users);
};

const deleteUser = async (username) => {
  const uname = norm(username);
  if (getDBStatus()) return (await User.deleteOne({ username: uname })).deletedCount > 0;
  const before = readFileUsers();
  const after = before.filter((u) => u.username !== uname);
  writeFileUsers(after);
  return before.length !== after.length;
};

const listUsers = async () => {
  const users = getDBStatus() ? await User.find().lean() : readFileUsers();
  return users.map((u) => ({ username: u.username, name: u.name, createdAt: u.createdAt }));
};

// Run once after the DB connection attempt:
//  1) bring existing file users into an empty database, 2) optionally create the first user from env
const seedUsers = async () => {
  console.log(`[Auth] Users in ${getDBStatus() ? 'MongoDB' : 'local file'}: ${await countUsers()}`);
  if (getDBStatus() && (await User.countDocuments()) === 0) {
    const fromFile = readFileUsers();
    if (fromFile.length) {
      await User.insertMany(fromFile.map(({ username, name, passwordHash }) => ({ username, name, passwordHash })));
      console.log(`[Auth] Moved ${fromFile.length} user(s) from data/users.json into MongoDB.`);
    }
  }
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (ADMIN_USERNAME && ADMIN_PASSWORD && (await countUsers()) === 0) {
    await addUser({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD, name: ADMIN_USERNAME });
    console.log(`[Auth] Created initial user "${norm(ADMIN_USERNAME)}" from environment.`);
  }
};

// Always runs a hash so unknown usernames can't be told apart by response time
const DUMMY_HASH = hashPassword('dummy-password-for-timing');
const authenticate = async (username, password) => {
  const user = await findUser(username);
  const ok = verifyPassword(password, user ? user.passwordHash : DUMMY_HASH);
  return user && ok ? user : null;
};

/* ---------- tokens (HS256 JWT) ---------- */
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');

const issueToken = (user) => {
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64({
    sub: user.username,
    name: user.name || user.username,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  });
  return `${head}.${body}.${sign(`${head}.${body}`)}`;
};

const verifyToken = async (token) => {
  try {
    const [head, body, sig] = String(token).split('.');
    if (!head || !body || !sig) return null;
    const expected = Buffer.from(sign(`${head}.${body}`));
    const given = Buffer.from(sig);
    if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    // The user must still exist, so deleting a user revokes access immediately
    const user = await findUser(payload.sub);
    return user ? publicUser(user) : null;
  } catch (_) {
    return null;
  }
};

module.exports = {
  addUser,
  deleteUser,
  listUsers,
  seedUsers,
  authenticate,
  issueToken,
  verifyToken,
  publicUser,
  TOKEN_TTL_SECONDS,
};
