const express = require('express');
const { listHistory } = require('../services/historyService');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await listHistory(req.query.limit);
    res.json({ success: true, count: items.length, items });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Could not load history', error: e.message });
  }
});

module.exports = router;
