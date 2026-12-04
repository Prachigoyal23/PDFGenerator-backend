const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { getDBStatus } = require('../config/db');
const GenerationJob = require('../models/GenerationJob');

// MongoDB when connected, otherwise a capped JSON file (latest 500 entries).
const FILE = process.env.HISTORY_FILE || path.join(__dirname, '..', 'data', 'history.json');
const MAX_FILE_ENTRIES = 500;
const MAX_RECORDS_STORED = 200; // names stored per batch

const readFile = () => {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};
const writeFile = (list) => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list));
  fs.renameSync(tmp, FILE);
};

const pick = (r) => ({
  name: String(r.name || r.owner_name || r['Owner Name'] || '').slice(0, 120),
  reportNo: String(r.report_no || r['Report No'] || '').slice(0, 120),
});

/** Fire-and-forget: history must never break a download. */
const logGeneration = ({ username, template, format, mode, records }) => {
  const entry = {
    jobId: `job_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    username: username || 'unknown',
    templateId: (template && template.id) || 'custom',
    templateName: (template && template.name) || 'Custom Template',
    format: format === 'pdf' ? 'pdf' : 'docx',
    mode: mode === 'batch' ? 'batch' : 'single',
    totalRecords: records.length,
    records: records.slice(0, MAX_RECORDS_STORED).map(pick),
    createdAt: new Date().toISOString(),
  };
  Promise.resolve()
    .then(async () => {
      if (getDBStatus()) {
        await GenerationJob.create(entry);
      } else {
        writeFile([entry, ...readFile()].slice(0, MAX_FILE_ENTRIES));
      }
    })
    .catch((e) => console.warn('Could not save generation history:', e.message));
};

const listHistory = async (limit = 100) => {
  const n = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 500);
  if (getDBStatus()) {
    return GenerationJob.find().sort({ createdAt: -1 }).limit(n).lean();
  }
  return readFile().slice(0, n);
};

module.exports = { logGeneration, listHistory };
