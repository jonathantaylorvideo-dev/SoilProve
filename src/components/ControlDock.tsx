// src/components/ControlDock.tsx
import React from 'react';
import { GLASS_STYLE } from './VibeTheme';

interface ControlDockProps {
  parallel: { nx: number; ny: number };
  drawerExpanded: boolean;
  setDrawerExpanded: (expanded: boolean) => void;
  activeCaptureGateway: boolean;
  setActiveCaptureGateway: (active: boolean) => void;
  handleGlobalHomeDismissal: () => void;
  calculatedMrtnRate: number;
  realizedSavingsPerAcre: number;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  parallel,
  drawerExpanded,
  setDrawerExpanded,
  activeCaptureGateway,
  setActiveCaptureGateway,
  handleGlobalHomeDismissal,
  calculatedMrtnRate,
  realizedSavingsPerAcre
}) => {
  const { nx = 0, ny = 0 } = parallel ?? {};

  // Dock is the deepest foreground layer — counter-moves slightly against the map
  const dockTransform = `rotateX(${ny * 1.2}deg) rotateY(${nx * -0.8}deg) translateX(${nx * -4}px) translateY(${ny * -3}px)`;
  const shadowX = nx * -16;
  const shadowY = ny * -16;
  const dockShadow = `${shadowX}px ${shadowY}px 36px rgba(0,0,0,0.5),
    inset 0 1px 0 rgba(255,255,255,0.12),
    inset 0 -1px 0 rgba(0,0,0,0.3),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.2)`;

  // Inner panel bevel
  const panelShadow = `inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.25)`;

  return (
    <footer
      className={`w-full ${GLASS_STYLE} border-t border-white/10 px-0 py-2 pb-safe z-40 shrink-0 relative`}
      style={{
        transform: dockTransform,
        boxShadow: dockShadow,
        transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
        willChange: 'transform',
      }}
    >
      {/* COMPACT STATS STRIP */}
      {!drawerExpanded && !activeCaptureGateway && (
        <div
          className="mx-3 grid grid-cols-2 gap-2 mb-2 bg-black/40 p-2 rounded-xl border border-white/5 font-mono"
          style={{ boxShadow: panelShadow }}
        >
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Target Application Rate</span>
            <span className="text-base font-black text-white tracking-tighter mt-0.5">
              {calculatedMrtnRate ?? '—'} <span className="text-xxs text-[#CCFF00] font-sans font-black">Lbs/Ac</span>
            </span>
          </div>
          <div
            className="flex flex-col items-center justify-center py-1 border-l border-white/5"
          >
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Realized Savings</span>
            <span className="text-base font-black text-[#CCFF00] tracking-tighter mt-0.5">
              ${realizedSavingsPerAcre ?? '—'} <span className="text-xxs text-[#E6F2F2] font-sans font-black">/ Ac</span>
            </span>
          </div>
        </div>
      )}

      {/* CORE 3-SLOT CONTROL MATRIX */}
      <div className="w-full grid grid-cols-3 items-center px-4 h-16">

        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => { setDrawerExpanded(!drawerExpanded); setActiveCaptureGateway(false); }}
            className={`px-4 py-2.5 rounded-xl border font-black text-xs uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all duration-150 min-h-[44px] ${
              drawerExpanded
                ? 'bg-[#1F5A5B] border-[#CCFF00] text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.2)]'
                : 'bg-white/5 border-white/10 text-[#E6F2F2] hover:bg-white/10'
            }`}
            style={{ boxShadow: drawerExpanded ? undefined : panelShadow }}
          >
            <span>📊</span>
            <span className="hidden sm:inline font-black tracking-widest">Parameters</span>
          </button>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => { setActiveCaptureGateway(!activeCaptureGateway); setDrawerExpanded(false); }}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl border-2 transform -translate-y-4 active:scale-90 transition-all duration-150 z-50 ${
              activeCaptureGateway
                ? 'bg-red-600 border-red-400 text-white shadow-lg'
                : 'bg-gradient-to-tr from-emerald-500 to-teal-400 border-emerald-200 text-slate-950 ring-4 ring-emerald-500/20 hover:scale-105'
            }`}
            style={{
              boxShadow: activeCaptureGateway
                ? `0 0 24px rgba(220,38,38,0.5), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.3)`
                : `${shadowX * 0.5}px ${shadowY * 0.5}px 28px rgba(0,0,0,0.5), 0 0 20px rgba(52,211,153,0.25), inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.2)`,
            }}
          >
            {activeCaptureGateway ? '✕' : '+'}
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleGlobalHomeDismissal}
            className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center active:scale-95 hover:bg-white/10 transition-all text-slate-300 min-h-[44px] min-w-[44px]"
            style={{ boxShadow: panelShadow }}
          >
            <span className="text-base font-mono">🏠</span>
          </button>
        </div>

      </div>
    </footer>
  );
};
