// routes/ocr.js - OCR Processing Route
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const vision = require('@google-cloud/vision');
const { insertResult, insertWords } = require('../database');
require('dotenv').config();

// Initialize Google Vision client
// It automatically uses GOOGLE_APPLICATION_CREDENTIALS from .env
const client = new vision.ImageAnnotatorClient();

// ── POST /api/ocr/scan ────────────────────────────────────────
// Accepts an uploaded image, runs OCR, saves to DB, returns result
router.post('/scan', async (req, res) => {
  try {
    // Validate file upload
    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded. Please attach an image.'
      });
    }

    const file = req.files.image;
    const allowedTypes = (process.env.ALLOWED_TYPES || 'image/jpeg,image/png,image/gif,image/bmp,image/webp,image/tiff').split(',');
    const maxSizeMB = parseInt(process.env.MAX_FILE_SIZE_MB || '10');

    // Validate MIME type
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `Unsupported file type: ${file.mimetype}. Allowed: ${allowedTypes.join(', ')}`
      });
    }

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: `File too large. Max allowed size is ${maxSizeMB}MB.`
      });
    }

    console.log(`🔍 Processing: ${file.name} (${(file.size / 1024).toFixed(1)}KB)`);

    // ── Call Google Vision API ──
    const [result] = await client.documentTextDetection({
      image: { content: file.data } // file.data is a Buffer
    });

    const fullAnnotation = result.fullTextAnnotation;
    const rawText = fullAnnotation ? fullAnnotation.text : '';

    if (!rawText || rawText.trim() === '') {
      return res.status(200).json({
        success: true,
        message: 'No text detected in this image.',
        data: {
          raw_text: '',
          confidence: 0,
          word_count: 0,
          char_count: 0,
          language: 'unknown',
          words: []
        }
      });
    }

    // ── Extract confidence & word-level data ──
    let totalConfidence = 0;
    let wordCount = 0;
    const wordDetails = [];

    if (fullAnnotation && fullAnnotation.pages) {
      for (const page of fullAnnotation.pages) {
        for (const block of page.blocks) {
          for (const paragraph of block.paragraphs) {
            for (const word of paragraph.words) {
              const wordText = word.symbols.map(s => s.text).join('');
              const wordConf = word.confidence || 0;
              totalConfidence += wordConf;
              wordCount++;

              const vertices = word.boundingBox?.vertices || [];
              const x = vertices[0]?.x || 0;
              const y = vertices[0]?.y || 0;
              const width = vertices[2] ? vertices[2].x - x : 0;
              const height = vertices[2] ? vertices[2].y - y : 0;

              wordDetails.push({
                word: wordText,
                confidence: wordConf,
                x, y, width, height
              });
            }
          }
        }
      }
    }

    const avgConfidence = wordCount > 0 ? totalConfidence / wordCount : 0;
    const charCount = rawText.replace(/\s/g, '').length;

    // Detect language hint (first detected language)
    let language = 'unknown';
    if (fullAnnotation?.pages?.[0]?.property?.detectedLanguages?.length > 0) {
      language = fullAnnotation.pages[0].property.detectedLanguages[0].languageCode;
    }

    // ── Save to SQLite ──
    const id = uuidv4();
    insertResult({
      id,
      filename: file.name,
      file_size: file.size,
      mime_type: file.mimetype,
      raw_text: rawText,
      confidence: avgConfidence,
      word_count: wordCount,
      char_count: charCount,
      language
    });

    if (wordDetails.length > 0) {
      insertWords(id, wordDetails);
    }

    console.log(`✅ OCR complete: ${wordCount} words, ${(avgConfidence * 100).toFixed(1)}% confidence`);

    // ── Return response ──
    res.json({
      success: true,
      message: 'OCR completed successfully',
      data: {
        id,
        filename: file.name,
        raw_text: rawText,
        confidence: avgConfidence,
        word_count: wordCount,
        char_count: charCount,
        language,
        words: wordDetails.slice(0, 100) // Return max 100 words for frontend highlight
      }
    });

  } catch (err) {
    console.error('❌ OCR Error:', err.message);

    // Friendly error for missing credentials
    if (err.message.includes('Could not load the default credentials')) {
      return res.status(500).json({
        success: false,
        message: 'Google Vision API credentials not configured. Please set GOOGLE_APPLICATION_CREDENTIALS in your .env file.',
        error: err.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'An error occurred during OCR processing.',
      error: err.message
    });
  }
});

module.exports = router;
