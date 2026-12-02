const fs = require('fs');
const path = require('path');

// Custom templates are saved to a JSON file so they survive restarts (no database needed).
const FILE = process.env.TEMPLATES_FILE || path.join(__dirname, '..', 'data', 'custom-templates.json');

const readAll = () => {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};

const writeAll = (list) => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, FILE); // atomic replace
};

const list = () => readAll();
const find = (id) => readAll().find((t) => t.id === id);
const upsert = (tpl) => {
  const all = readAll().filter((t) => t.id !== tpl.id);
  all.unshift(tpl);
  writeAll(all);
};
const remove = (id) => writeAll(readAll().filter((t) => t.id !== id));

module.exports = { list, find, upsert, remove, FILE };
