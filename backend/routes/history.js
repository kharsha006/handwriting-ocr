// routes/history.js - History & Stats Routes
const express = require('express');
const router = express.Router();
const { getResults, getResultById, deleteResult, getStats } = require('../database');

// ── GET /api/history ───────────────────────────────────────────
// Returns paginated OCR history with optional search
router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';

    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: 'Invalid pagination parameters.' });
    }

    const result = getResults({ page, limit, search });
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('❌ History fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch history.', error: err.message });
  }
});

// ── GET /api/history/stats ─────────────────────────────────────
// Returns aggregated statistics
router.get('/stats', (req, res) => {
  try {
    const stats = getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('❌ Stats error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch stats.', error: err.message });
  }
});

// ── GET /api/history/:id ───────────────────────────────────────
// Returns a single OCR result with word-level detail
router.get('/:id', (req, res) => {
  try {
    const result = getResultById(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('❌ Get by ID error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch record.', error: err.message });
  }
});

// ── DELETE /api/history/:id ────────────────────────────────────
// Deletes an OCR result
router.delete('/:id', (req, res) => {
  try {
    const result = deleteResult(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, message: 'Record deleted successfully.' });
  } catch (err) {
    console.error('❌ Delete error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete record.', error: err.message });
  }
});

module.exports = router;
