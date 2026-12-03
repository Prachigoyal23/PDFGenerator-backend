// Manage who can sign in (uses MongoDB when MONGODB_URI is reachable, otherwise data/users.json):
//   npm run user -- add <username> <password> [Display Name]
//   npm run user -- delete <username>
//   npm run user -- list
require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { addUser, deleteUser, listUsers } = require('../services/authService');

(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  await connectDB();
  try {
    if (cmd === 'add') {
      const [username, password, ...name] = args;
      await addUser({ username, password, name: name.join(' ') || username });
      console.log(`User "${String(username).toLowerCase()}" saved.`);
    } else if (cmd === 'delete') {
      console.log((await deleteUser(args[0])) ? `User "${args[0]}" deleted.` : 'No such user.');
    } else if (cmd === 'list') {
      const users = await listUsers();
      console.log(users.length ? users.map((u) => `${u.username}  (${u.name})`).join('\n') : 'No users yet.');
    } else {
      console.log('Usage: npm run user -- add <username> <password> [Display Name] | delete <username> | list');
      process.exitCode = 1;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
    process.exit();
  }
})();
