# 🖊️ ScriptSense — Handwriting & Image OCR

A professional full-stack web application that uses **Google Vision AI** to recognize handwriting and text from images in real time.

---

## 🗂️ Project Structure

```
handwriting-ocr/
├── backend/
│   ├── server.js           ← Express API server
│   ├── database.js         ← SQLite schema & queries
│   ├── routes/
│   │   ├── ocr.js          ← POST /api/ocr/scan
│   │   └── history.js      ← GET/DELETE /api/history
│   ├── .env                ← Your API credentials (DO NOT commit)
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                      ← Main app
│   │   ├── main.jsx                     ← React entry
│   │   ├── index.css                    ← Design system
│   │   └── components/
│   │       ├── Navbar.jsx
│   │       ├── UploadZone.jsx           ← Drag & drop upload
│   │       ├── ResultPanel.jsx          ← OCR results display
│   │       ├── HistoryPanel.jsx         ← History & search
│   │       └── StatsPanel.jsx           ← Analytics
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ STEP-BY-STEP SETUP IN VS CODE

### STEP 1 — Install Prerequisites

Make sure you have installed:
- **Node.js** v18+ → https://nodejs.org
- **VS Code** → https://code.visualstudio.com
- **Git** (optional) → https://git-scm.com

Verify:
```bash
node -v      # Should show v18+
npm -v       # Should show 9+
```

---

### STEP 2 — Get Google Vision API Credentials

1. Go to https://console.cloud.google.com
2. Create a new project (or select existing)
3. Search for **"Cloud Vision API"** → Enable it
4. Go to **APIs & Services → Credentials**
5. Click **"Create Credentials" → "Service Account"**
6. Name it `ocr-service-account` → Click Create
7. Role: **Project → Editor** → Continue → Done
8. Click the service account → **Keys tab → Add Key → JSON**
9. Download the JSON file
10. Rename it to `google-credentials.json`
11. Copy it into the `backend/` folder

---

### STEP 3 — Configure Environment

Open `backend/.env` and update:

```env
PORT=5000
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
DB_PATH=./ocr_database.sqlite
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE_MB=10
```

---

### STEP 4 — Install Backend Dependencies

Open **VS Code Terminal** (`Ctrl + ~`) and run:

```bash
cd handwriting-ocr/backend
npm install
```

This installs:
- `express` — Web server
- `@google-cloud/vision` — Google Vision AI
- `better-sqlite3` — Fast SQLite database
- `express-fileupload` — File upload handling
- `cors` — Cross-origin support
- `dotenv` — Environment variables
- `uuid` — Unique IDs

---

### STEP 5 — Install Frontend Dependencies

Open a **new terminal** in VS Code:

```bash
cd handwriting-ocr/frontend
npm install
```

This installs:
- `react` + `react-dom` — UI framework
- `axios` — HTTP requests
- `lucide-react` — Icons
- `react-hot-toast` — Notifications
- `vite` — Build tool

---

### STEP 6 — Run the App

**Terminal 1 — Backend:**
```bash
cd handwriting-ocr/backend
npm run dev      # Uses nodemon for auto-reload
# OR
npm start        # Production start
```

You should see:
```
╔═══════════════════════════════════════════╗
║      🖊️  Handwriting OCR Backend API       ║
╠═══════════════════════════════════════════╣
║  Status  : Running                        ║
║  Port    : 5000                           ║
║  API URL : http://localhost:5000/api      ║
╚═══════════════════════════════════════════╝
```

**Terminal 2 — Frontend:**
```bash
cd handwriting-ocr/frontend
npm run dev
```

Open browser: **http://localhost:5173**

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ocr/scan` | Upload image → returns recognized text |
| `GET` | `/api/history` | Get paginated scan history |
| `GET` | `/api/history/stats` | Get aggregate statistics |
| `GET` | `/api/history/:id` | Get one result with word detail |
| `DELETE` | `/api/history/:id` | Delete a result |
| `GET` | `/api/health` | Health check |

### POST /api/ocr/scan
- **Content-Type:** `multipart/form-data`
- **Field:** `image` (file)
- **Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "filename": "note.jpg",
    "raw_text": "Hello World\nThis is handwriting",
    "confidence": 0.92,
    "word_count": 5,
    "char_count": 30,
    "language": "en"
  }
}
```

---

## 🗄️ Database Schema

**SQLite** database at `backend/ocr_database.sqlite`

**ocr_results** — Main table:
```sql
id, filename, file_size, mime_type, raw_text,
confidence, word_count, char_count, language, created_at
```

**ocr_words** — Word-level bounding boxes:
```sql
id, result_id (FK), word, confidence, x, y, width, height
```

**ocr_stats** — Daily aggregates:
```sql
date, total_scans, total_words, avg_confidence
```

---

## 🎨 Features

- ✅ Drag & drop image upload
- ✅ Real-time handwriting recognition
- ✅ Confidence score display
- ✅ Copy & download recognized text
- ✅ Searchable scan history
- ✅ Analytics dashboard
- ✅ SQLite persistent storage
- ✅ Responsive design (mobile-friendly)
- ✅ Dark professional UI

---

## 🔒 Security Notes

- Never commit `google-credentials.json` to Git
- Add it to `.gitignore`:
  ```
  backend/google-credentials.json
  backend/.env
  backend/ocr_database.sqlite
  node_modules/
  ```

---

## 🚀 Production Build

```bash
# Build frontend
cd frontend && npm run build

# Serve with backend (add static serving to server.js)
cd backend && NODE_ENV=production npm start
```

---

## 🐞 Troubleshooting

| Problem | Solution |
|---------|----------|
| `Could not load default credentials` | Check `GOOGLE_APPLICATION_CREDENTIALS` path in `.env` |
| `CORS error` | Ensure `FRONTEND_URL` in `.env` matches your frontend port |
| `Module not found` | Run `npm install` in both `backend/` and `frontend/` |
| Port already in use | Change `PORT` in `.env` or kill the process |
| File too large | Increase `MAX_FILE_SIZE_MB` in `.env` |
