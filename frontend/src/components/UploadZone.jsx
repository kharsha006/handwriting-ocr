// components/UploadZone.jsx
import { useRef, useState, useCallback } from 'react';
import { Upload, X, Camera, Image } from 'lucide-react';

export default function UploadZone({ file, preview, onFileSelect, onClear, onScan, loading }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFileSelect(dropped);
  }, [onFileSelect]);

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);

  const handleChange = (e) => {
    if (e.target.files[0]) onFileSelect(e.target.files[0]);
  };

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.1s' }}>
      <div className="panel-header">
        <div className="panel-title">
          <Image size={15} />
          Input Image
        </div>
        {file && (
          <span className="panel-badge badge-teal">
            {(file.size / 1024).toFixed(0)} KB
          </span>
        )}
      </div>

      <div className="panel-body">
        {/* Drop Zone */}
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''} ${preview ? 'has-image' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !preview && inputRef.current?.click()}
        >
          {preview ? (
            <>
              <img src={preview} alt="Preview" className="preview-image" />
              <div className="preview-toolbar">
                <span className="preview-filename">{file?.name}</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}>
                    <Camera size={13} /> Change
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={(e) => { e.stopPropagation(); onClear(); }}>
                    <X size={13} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="upload-icon">
                <Upload size={26} />
              </div>
              <div className="upload-title">Drop your image here</div>
              <div className="upload-subtitle">or click to browse files</div>
              <div className="upload-formats">
                {['JPG', 'PNG', 'WEBP', 'TIFF', 'BMP', 'GIF'].map(f => (
                  <span key={f} className="format-badge">{f}</span>
                ))}
              </div>
              <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Max file size: 10 MB
              </div>
            </>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          style={{ display: 'none' }}
        />

        {/* Tips */}
        {!preview && (
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            background: 'var(--accent-gold-dim)',
            border: '1px solid rgba(212,168,83,0.15)',
            borderRadius: 'var(--radius-sm)',
          }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', lineHeight: '1.5' }}>
              💡 <strong>Tips for best results:</strong> Use well-lit, high-contrast images.
              Handwriting recognition works best on dark ink on white paper.
            </p>
          </div>
        )}

        {/* Scan Button */}
        <button
          className="btn-scan"
          style={{ marginTop: '1rem' }}
          onClick={onScan}
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <span className="spinner" />
              Recognizing Text...
            </>
          ) : (
            <>
              🔍 Recognize Handwriting
            </>
          )}
        </button>
      </div>
    </div>
  );
}
