// components/Navbar.jsx
import { PenLine, Clock, BarChart2 } from 'lucide-react';

export default function Navbar({ activeTab, onTabChange }) {
  return (
    <nav className="navbar">
      <a className="navbar-brand" href="/">
        <div className="navbar-logo">🖊️</div>
        <div>
          <div className="navbar-title">ScriptSense</div>
          <div className="navbar-subtitle">Handwriting OCR</div>
        </div>
      </a>

      <div className="navbar-nav">
        <button
          className={`nav-btn ${activeTab === 'scan' ? 'active' : ''}`}
          onClick={() => onTabChange('scan')}
        >
          <PenLine size={15} />
          Scan
        </button>
        <button
          className={`nav-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => onTabChange('history')}
        >
          <Clock size={15} />
          History
        </button>
        <button
          className={`nav-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => onTabChange('stats')}
        >
          <BarChart2 size={15} />
          Stats
        </button>
      </div>
    </nav>
  );
}
