// server.js - Main Express Application
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');

const ocrRoutes = require('./routes/ocr');
const historyRoutes = require('./routes/history');
const { getDb } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload middleware
app.use(fileUpload({
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || '10') * 1024 * 1024 },
  abortOnLimit: true,
  useTempFiles: false, // Keep in memory as Buffer (no temp files needed)
  limitHandler: (req, res) => {
    res.status(413).json({
      success: false,
      message: `File too large. Maximum size is ${process.env.MAX_FILE_SIZE_MB || 10}MB.`
    });
  }
}));

// ── Initialize Database ─────────────────────────────────────────
getDb(); // This also runs schema initialization

// ── API Routes ──────────────────────────────────────────────────
app.use('/api/ocr', ocrRoutes);
app.use('/api/history', historyRoutes);

// ── Health Check ────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'Handwriting OCR API'
  });
});

// ── API Docs (basic info) ───────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    name: 'Handwriting OCR API',
    version: '1.0.0',
    endpoints: [
      { method: 'POST', path: '/api/ocr/scan', description: 'Upload an image and run OCR' },
      { method: 'GET',  path: '/api/history', description: 'Get paginated OCR history (query: page, limit, search)' },
      { method: 'GET',  path: '/api/history/stats', description: 'Get aggregated statistics' },
      { method: 'GET',  path: '/api/history/:id', description: 'Get a single OCR result by ID' },
      { method: 'DELETE', path: '/api/history/:id', description: 'Delete an OCR result by ID' },
      { method: 'GET',  path: '/api/health', description: 'Health check' }
    ]
  });
});

// ── 404 Handler ─────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
});

// ── Global Error Handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('🔥 Unhandled Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
});

// ── Start Server ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════╗
║      🖊️  Handwriting OCR Backend API       ║
╠═══════════════════════════════════════════╣
║  Status  : Running                        ║
║  Port    : ${PORT}                           ║
║  API URL : http://localhost:${PORT}/api       ║
║  Env     : ${process.env.NODE_ENV || 'development'}                    ║
╚═══════════════════════════════════════════╝
  `);
});

module.exports = app;
