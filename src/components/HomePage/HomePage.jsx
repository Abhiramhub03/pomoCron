import React from 'react';
import './HomePage.css';

export default function HomePage({ setPage }) {
  return (
    <div className="home-container">
      <div className="home-overlay" />

      <div className="home-header">
        <h1 className="home-title">PomoCron</h1>
        <p className="home-subtitle">SELECT YOUR MODE</p>
      </div>

      <div className="home-cards">
        <div className="home-card" onClick={() => setPage('timer')}>
          {/* Brackets */}
          <div className="card-bracket top-left"></div>
          <div className="card-bracket top-right"></div>
          <div className="card-bracket bottom-left"></div>
          <div className="card-bracket bottom-right"></div>

          <div className="card-badge">FREE MODE</div>

          <div className="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" /></svg>
          </div>
          <h2 className="card-title">Timer</h2>
          <p className="card-subtitle">Set any custom duration</p>
        </div>

        <div className="home-card" onClick={() => setPage('pomodoro')}>
          {/* Brackets */}
          <div className="card-bracket top-left"></div>
          <div className="card-bracket top-right"></div>
          <div className="card-bracket bottom-left"></div>
          <div className="card-bracket bottom-right"></div>

          <div className="card-badge">FOCUS MODE</div>

          <div className="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></svg>
          </div>
          <h2 className="card-title">Pomodoro</h2>
          <p className="card-subtitle">25 · 5 · 15 focus protocol</p>
        </div>
      </div>

      <div className="home-footer">
        CHRONOLOGICAL PRECISION ENGINEERED FOR DEEP WORK
      </div>
    </div>
  );
}
