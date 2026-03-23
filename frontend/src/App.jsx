// App.jsx — Main Application
import { useState, useCallback } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import UploadZone from './components/UploadZone';
import ResultPanel from './components/ResultPanel';
import HistoryPanel from './components/HistoryPanel';
import StatsPanel from './components/StatsPanel';
import './index.css';

const API = '/api';

export default function App() {
  const [activeTab, setActiveTab]     = useState('scan');
  const [file, setFile]               = useState(null);
  const [preview, setPreview]         = useState(null);
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [refreshHistory, setRefresh]  = useState(0);
  const [stats, setStats]             = useState(null);

  // Load stats for hero bar
  const fetchStats = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/history/stats`);
      if (data.success) setStats(data.data.overall);
    } catch {}
  }, []);

  useState(() => { fetchStats(); }, []);

  // File selection
  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setResult(null);
    const url = URL.createObjectURL(selectedFile);
    setPreview(url);
  };

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  // OCR scan
  const handleScan = async () => {
    if (!file) return toast.error('Please select an image first');
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const { data } = await axios.post(`${API}/ocr/scan`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (data.success) {
        setResult(data.data);
        setRefresh(r => r + 1);
        fetchStats();
        if (data.data.raw_text) {
          toast.success(`Recognized ${data.data.word_count} words at ${Math.round(data.data.confidence * 100)}% confidence!`);
        } else {
          toast('No text detected in this image.', { icon: '🔍' });
        }
      } else {
        toast.error(data.message || 'OCR failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Server error. Is the backend running?';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-medium)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem'
          },
          success: { iconTheme: { primary: 'var(--accent-gold)', secondary: '#1a1408' } }
        }}
      />

      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="main-content">
        {/* ── HERO ── */}
        <div className="hero">
          <div className="hero-eyebrow">
            ✨ AI-Powered Recognition
          </div>
          <h1 className="hero-title">
            Turn <em>Handwriting</em><br />Into Digital Text
          </h1>
          <p className="hero-desc">
            Upload any image — handwritten notes, printed text, documents —
            and our AI instantly transcribes it with pinpoint accuracy.
          </p>
        </div>

        {/* ── STATS BAR ── */}
        {stats && (
          <div className="stats-bar">
            <div className="stat-item">
              <div className="stat-value">{(stats.total_scans || 0).toLocaleString()}</div>
              <div className="stat-label">Total Scans</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">{(stats.total_words || 0).toLocaleString()}</div>
              <div className="stat-label">Words Recognized</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">{Math.round((stats.avg_confidence || 0) * 100)}%</div>
              <div className="stat-label">Avg. Accuracy</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">{(stats.total_chars || 0).toLocaleString()}</div>
              <div className="stat-label">Characters</div>
            </div>
          </div>
        )}

        {/* ── TABS ── */}
        <div className="tabs">
          {[
            { key: 'scan', label: '🔍 Scan' },
            { key: 'history', label: '🕐 History' },
            { key: 'stats', label: '📊 Analytics' }
          ].map(t => (
            <button
              key={t.key}
              className={`tab-btn ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── SCAN TAB ── */}
        {activeTab === 'scan' && (
          <div className="workspace">
            <UploadZone
              file={file}
              preview={preview}
              onFileSelect={handleFileSelect}
              onClear={handleClear}
              onScan={handleScan}
              loading={loading}
            />
            <ResultPanel result={result} loading={loading} />
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === 'history' && (
          <HistoryPanel refreshTrigger={refreshHistory} />
        )}

        {/* ── STATS TAB ── */}
        {activeTab === 'stats' && (
          <StatsPanel />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-subtle)',
        padding: '1.5rem 2rem',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.78rem',
        fontFamily: 'var(--font-mono)'
      }}>
        ScriptSense OCR · Powered by Google Vision AI · Built with React + Node.js + SQLite
      </footer>
    </div>
  );
}
