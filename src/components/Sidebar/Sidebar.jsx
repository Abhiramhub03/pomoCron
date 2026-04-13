import React from 'react';
import './Sidebar.css';

export default function Sidebar({ page, setPage }) {
  const navItems = [
    { id: 'home', label: 'HOME', icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
    )},
    { id: 'timer', label: 'TIMER', icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2"/></svg>
    )},
    { id: 'pomodoro', label: 'POMODORO', icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg>
    )},
  ];

  return (
    <div className="sidebar">
      {/* Scan line */}
      <div className="sidebar-scan-line" />
      
      <div className="sidebar-brand-container">
        <h1 className="sidebar-brand">PomoCron</h1>
        <p className="sidebar-tagline">PRECISION · FOCUS · FLOW</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button 
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-version">v1.0.0</div>
    </div>
  );
}
