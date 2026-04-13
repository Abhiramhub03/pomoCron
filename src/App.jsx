import { useState } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Timer from './components/Timer/Timer';
import HomePage from './components/HomePage/HomePage';
import PomodoroTimer from './components/PomodoroTimer/pomo_timer';
import './App.css';

function App() {
  const [page, setPage] = useState('home');

  return (
    <div className="app-layout">
      <Sidebar page={page} setPage={setPage} />

      <main className="main-content">
        {page === 'home' && <HomePage setPage={setPage} />}
        {page === 'timer' && <Timer />}
        {page === 'pomodoro' && <PomodoroTimer />}
      </main>
    </div>
  );
}

export default App;
