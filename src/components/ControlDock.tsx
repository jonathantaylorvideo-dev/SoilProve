// src/components/ControlDock.tsx
import React from 'react';

export const ControlDock: React.FC<any> = ({ drawerExpanded, setDrawerExpanded, handleGlobalHomeDismissal }) => (
  <div className="absolute bottom-0 left-0 w-full z-50">
    {/* Mountain / chevron silhouette */}
    <svg
      viewBox="0 0 375 200"
      preserveAspectRatio="none"
      className="w-full"
      style={{ height: 200, display: 'block' }}
    >
      <polygon
        points="0,200 0,160 120,60 187,110 255,60 375,160 375,200"
        fill="#0D3A3B"
      />
    </svg>

    {/* Drawer panel */}
    <div
      className="bg-[#0D3A3B] overflow-hidden transition-all duration-500"
      style={{ height: drawerExpanded ? 80 : 0 }}
    >
      <div className="px-6 py-4 flex items-center justify-between">
        <span className="text-[#CCFF00] font-mono text-[10px] uppercase tracking-widest">Telemetry Stream</span>
        <span className="text-white/50 font-mono text-[10px]">FIELD-CORN-BELT-04</span>
      </div>
    </div>

    {/* Bottom action row */}
    <div className="bg-[#0D3A3B] flex items-center justify-around px-8 pb-6 pt-2 gap-4">
      <button
        onClick={handleGlobalHomeDismissal}
        className="w-10 h-10 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white/70">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
      </button>
      <button
        onClick={() => setDrawerExpanded((v: boolean) => !v)}
        className="w-10 h-10 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white/70">
          <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
        </svg>
      </button>
      <button className="w-14 h-14 rounded-full flex items-center justify-center"
        style={{ background: '#F05A28', boxShadow: '0 0 20px rgba(240,90,40,0.4)' }}
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
          <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.92c.04-.34.07-.69.07-1.08s-.03-.74-.07-1.08l2.32-1.81c.21-.16.27-.45.13-.68l-2.2-3.81c-.13-.23-.42-.31-.65-.23l-2.74 1.1c-.57-.44-1.18-.81-1.86-1.08l-.41-2.92A.488.488 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.41 2.92c-.68.27-1.29.64-1.86 1.08L4.49 5.33c-.24-.09-.52 0-.65.23l-2.2 3.81c-.14.23-.08.52.13.68l2.32 1.81C4.03 12.26 4 12.61 4 13s.03.74.07 1.08L1.75 15.9c-.21.16-.27.45-.13.68l2.2 3.81c.13.23.42.31.65.23l2.74-1.1c.57.44 1.18.81 1.86 1.08l.41 2.92c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.41-2.92c.68-.27 1.29-.64 1.86-1.08l2.74 1.1c.24.09.52 0 .65-.23l2.2-3.81c.14-.23.08-.52-.13-.68l-2.32-1.81z" />
        </svg>
      </button>
      <button className="w-10 h-10 rounded-full bg-white/8 border border-white/10 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white/70">
          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
        </svg>
      </button>
    </div>
  </div>
);
