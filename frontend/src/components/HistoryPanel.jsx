// components/HistoryPanel.jsx
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, Trash2, FileText, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

const API = '/api';

function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function formatSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function HistoryPanel({ refreshTrigger }) {
  const [results, setResults] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/history`, {
        params: { page, limit: 8, search }
      });
      if (data.success) {
        setResults(data.data);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [page, search, refreshTrigger]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);
  useEffect(() => { setPage(1); }, [search]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this OCR result?')) return;
    try {
      await axios.delete(`${API}/history/${id}`);
      toast.success('Deleted successfully');
      fetchHistory();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="history-section animate-in">
      <div className="history-section-title">
        <Clock size={20} />
        Scan History
        <span className="panel-badge badge-muted">{total} total</span>
      </div>

      {/* Search */}
      <div className="history-search">
        <Search size={15} className="history-search-icon" />
        <input
          type="text"
          placeholder="Search by filename or text content..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="history-list">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="history-card" style={{ opacity: 0.5 }}>
              <div className="loading-skeleton" style={{ width: 40, height: 40, borderRadius: 8 }} />
              <div style={{ flex: 1 }}>
                <div className="loading-skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
                <div className="loading-skeleton" style={{ height: 12, width: '80%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p>{search ? 'No results match your search.' : 'No scans yet. Upload an image to get started!'}</p>
        </div>
      ) : (
        <div className="history-list">
          {results.map(item => (
            <div key={item.id}>
              <div className="history-card" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
                <div className="history-card-icon">
                  <FileText size={18} />
                </div>
                <div className="history-card-body">
                  <div className="history-card-filename">{item.filename}</div>
                  <div className="history-card-preview">
                    {item.raw_text ? item.raw_text.slice(0, 80).replace(/\n/g, ' ') + '...' : 'No text detected'}
                  </div>
                  <div className="history-card-meta">
                    <span className="history-meta-tag">
                      <Clock size={10} /> {formatDate(item.created_at)}
                    </span>
                    <span className="history-meta-tag">
                      📝 {item.word_count} words
                    </span>
                    <span className="history-meta-tag">
                      {Math.round((item.confidence || 0) * 100)}% conf.
                    </span>
                    <span className="history-meta-tag">
                      {formatSize(item.file_size)}
                    </span>
                  </div>
                </div>
                <div className="history-card-actions">
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={e => handleDelete(e, item.id)}
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Expanded text */}
              {expanded === item.id && item.raw_text && (
                <div style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderTop: 'none',
                  borderRadius: '0 0 var(--radius-md) var(--radius-md)',
                  padding: '1rem 1.25rem',
                  animation: 'fadeInUp 0.2s ease'
                }}>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.825rem',
                    color: 'var(--text-ink)',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-wrap',
                    maxHeight: '200px',
                    overflowY: 'auto'
                  }}>
                    {item.raw_text}
                  </div>
                  <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => { navigator.clipboard.writeText(item.raw_text); toast.success('Copied!'); }}
                    >
                      Copy Text
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
            <ChevronLeft size={15} />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={`page-btn ${page === i + 1 ? 'active' : ''}`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
