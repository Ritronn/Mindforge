import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, tagsApi, matrixApi } from '../api';
import useTypewriter from '../hooks/useTypewriter';

const heatmapDataToMatrix = (data) => {
  if (!Array.isArray(data)) return [];
  return data.map(item => ({
    ...item,
  }));
};

export default function Dashboard() {
  const navigate = useNavigate();

  // Existing states & logic
  const [ramp, setRamp] = useState(null);
  const [debt, setDebt] = useState(null);
  const [matrix, setMatrix] = useState([]);
  const [summary, setSummary] = useState(null);
  const [tags, setTags] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const [rampRes, debtRes, heatRes, sumRes, tagsRes, tasksRes] = await Promise.allSettled([
        dashboardApi.ramp(),
        dashboardApi.debt(),
        dashboardApi.heatmap(),
        dashboardApi.summary(),
        tagsApi.getAll(),
        matrixApi.getTasks(),
      ]);
      if (rampRes.status === 'fulfilled') setRamp(rampRes.value);
      if (debtRes.status === 'fulfilled') setDebt(debtRes.value);
      if (heatRes.status === 'fulfilled' && Array.isArray(heatRes.value) && heatRes.value.length > 0) {
        setMatrix(heatmapDataToMatrix(heatRes.value));
      }
      if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
      if (tagsRes.status === 'fulfilled') setTags(tagsRes.value || []);
      if (tasksRes.status === 'fulfilled') setTasks(tasksRes.value || []);
    };

    fetchData();
  }, []);

  const focusList = tasks.filter(t => (t.quadrant === 'do_first' || t.quadrant === 'schedule') && !t.completed);

  // Visual feature states & refs
  const videoWrapperRef = useRef(null);

  const [showPills, setShowPills] = useState(false);
  const [copied, setCopied] = useState(false);

  // Typewriter effect setup
  const welcomeText = "We track apps and session metrics dynamically. Design your own flow state and work at the speed of thought.";
  const { displayed, done } = useTypewriter(welcomeText, 38, 600);

  // Load action pills 400ms after load
  useEffect(() => {
    const timer = setTimeout(() => setShowPills(true), 400);
    return () => clearTimeout(timer);
  }, []);

  // Smooth GPU-accelerated parallax: lerped CSS transform instead of video seeking
  useEffect(() => {
    // Max px the video shifts in each axis
    const MAX_SHIFT_X = 30;
    const MAX_SHIFT_Y = 20;
    const LERP_SPEED = 0.08; // 8% per frame — smooth but responsive

    // Target position (normalized -1 to 1)
    const target = { x: 0, y: 0 };
    // Current interpolated position
    const current = { x: 0, y: 0 };
    let rafId = null;

    const handleMouseMove = (e) => {
      // Normalize mouse position to -1…1 range (center = 0)
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = () => {
      // Lerp current toward target
      current.x += (target.x - current.x) * LERP_SPEED;
      current.y += (target.y - current.y) * LERP_SPEED;

      const wrapper = videoWrapperRef.current;
      if (wrapper) {
        const tx = current.x * MAX_SHIFT_X;
        const ty = current.y * MAX_SHIFT_Y;
        wrapper.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.08)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('hello@mindforge.app');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        paddingLeft: 'clamp(20px, 4vw, 40px)',
        paddingRight: 'clamp(20px, 4vw, 40px)',
        fontFamily: 'var(--font-body)',
      }}
      className="relative w-full bg-black justify-end pb-12 md:justify-center md:pb-0 select-none z-0"
    >
      {/* Background Video — parallax wrapper */}
      <div
        ref={videoWrapperRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          willChange: 'transform',
          transform: 'translate3d(0,0,0) scale(1.08)',
        }}
      >
        <video
          className="w-full h-full object-cover"
          style={{ objectPosition: '70% center' }}
          muted
          playsInline
          preload="auto"
          autoPlay
          loop
        >
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Light Gradient Overlay to guarantee black text contrast & readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/25 to-transparent z-1 pointer-events-none" />

      {/* Content Container */}
      <div 
        style={{
          maxWidth: '36rem',
          position: 'relative',
          zIndex: 10,
          overflow: 'visible',
          fontFamily: 'var(--font-body)',
        }}
        className="flex flex-col mt-24 md:mt-0"
      >
        {/* 1. Blurred Intro Label */}
        <div 
          style={{ 
            fontSize: 'clamp(18px, 4vw, 26px)', 
            lineHeight: 1.3, 
            fontWeight: 400, 
            color: '#000',
            filter: 'blur(4px)',
            pointerEvents: 'none',
            userSelect: 'none',
            marginBottom: '1.25rem',
            fontFamily: 'var(--font-body)',
          }}
        >
          MindForge is a distraction shield and adaptive focus optimizer that shapes system-wide tracking into absolute clarity.
        </div>

        {/* 2. Typewriter Text */}
        <p 
          className="text-black mb-6 font-normal tracking-tight" 
          style={{ 
            fontSize: 'clamp(18px, 4vw, 26px)', 
            lineHeight: 1.35, 
            minHeight: '54px',
            fontFamily: 'var(--font-body)',
          }}
        >
          {displayed}
          {!done && (
            <span className="inline-block w-[2px] h-[1.1em] bg-black align-middle ml-[2px] animate-blink" />
          )}
        </p>

        {/* 3. Action Pill Buttons */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 0,
            rowGap: '4px',
            opacity: showPills ? 1 : 0,
            transform: showPills ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
            fontFamily: 'var(--font-body)',
          }}
        >
          <button
            onClick={() => navigate('/session')}
            className="white-pill"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Start Session
          </button>
          <button
            onClick={() => navigate('/analytics')}
            className="white-pill"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Analytics Dashboard
          </button>
          <button
            onClick={() => navigate('/matrix')}
            className="white-pill"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Eisenhower Matrix
          </button>
          <button
            onClick={() => navigate('/habits')}
            className="white-pill"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Habits Tracker
          </button>

          {/* Contact Copy Pill */}
          <button
            onClick={handleCopyEmail}
            className="outline-pill"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {copied ? 'Copied!' : 'hello@mindforge.app'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block' }}>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>

        {/* Today's Focus List */}
        {focusList.length > 0 && (
          <div className="mt-10 pt-6 border-t border-black/10 max-w-md" style={{ fontFamily: 'var(--font-body)' }}>
            <h2 className="text-[14px] font-semibold tracking-wider text-black/60 uppercase mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              Today's Focus Tasks
            </h2>
            <div className="flex flex-col gap-2.5">
              {focusList.map(task => (
                <div key={task.id} className="flex items-center gap-2 text-black text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>
                  <span className="text-black/40">✳︎</span>
                  <span className="font-medium">{task.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
