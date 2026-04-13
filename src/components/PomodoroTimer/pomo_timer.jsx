import { useState, useEffect, useRef, useCallback } from "react";
import "./pomo_timer.css";
import { useAudio } from "../../utils/useAudio";

const MODES = {
  focus: { label: "FOCUS SESSION", secs: 25 * 60, color: "#00f5ff", shadow: "rgba(0,245,255,0.4)" },
  short: { label: "SHORT BREAK", secs: 5 * 60, color: "#ff6b35", shadow: "rgba(255,107,53,0.4)" },
  long: { label: "LONG BREAK", secs: 15 * 60, color: "#a855f7", shadow: "rgba(168,85,247,0.4)" },
};

const CIRC = 2 * Math.PI * 118;

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function PomodoroTimer() {
  const { initAudio, playBeep, stopAudio } = useAudio();

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);
  const [mode, setModeState] = useState("focus");
  const [remaining, setRemaining] = useState(MODES.focus.secs);
  const [running, setRunning] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [focusMinutes, setFocusMinutes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [currentSession, setCurrentSession] = useState(0);
  const frameRef = useRef(null);
  const startTimeRef = useRef(null);
  const startRemainingRef = useRef(null);
  const totalSecsRef = useRef(MODES.focus.secs);

  const switchMode = useCallback((m) => {
    cancelAnimationFrame(frameRef.current);
    setModeState(m);
    setRemaining(MODES[m].secs);
    totalSecsRef.current = MODES[m].secs;
    setRunning(false);
  }, []);

  const onComplete = useCallback((completedMode, prevSessions) => {
    cancelAnimationFrame(frameRef.current);
    setRunning(false);

    playBeep();
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 3400);

    if (completedMode === "focus") {
      const newSessions = prevSessions + 1;
      setSessionsCompleted(newSessions);
      setFocusMinutes((m) => m + 25);
      setStreak((s) => s + 1);
      setCurrentSession(newSessions % 4);
      const next = newSessions % 4 === 0 ? "long" : "short";
      setTimeout(() => switchMode(next), 600);
    } else {
      setTimeout(() => switchMode("focus"), 600);
    }
  }, [playBeep, switchMode]);

  useEffect(() => {
    if (running) {
      const tick = () => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const newRemaining = Math.max(0, startRemainingRef.current - elapsed);

        if (newRemaining <= 0) {
          cancelAnimationFrame(frameRef.current);
          setRemaining(0);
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
  }, [running]);

  useEffect(() => {
    if (running && remaining <= 0) {
      onComplete(mode, sessionsCompleted);
    }
  }, [running, remaining, mode, sessionsCompleted, onComplete]);

  const toggleTimer = () => {
    initAudio();
    if (!running) {
      startTimeRef.current = Date.now();
      startRemainingRef.current = remaining;
    } else {
      cancelAnimationFrame(frameRef.current);
    }
    setRunning((r) => !r);
  };

  const resetTimer = () => {
    stopAudio();
    cancelAnimationFrame(frameRef.current);
    setRunning(false);
    setRemaining(totalSecsRef.current);
  };

  const skipSession = () => {
    cancelAnimationFrame(frameRef.current);
    setRunning(false);
    onComplete(mode, sessionsCompleted);
  };

  const pct = remaining / totalSecsRef.current;
  const dashOffset = CIRC * (1 - pct);
  const { color, shadow, label } = MODES[mode];

  return (
    <div className="pomo-container">
      {/* Grid overlay */}
      <div className="pomo-grid-overlay" />

      {/* Scan line */}
      <div className="pomo-scan-line" />

      {/* Corner brackets */}
      {[
        { top: 16, left: 16, borderWidth: "1px 0 0 1px" },
        { top: 16, right: 16, borderWidth: "1px 1px 0 0" },
        { bottom: 16, left: 16, borderWidth: "0 0 1px 1px" },
        { bottom: 16, right: 16, borderWidth: "0 1px 1px 0" },
      ].map((s, i) => (
        <div key={i} className="pomo-bracket" style={{ ...s }} />
      ))}

      {/* HUD Label */}
      <p className="pomo-hud-label">
        Pomodoro Timer
      </p>

      {/* Mode Tabs */}
      <div className="pomo-mode-tabs">
        {Object.keys(MODES).map((m) => (
          <button key={m} className={`pomo-tab${mode === m ? " active" : ""}`} onClick={() => switchMode(m)}>
            {m === "focus" ? "Focus" : m === "short" ? "Short Break" : "Long Break"}
          </button>
        ))}
      </div>

      {/* Ring Timer */}
      <div className="pomo-ring-container">
        <svg viewBox="0 0 260 260" className="pomo-ring-svg">
          <circle cx="130" cy="130" r="118" fill="none" stroke="#0d2a40" strokeWidth="6" />
          <circle
            cx="130" cy="130" r="118" fill="none"
            stroke={color} strokeWidth="6" strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 0.5s linear, stroke 0.4s" }}
          />
        </svg>
        <div className="pomo-ring-content">
          <div className={`pomo-ring-time${isFlashing ? " flash" : ""}`} style={{ color, textShadow: `0 0 20px ${shadow}` }}>
            {fmt(remaining)}
          </div>
          <div className="pomo-ring-label">{label}</div>
        </div>
      </div>

      {/* Session Dots */}
      <div className="pomo-session-dots">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`dot${i < sessionsCompleted % 4 ? " done" : ""}${i === currentSession % 4 ? " active" : ""}`} />
        ))}
      </div>

      {/* Controls */}
      <div className="pomo-controls">
        <button className="pomo-btn pomo-btn-ghost" onClick={resetTimer}>Reset</button>
        <button className="pomo-btn pomo-btn-primary" onClick={toggleTimer}>
          {running ? "Pause" : remaining === MODES[mode].secs ? "Start" : "Resume"}
        </button>
        <button className="pomo-btn pomo-btn-ghost" onClick={skipSession}>Skip</button>
      </div>

      {/* Stats */}
      <div className="pomo-stats">
        {[
          { val: sessionsCompleted, lbl: "Completed" },
          { val: `${focusMinutes}m`, lbl: "Focus Time" },
          { val: streak, lbl: "Streak" },
        ].map(({ val, lbl }) => (
          <div key={lbl} className="pomo-stat-item">
            <div className="pomo-stat-value">{val}</div>
            <div className="pomo-stat-label">{lbl}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
