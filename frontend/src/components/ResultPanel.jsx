// components/ResultPanel.jsx
import { Copy, Download, CheckCheck, FileText } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100);
  const colorClass = pct >= 75 ? 'confidence-high' : pct >= 45 ? 'confidence-mid' : 'confidence-low';
  return (
    <div className="confidence-bar-wrapper">
      <div className="confidence-bar-label">
        <span>Recognition Confidence</span>
        <strong style={{ color: 'var(--text-primary)' }}>{pct}%</strong>
      </div>
      <div className="confidence-bar-track">
        <div
          className={`confidence-bar-fill ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultPanel({ result, loading }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!result?.raw_text) return;
    await navigator.clipboard.writeText(result.raw_text);
    setCopied(true);
    toast.success('Text copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result?.raw_text) return;
    const blob = new Blob([result.raw_text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-result-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('File downloaded!');
  };

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.2s' }}>
      <div className="panel-header">
        <div className="panel-title">
          <FileText size={15} />
          Recognized Text
        </div>
        {result && (
          <span className="panel-badge badge-gold">
            {result.word_count} words
          </span>
        )}
      </div>

      <div className="panel-body">
        {loading ? (
          <div className="result-empty">
            <div style={{ marginBottom: '1rem' }}>
              <div className="spinner" style={{
                width: 36, height: 36,
                borderColor: 'rgba(212,168,83,0.2)',
                borderTopColor: 'var(--accent-gold)',
                borderWidth: 3
              }} />
            </div>
            <p>Analyzing handwriting with Google Vision AI...</p>
            <p style={{ fontSize: '0.78rem', marginTop: '0.3rem', opacity: 0.6 }}>This may take a few seconds</p>
          </div>
        ) : result ? (
          <>
            {result.raw_text ? (
              <>
                <div className="result-text">{result.raw_text}</div>

                <ConfidenceBar value={result.confidence || 0} />

                <div className="result-meta">
                  <div className="meta-chip">
                    <span className="meta-chip-label">Words</span>
                    <span className="meta-chip-value">{result.word_count?.toLocaleString()}</span>
                  </div>
                  <div className="meta-chip">
                    <span className="meta-chip-label">Characters</span>
                    <span className="meta-chip-value">{result.char_count?.toLocaleString()}</span>
                  </div>
                  <div className="meta-chip">
                    <span className="meta-chip-label">Language</span>
                    <span className="meta-chip-value" style={{ fontSize: '0.9rem', textTransform: 'uppercase' }}>
                      {result.language || '—'}
                    </span>
                  </div>
                  <div className="meta-chip">
                    <span className="meta-chip-label">Confidence</span>
                    <span className="meta-chip-value">{Math.round((result.confidence || 0) * 100)}%</span>
                  </div>
                </div>

                <div className="result-actions">
                  <button className="btn btn-secondary" onClick={handleCopy} style={{ flex: 1 }}>
                    {copied ? <><CheckCheck size={14} /> Copied!</> : <><Copy size={14} /> Copy Text</>}
                  </button>
                  <button className="btn btn-ghost" onClick={handleDownload} style={{ flex: 1 }}>
                    <Download size={14} /> Download .txt
                  </button>
                </div>
              </>
            ) : (
              <div className="result-empty">
                <div className="result-empty-icon">🔍</div>
                <p>No text was detected in this image.</p>
                <p style={{ fontSize: '0.75rem' }}>Try a clearer image with better contrast.</p>
              </div>
            )}
          </>
        ) : (
          <div className="result-empty">
            <div className="result-empty-icon">📄</div>
            <p>Upload an image and click<br /><strong style={{ color: 'var(--text-secondary)' }}>Recognize Handwriting</strong><br />to extract text.</p>
          </div>
        )}
      </div>
    </div>
  );
}
