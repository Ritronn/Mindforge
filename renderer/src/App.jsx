import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from './AuthContext';
import LiveScore from './components/LiveScore';
import Heatmap from './components/Heatmap';
import DeepWorkRamp from './components/DeepWorkRamp';
import FocusDebt from './components/FocusDebt';
import Dashboard from './components/Dashboard';
import AnalyticsDashboard from './components/Analytics';
import PomodoroTimer from './components/PomodoroTimer';
import DailyHabits from './components/DailyHabits';
import FocusRoom from './components/FocusRoom';
import Session from './components/Session';
import DistractionShield from './components/DistractionShield';
import AmbientPlayer from './components/AmbientPlayer';
import AuthPage from './components/AuthPage';
import TagsManager from './components/TagsManager';
import EisenhowerMatrix from './components/EisenhowerMatrix';
import EmailHistory from './components/EmailHistory';

import Navbar from './components/Navbar';

export default function App() {
  const location = useLocation();
  const { user, loading, signOut } = useAuth();
  const isHabits = location.pathname === '/habits';

  // ─── Loading state ───
  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', background: '#F5F4F0' }}>
        <div style={{
          width: '32px', height: '32px',
          border: '3px solid rgba(0,0,0,0.1)',
          borderTopColor: '#0A0A0A',
          borderRadius: '50%',
          animation: 'spin 0.6s linear infinite',
        }} />
      </div>
    );
  }

  // ─── Not authenticated → show login ───
  if (!user) {
    return <AuthPage />;
  }

  // ─── Authenticated → main app ───
  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', background: '#F5F4F0', overflow: 'hidden' }}>

      {/* NAVBAR */}
      <Navbar user={user} signOut={signOut} />

      {/* Page Content */}
      <div style={{ flex: 1, display: 'flex', width: '100%', position: 'relative', overflowY: 'auto', overflowX: 'hidden' }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/session" element={<Session />} />
          <Route path="/pomodoro" element={<PomodoroTimer />} />
          <Route path="/habits" element={<DailyHabits />} />
          <Route path="/analytics" element={<AnalyticsDashboard />} />
          <Route path="/tags" element={<TagsManager />} />
          <Route path="/matrix" element={<EisenhowerMatrix />} />
          <Route path="/room" element={<FocusRoom />} />
          <Route path="/reports" element={<EmailHistory />} />
        </Routes>
      </div>

      {/* Bottom-left Ambient Sounds */}
      <div style={{ position: 'fixed', bottom: '20px', left: '20px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6b7280', zIndex: 50, cursor: 'pointer' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>
        <span>Ambient Sounds</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
      </div>

      <DistractionShield />
    </div>
  );
}
