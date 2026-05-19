// src/components/ControlDock.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

interface ControlDockProps {
  drawerExpanded: boolean;
  setDrawerExpanded: (expanded: boolean) => void;
  activeCaptureGateway: boolean;
  setActiveCaptureGateway: (active: boolean) => void;
  handleGlobalHomeDismissal: () => void;
  // Ingested data metrics
  calculatedMrtnRate: number;
  realizedSavingsPerAcre: number;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  drawerExpanded,
  setDrawerExpanded,
  activeCaptureGateway,
  setActiveCaptureGateway,
  handleGlobalHomeDismissal,
  calculatedMrtnRate,
  realizedSavingsPerAcre
}) => {
  return (
    <footer className={`w-full ${GLASS_STYLE} border-t border-white/10 px-0 py-2 pb-safe z-40 shrink-0 relative shadow-[0_8px_32px_0_rgba(13,58,59,0.37)]`}>

      {/* COMPACT FLOATING HEADS UP PREVIEW STRIP */}
      {!drawerExpanded && !activeCaptureGateway && (
        <div className="mx-3 grid grid-cols-2 gap-2 mb-2 bg-black/40 p-2 rounded-xl border border-white/5 font-mono">
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Target Application Rate</span>
            <span className="text-base font-black text-white tracking-tighter mt-0.5">
              {calculatedMrtnRate} <span className="text-xxs text-[#CCFF00] font-sans font-black">Lbs/Ac</span>
            </span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 border-l border-white/5">
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Realized Savings</span>
            <span className="text-base font-black text-[#CCFF00] tracking-tighter mt-0.5">
              ${realizedSavingsPerAcre} <span className="text-xxs text-[#E6F2F2] font-sans font-black">/ Ac</span>
            </span>
          </div>
        </div>
      )}

      {/* CORE 3-SLOT HORIZONTAL CONTROL MATRIX */}
      <div className="w-full grid grid-cols-3 items-center px-4 h-16">

        {/* LEFT COLUMN slot: Lower Left Parameter Drawer Toggle */}
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => { setDrawerExpanded(!drawerExpanded); setActiveCaptureGateway(false); }}
            className={`px-4 py-2.5 rounded-xl border font-black text-xs uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all duration-150 min-h-[44px] ${
              drawerExpanded 
                ? 'bg-[#1F5A5B] border-[#CCFF00] text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.2)]' 
                : 'bg-white/5 border-white/10 text-[#E6F2F2] hover:bg-white/10'
            }`}
          >
            <span>📊</span>
            <span className="hidden sm:inline font-black tracking-widest">Parameters</span>
          </button>
        </div>

        {/* CENTER COLUMN slot: Perfectly anchored high-contrast Capture Gateway Trigger */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => { setActiveCaptureGateway(!activeCaptureGateway); setDrawerExpanded(false); }}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl border-2 transform -translate-y-4 active:scale-90 transition-all duration-150 z-50 ${
              activeCaptureGateway 
                ? 'bg-red-600 border-red-400 text-white shadow-lg' 
                : 'bg-gradient-to-tr from-emerald-500 to-teal-400 border-emerald-200 text-slate-950 ring-4 ring-emerald-500/20 shadow-[0_8px_32px_0_rgba(13,58,59,0.37)] hover:scale-105'
            }`}
          >
            {activeCaptureGateway ? '✕' : '+'}
          </button>
        </div>

        {/* RIGHT COLUMN slot: Home View Reset Node */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleGlobalHomeDismissal}
            className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center active:scale-95 hover:bg-white/10 transition-all text-slate-300 min-h-[44px] min-w-[44px]"
          >
            <span className="text-base font-mono">🏠</span>
          </button>
        </div>

      </div>
    </footer>
  );
};