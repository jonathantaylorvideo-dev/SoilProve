// src/components/HudNavigation.tsx
import React from 'react';

interface HudNavigationProps {
  activeCaptureGateway: boolean;
  setActiveCaptureGateway: (v: boolean) => void;
}

export const HudNavigation: React.FC<HudNavigationProps> = ({ activeCaptureGateway, setActiveCaptureGateway }) => {
  return (
    <div className="absolute top-0 left-0 w-full z-40 pointer-events-none">
      {/* Top bar row */}
      <div className="flex items-start justify-between px-4 pt-4">
        {/* Gear icon */}
        <button
          className="pointer-events-auto w-10 h-10 flex items-center justify-center"
          onClick={() => {}}
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7 text-white/80 fill-current">
            <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.92c.04-.34.07-.69.07-1.08s-.03-.74-.07-1.08l2.32-1.81c.21-.16.27-.45.13-.68l-2.2-3.81c-.13-.23-.42-.31-.65-.23l-2.74 1.1c-.57-.44-1.18-.81-1.86-1.08l-.41-2.92A.488.488 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.41 2.92c-.68.27-1.29.64-1.86 1.08L4.49 5.33c-.24-.09-.52 0-.65.23l-2.2 3.81c-.14.23-.08.52.13.68l2.32 1.81C4.03 12.26 4 12.61 4 13s.03.74.07 1.08L1.75 15.9c-.21.16-.27.45-.13.68l2.2 3.81c.13.23.42.31.65.23l2.74-1.1c.57.44 1.18.81 1.86 1.08l.41 2.92c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.41-2.92c.68-.27 1.29-.64 1.86-1.08l2.74 1.1c.24.09.52 0 .65-.23l2.2-3.81c.14-.23.08-.52-.13-.68l-2.32-1.81z" />
          </svg>
        </button>

        {/* Circular power button — centered */}
        <div className="flex flex-col items-center pointer-events-auto" style={{ marginTop: '-4px' }}>
          <button
            onClick={() => setActiveCaptureGateway(!activeCaptureGateway)}
            className="relative flex items-center justify-center"
            style={{ width: 90, height: 90 }}
          >
            {/* Outer dark metallic ring */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #2a4a4e, #0d2426)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.6), inset 0 2px 4px rgba(255,255,255,0.08)',
              }}
            />
            {/* Green arc ring */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 90 90"
              style={{ transform: 'rotate(-90deg)' }}
            >
              <circle cx="45" cy="45" r="38" fill="none" stroke="#0d3a3b" strokeWidth="6" />
              <circle
                cx="45" cy="45" r="38"
                fill="none"
                stroke={activeCaptureGateway ? '#CCFF00' : '#4ADE80'}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="200 239"
                style={{ filter: 'drop-shadow(0 0 6px #4ADE80)' }}
              />
            </svg>
            {/* Inner power icon */}
            <div className="relative z-10 flex items-center justify-center w-14 h-14 rounded-full"
              style={{
                background: 'radial-gradient(circle at 40% 35%, #1a4a30, #0d2e1e)',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.5)',
              }}
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
                <path
                  d="M12 3v5M7.5 5.5A7 7 0 1 0 12 5"
                  stroke={activeCaptureGateway ? '#CCFF00' : '#4ADE80'}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${activeCaptureGateway ? '#CCFF00' : '#4ADE80'})` }}
                />
              </svg>
            </div>
          </button>
        </div>

        {/* Battery percentage */}
        <div className="flex items-center gap-1.5 pt-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white/70">
            <path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33C16.4 22 17 21.4 17 20.67V5.33C17 4.6 16.4 4 15.67 4z" />
          </svg>
          <span className="text-white font-mono text-sm font-semibold">94%</span>
        </div>
      </div>
    </div>
  );
};
