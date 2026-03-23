// database.js - SQLite Database Setup & Management
const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './ocr_database.sqlite';

let db;

function getDb() {
  if (!db) {
    db = new Database(path.resolve(DB_PATH));
    db.pragma('journal_mode = WAL'); // Better performance
    db.pragma('foreign_keys = ON');
    initializeSchema();
  }
  return db;
}

function initializeSchema() {
  // OCR Results table
  db.exec(`
    CREATE TABLE IF NOT EXISTS ocr_results (
      id          TEXT PRIMARY KEY,
      filename    TEXT NOT NULL,
      file_size   INTEGER,
      mime_type   TEXT,
      raw_text    TEXT,
      confidence  REAL,
      word_count  INTEGER,
      char_count  INTEGER,
      language    TEXT DEFAULT 'unknown',
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Word-level details table (optional deep detail)
  db.exec(`
    CREATE TABLE IF NOT EXISTS ocr_words (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      result_id   TEXT NOT NULL,
      word        TEXT NOT NULL,
      confidence  REAL,
      x           REAL,
      y           REAL,
      width       REAL,
      height      REAL,
      FOREIGN KEY (result_id) REFERENCES ocr_results(id) ON DELETE CASCADE
    );
  `);

  // Stats table (aggregated metrics)
  db.exec(`
    CREATE TABLE IF NOT EXISTS ocr_stats (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      date            TEXT NOT NULL,
      total_scans     INTEGER DEFAULT 0,
      total_words     INTEGER DEFAULT 0,
      avg_confidence  REAL DEFAULT 0,
      UNIQUE(date)
    );
  `);

  console.log('✅ Database schema initialized');
}

// ── CRUD Operations ──────────────────────────────────────────

function insertResult(data) {
  const stmt = getDb().prepare(`
    INSERT INTO ocr_results (id, filename, file_size, mime_type, raw_text, confidence, word_count, char_count, language)
    VALUES (@id, @filename, @file_size, @mime_type, @raw_text, @confidence, @word_count, @char_count, @language)
  `);
  stmt.run(data);
  updateDailyStats(data.confidence, data.word_count);
  return data.id;
}

function insertWords(resultId, words) {
  const stmt = getDb().prepare(`
    INSERT INTO ocr_words (result_id, word, confidence, x, y, width, height)
    VALUES (@result_id, @word, @confidence, @x, @y, @width, @height)
  `);
  const insertMany = getDb().transaction((words) => {
    for (const w of words) stmt.run({ result_id: resultId, ...w });
  });
  insertMany(words);
}

function getResults({ page = 1, limit = 10, search = '' }) {
  const offset = (page - 1) * limit;
  const db = getDb();

  const whereClause = search
    ? `WHERE raw_text LIKE '%' || ? || '%' OR filename LIKE '%' || ? || '%'`
    : '';
  const params = search ? [search, search] : [];

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM ocr_results ${whereClause}`).get(...params);
  const rows = db.prepare(
    `SELECT id, filename, file_size, mime_type, raw_text, confidence, word_count, char_count, language, created_at
     FROM ocr_results ${whereClause}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`
  ).all(...params, limit, offset);

  return {
    data: rows,
    total: countRow.total,
    page,
    limit,
    totalPages: Math.ceil(countRow.total / limit)
  };
}

function getResultById(id) {
  const result = getDb().prepare('SELECT * FROM ocr_results WHERE id = ?').get(id);
  if (!result) return null;
  const words = getDb().prepare('SELECT * FROM ocr_words WHERE result_id = ?').all(id);
  return { ...result, words };
}

function deleteResult(id) {
  return getDb().prepare('DELETE FROM ocr_results WHERE id = ?').run(id);
}

function updateDailyStats(confidence, words) {
  const today = new Date().toISOString().split('T')[0];
  const db = getDb();
  const existing = db.prepare('SELECT * FROM ocr_stats WHERE date = ?').get(today);
  if (existing) {
    const newTotal = existing.total_scans + 1;
    const newWords = existing.total_words + words;
    const newAvg = ((existing.avg_confidence * existing.total_scans) + confidence) / newTotal;
    db.prepare(`
      UPDATE ocr_stats SET total_scans = ?, total_words = ?, avg_confidence = ? WHERE date = ?
    `).run(newTotal, newWords, newAvg, today);
  } else {
    db.prepare(`
      INSERT INTO ocr_stats (date, total_scans, total_words, avg_confidence) VALUES (?, 1, ?, ?)
    `).run(today, words, confidence);
  }
}

function getStats() {
  const db = getDb();
  const overall = db.prepare(`
    SELECT
      COUNT(*) as total_scans,
      SUM(word_count) as total_words,
      AVG(confidence) as avg_confidence,
      SUM(char_count) as total_chars
    FROM ocr_results
  `).get();
  const recent7 = db.prepare(`
    SELECT date, total_scans, avg_confidence FROM ocr_stats
    ORDER BY date DESC LIMIT 7
  `).all();
  return { overall, recent7 };
}

module.exports = { getDb, insertResult, insertWords, getResults, getResultById, deleteResult, getStats };
