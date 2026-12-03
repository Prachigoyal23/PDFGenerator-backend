const express = require('express');
const { authenticate, issueToken, publicUser, TOKEN_TTL_SECONDS } = require('../services/authService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// In-memory brute-force protection: 5 failures per 15 minutes per IP + username
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const fails = new Map();
const keyOf = (req, username) => `${req.ip}|${String(username || '').toLowerCase()}`;
const minutesLocked = (k) => {
  const f = fails.get(k);
  if (!f) return 0;
  if (Date.now() - f.first > WINDOW_MS) {
    fails.delete(k);
    return 0;
  }
  return f.count >= MAX_FAILS ? Math.ceil((WINDOW_MS - (Date.now() - f.first)) / 60000) : 0;
};

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Enter your username and password.' });
  }
  const k = keyOf(req, username);
  const wait = minutesLocked(k);
  if (wait) {
    return res.status(429).json({ success: false, message: `Too many failed attempts. Try again in ${wait} minute(s).` });
  }
  const user = await authenticate(username, password);
  if (!user) {
    const f = fails.get(k) || { count: 0, first: Date.now() };
    f.count += 1;
    fails.set(k, f);
    return res.status(401).json({ success: false, message: 'Incorrect username or password.' });
  }
  fails.delete(k);
  return res.json({ success: true, token: issueToken(user), expiresIn: TOKEN_TTL_SECONDS, user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => res.json({ success: true, user: req.user }));

module.exports = router;
