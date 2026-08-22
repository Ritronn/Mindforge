import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const MAIN_NAV = [
  { label: 'Home', path: '/' },
  { label: 'Session', path: '/session' },
  { label: 'Pomodoro', path: '/pomodoro' },
  { label: 'Habits', path: '/habits' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Matrix', path: '/matrix' },
  { label: 'Focus Room', path: '/room' },
  { label: 'Reports', path: '/reports' },
];

export default function Navbar({ user, signOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isHabits = location.pathname === '/habits';
  const hideTimerRef = useRef(null);
  const navRef = useRef(null);

  // Show navbar when mouse is near the top; hide when it moves away
  useEffect(() => {
    const TRIGGER_ZONE = 90; // px from top edge

    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const startHideTimer = () => {
      if (!hideTimerRef.current) {
        hideTimerRef.current = setTimeout(() => {
          setVisible(false);
          hideTimerRef.current = null;
        }, 500);
      }
    };

    const handleMouseMove = (e) => {
      const inTriggerZone = e.clientY <= TRIGGER_ZONE;
      const overNav = navRef.current && navRef.current.contains(e.target);

      if (inTriggerZone || overNav) {
        clearHideTimer();
        setVisible(true);
      } else {
        // Mouse is outside both the trigger zone and the nav — start hiding
        startHideTimer();
      }
    };

    const handleMouseLeaveWindow = () => {
      startHideTimer();
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.documentElement.addEventListener('mouseleave', handleMouseLeaveWindow);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeaveWindow);
      clearHideTimer();
    };
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        style={{
          fontFamily: 'var(--font-body)',
          opacity: (isHome || visible) ? 1 : 0,
          transform: (isHome || visible) ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'opacity 0.35s ease, transform 0.35s ease',
          pointerEvents: (isHome || visible) ? 'auto' : 'none',
          background: 'rgba(245, 244, 240, 0.92)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        }}
        className="fixed top-0 left-0 w-full z-20 px-6 sm:px-10 py-6 sm:py-7 flex flex-row justify-between items-center select-none"
      >
        {/* Left: Logo */}
        <div className="flex flex-row items-center gap-2 cursor-pointer">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span
            className="text-[17px] sm:text-[19px] tracking-tight text-black font-semibold"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            MindForge
          </span>
        </div>

        {/* Center: Desktop Nav Links — clean spacing, no commas */}
        <div
          className="hidden md:flex flex-row items-center"
          style={{ gap: '28px', fontFamily: 'var(--font-body)' }}
        >
          {MAIN_NAV.map((item) => {
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`nav-link${isActive ? ' active' : ''}`}
                style={{ fontFamily: 'var(--font-body)' }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </div>

        {/* Right: Desktop CTA & Streak */}
        <div className="hidden md:flex flex-row items-center gap-4" style={{ fontFamily: 'var(--font-body)' }}>
          {isHabits && (
            <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 rounded-full px-3 py-1 text-xs text-orange-600 font-medium">
              🔥 <span>STREAK 1/3</span>
            </div>
          )}

          <button
            onClick={signOut}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              letterSpacing: '0.03em',
              padding: '6px 18px',
              borderRadius: '9999px',
              border: '1px solid rgba(0,0,0,0.15)',
              background: 'transparent',
              color: '#1a1a1a',
              cursor: 'pointer',
              transition: 'background 0.2s ease, color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#1a1a1a';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#1a1a1a';
            }}
          >
            Sign Out
          </button>

          {/* ─── Window Controls (Electron frameless titlebar) ─── */}
          {window.mindforge && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: '8px', WebkitAppRegion: 'no-drag' }}>
              {/* Minimize */}
              <button
                onClick={() => window.mindforge.minimize()}
                title="Minimize"
                style={{
                  width: '36px', height: '28px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  borderRadius: '6px',
                  color: '#555', transition: 'background 0.15s ease, color 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12"><rect x="1" y="5.5" width="10" height="1" rx="0.5" fill="currentColor"/></svg>
              </button>
              {/* Maximize / Restore */}
              <button
                onClick={() => window.mindforge.maximize()}
                title="Maximize"
                style={{
                  width: '36px', height: '28px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  borderRadius: '6px',
                  color: '#555', transition: 'background 0.15s ease, color 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.2" fill="none"/></svg>
              </button>
              {/* Close */}
              <button
                onClick={() => window.mindforge.close()}
                title="Close"
                style={{
                  width: '36px', height: '28px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  borderRadius: '6px',
                  color: '#555', transition: 'background 0.15s ease, color 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#e81123'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#555'; }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 2L10 10M10 2L2 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex flex-col md:hidden justify-center items-center w-6 h-6 focus:outline-none z-30 cursor-pointer"
          aria-label="Toggle menu"
        >
          <div className="flex flex-col gap-[5px]">
            <span className={`w-5 h-[1.5px] bg-black transition-all duration-300 transform ${isOpen ? 'rotate-45 translate-y-[6.5px]' : ''}`} />
            <span className={`w-5 h-[1.5px] bg-black transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
            <span className={`w-5 h-[1.5px] bg-black transition-all duration-300 transform ${isOpen ? '-rotate-45 -translate-y-[6.5px]' : ''}`} />
          </div>
        </button>
      </nav>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 bg-white/95 backdrop-blur-sm flex flex-col justify-center px-8 gap-6 transition-opacity duration-300 md:hidden z-10 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {MAIN_NAV.map((item) => {
          const isActive = item.path === '/'
            ? location.pathname === '/'
            : location.pathname === item.path;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`text-[28px] text-black hover:opacity-60 transition-opacity ${
                isActive ? 'font-semibold' : 'font-normal opacity-70'
              }`}
              style={{ fontFamily: 'var(--font-body)' }}
            >
              {item.label}
            </NavLink>
          );
        })}

        <button
          onClick={() => {
            setIsOpen(false);
            signOut();
          }}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '16px',
            padding: '10px 28px',
            borderRadius: '9999px',
            border: '1px solid rgba(0,0,0,0.15)',
            background: 'transparent',
            color: '#1a1a1a',
            cursor: 'pointer',
            textAlign: 'left',
            width: 'fit-content',
            transition: 'background 0.2s ease, color 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#1a1a1a';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#1a1a1a';
          }}
        >
          Sign Out
        </button>
      </div>
    </>
  );
}
