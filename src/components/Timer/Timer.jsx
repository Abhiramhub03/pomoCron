import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Timer.css';
import { useAudio } from '../../utils/useAudio';

// format seconds to HH:MM:SS
function fmt(totalSecs) {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const CIRC = 2 * Math.PI * 118; // for SVG ring

export default function Timer() {
  const { initAudio, playBeep, stopAudio } = useAudio();

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);
  const [h, setH] = useState("00");
  const [m, setM] = useState("25");
  const [s, setS] = useState("00");

  const [status, setStatus] = useState("READY"); // READY, RUNNING, PAUSED, TIME'S UP
  const [remaining, setRemaining] = useState(25 * 60);
  const [isFlashing, setIsFlashing] = useState(false);

  const frameRef = useRef(null);
  const startTimeRef = useRef(null);
  const startRemainingRef = useRef(null);

  const getTotalSeconds = useCallback(() => {
    return (parseInt(h) || 0) * 3600 + (parseInt(m) || 0) * 60 + (parseInt(s) || 0);
  }, [h, m, s]);

  useEffect(() => {
    if (status === "READY") {
      setRemaining(getTotalSeconds());
    }
  }, [h, m, s, getTotalSeconds, status]);

  const onComplete = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    setStatus("TIME'S UP");
    playBeep();
    setIsFlashing(true);

    setTimeout(() => {
      setIsFlashing(false);
      setStatus("READY");
      setRemaining(getTotalSeconds());
    }, 2000);
  }, [getTotalSeconds, playBeep]);

  useEffect(() => {
    if (status === "RUNNING") {
      const tick = () => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const newRemaining = Math.max(0, startRemainingRef.current - elapsed);

        if (newRemaining <= 0) {
          cancelAnimationFrame(frameRef.current);
          setRemaining(0);
          onComplete();
        } else {
          setRemaining(newRemaining);
          frameRef.current = requestAnimationFrame(tick);
        }
      };

      frameRef.current = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frameRef.current);
    }
    return () => cancelAnimationFrame(frameRef.current);
  }, [status, onComplete]);

  const handleStart = () => {
    initAudio();
    const total = status === "READY" ? getTotalSeconds() : remaining;
    if (total <= 0) return;

    startTimeRef.current = Date.now();
    startRemainingRef.current = total;
    setStatus("RUNNING");
  };

  const handlePause = () => {
    cancelAnimationFrame(frameRef.current);
    setStatus("PAUSED");
  };

  const handleReset = () => {
    cancelAnimationFrame(frameRef.current);
    setIsFlashing(false);
    setStatus("READY");
    setRemaining(getTotalSeconds());
  };

  const pct = getTotalSeconds() > 0 ? remaining / getTotalSeconds() : 0;
  const dashOffset = CIRC * (1 - pct);

  const isEditingDisabled = status === "RUNNING";

  const handleInput = (setter, limit) => (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 2) val = val.slice(-2);
    if (parseInt(val) > limit) val = String(limit);
    setter(val);
  };

  const handleBlur = (setter) => (e) => {
    let val = e.target.value;
    if (val === '') val = '00';
    setter(val.padStart(2, '0'));
  };

  return (
    <div className="tmr-container">
      <div className="tmr-grid-overlay" />
      <div className="tmr-scan-line" />

      <div className="tmr-card">
        <div className="tmr-bracket top-left" />
        <div className="tmr-bracket top-right" />
        <div className="tmr-bracket bottom-left" />
        <div className="tmr-bracket bottom-right" />

        <p className="tmr-hud-label">FOCUSCRON — TIMER</p>

        <div className="tmr-inputs">
          <input
            type="text" value={h}
            onChange={handleInput(setH, 99)}
            onBlur={handleBlur(setH)}
            disabled={isEditingDisabled}
          />
          <span className="tmr-colon">:</span>
          <input
            type="text" value={m}
            onChange={handleInput(setM, 59)}
            onBlur={handleBlur(setM)}
            disabled={isEditingDisabled}
          />
          <span className="tmr-colon">:</span>
          <input
            type="text" value={s}
            onChange={handleInput(setS, 59)}
            onBlur={handleBlur(setS)}
            disabled={isEditingDisabled}
          />
        </div>

        <div className="tmr-ring-container">
          <svg viewBox="0 0 260 260" className="tmr-ring-svg">
            <circle cx="130" cy="130" r="118" fill="none" stroke="#0d2a40" strokeWidth="6" />
            <circle
              cx="130" cy="130" r="118" fill="none"
              stroke="#00f5ff" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.5s linear" }}
            />
          </svg>
          <div className="tmr-ring-content">
            <div className={`tmr-ring-time${isFlashing ? " flash" : ""}`}>
              {fmt(remaining)}
            </div>
          </div>
        </div>

        <p className="tmr-status" style={status === "TIME'S UP" ? { color: '#00f5ff' } : {}}>
          {status}
        </p>

        <div className="tmr-controls">
          <button className="tmr-btn tmr-btn-ghost" onClick={handleReset}>Reset</button>
          {status === "RUNNING" ? (
            <button className="tmr-btn tmr-btn-primary" onClick={handlePause}>Pause</button>
          ) : (
            <button className="tmr-btn tmr-btn-primary" onClick={handleStart}>
              {status === "PAUSED" ? "Resume" : "Start"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
