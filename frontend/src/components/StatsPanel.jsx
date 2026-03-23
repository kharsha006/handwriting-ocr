// components/StatsPanel.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart2, TrendingUp, FileText, AlignLeft } from 'lucide-react';

const API = '/api';

export default function StatsPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/history/stats`)
      .then(r => { if (r.data.success) setStats(r.data.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 1rem', borderTopColor: 'var(--accent-gold)', borderWidth: 3 }} />
        <p>Loading statistics...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="empty-state animate-in">
        <div className="empty-state-icon">📊</div>
        <p>No statistics available yet. Start scanning to generate data!</p>
      </div>
    );
  }

  const o = stats.overall || {};
  const recent = stats.recent7 || [];
  const maxScans = Math.max(...recent.map(r => r.total_scans), 1);

  const cards = [
    { icon: <FileText size={20} />, label: 'Total Scans', value: (o.total_scans || 0).toLocaleString(), color: 'var(--accent-gold)' },
    { icon: <AlignLeft size={20} />, label: 'Total Words', value: (o.total_words || 0).toLocaleString(), color: 'var(--accent-teal)' },
    { icon: <TrendingUp size={20} />, label: 'Avg Confidence', value: `${Math.round((o.avg_confidence || 0) * 100)}%`, color: 'var(--success)' },
    { icon: <BarChart2 size={20} />, label: 'Total Characters', value: (o.total_chars || 0).toLocaleString(), color: 'var(--accent-coral)' },
  ];

  return (
    <div className="animate-in">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <BarChart2 size={20} /> Analytics Overview
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {cards.map(card => (
          <div key={card.label} className="panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: card.color, marginBottom: '0.75rem' }}>
              {card.icon}
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'var(--text-muted)' }}>
                {card.label}
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: card.color, lineHeight: 1 }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent 7-day chart */}
      {recent.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title"><BarChart2 size={15} /> Last 7 Days Activity</div>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: '120px', paddingTop: '1rem' }}>
              {[...recent].reverse().map(day => {
                const h = Math.max((day.total_scans / maxScans) * 100, 4);
                return (
                  <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{day.total_scans}</span>
                    <div style={{
                      width: '100%',
                      height: `${h}%`,
                      background: 'linear-gradient(180deg, var(--accent-gold), rgba(212,168,83,0.3))',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.6s ease',
                      minHeight: 4
                    }} />
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(day.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
