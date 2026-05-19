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
  historicalBaseRate: number;
  setHistoricalBaseRate: (rate: number) => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  drawerExpanded,
  setDrawerExpanded,
  activeCaptureGateway,
  setActiveCaptureGateway,
  handleGlobalHomeDismissal,
  historicalBaseRate,
  setHistoricalBaseRate,
}) => {
  const traditionalSpend = Math.round(historicalBaseRate * 420);
  const optimizedSpend   = Math.round(historicalBaseRate * 280);
  const savedAmount      = traditionalSpend - optimizedSpend;

  const dockShadow = `0px -4px 36px rgba(0,0,0,0.5),
    inset 0 1px 0 rgba(255,255,255,0.12),
    inset 0 -1px 0 rgba(0,0,0,0.3),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.2)`;

  const panelShadow = `inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.25)`;

  return (
    <footer
      className={`w-full ${GLASS_STYLE} border-t border-white/10 z-40 shrink-0`}
      style={{ boxShadow: dockShadow }}
    >
      {/* FINANCIAL READOUT STRIP */}
      <div
        className="mx-3 mt-2 grid grid-cols-3 gap-2 bg-black/40 px-3 py-2 rounded-xl border border-white/5 font-mono"
        style={{ boxShadow: panelShadow }}
      >
        {/* Traditional Spend */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-[#E6F2F2]/50 font-black uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
            Traditional Spend
          </span>
          <span className="text-sm font-black text-white/70 tracking-tighter mt-0.5 line-through decoration-red-400">
            ${traditionalSpend.toLocaleString()}
          </span>
        </div>

        {/* Savings Recovered — center, most prominent */}
        <div className="flex flex-col items-center justify-center border-x border-white/5 px-1">
          <span className="font-black uppercase tracking-widest leading-none text-[#CCFF00]" style={{ fontSize: '7px' }}>
            Savings Recovered
          </span>
          <span className="text-base font-black text-[#CCFF00] tracking-tighter mt-0.5"
            style={{ textShadow: '0 0 12px rgba(204,255,0,0.6)' }}>
            ${savedAmount.toLocaleString()}
          </span>
        </div>

        {/* Optimized Spend */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-[#E6F2F2]/50 font-black uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
            Optimized Spend
          </span>
          <span className="text-sm font-black text-emerald-400 tracking-tighter mt-0.5">
            ${optimizedSpend.toLocaleString()}
          </span>
        </div>
      </div>

      {/* CORE 3-SLOT CONTROL MATRIX */}
      <div className="w-full grid grid-cols-3 items-center px-3 py-2 gap-2">

        {/* LEFT — Home + Telemetry Drawer Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleGlobalHomeDismissal}
            className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center active:scale-95 hover:bg-white/10 transition-all min-h-[44px] min-w-[44px]"
            style={{ boxShadow: panelShadow }}
            title="Home"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#E6F2F2]">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => { setDrawerExpanded(!drawerExpanded); setActiveCaptureGateway(false); }}
            className={`flex-1 h-11 rounded-xl border font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-all duration-150 min-h-[44px] ${
              drawerExpanded
                ? 'bg-[#1F5A5B] border-[#CCFF00] text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.2)]'
                : 'bg-white/5 border-white/10 text-[#E6F2F2] hover:bg-white/10'
            }`}
            style={{ boxShadow: drawerExpanded ? undefined : panelShadow }}
          >
            <span className="text-sm">📊</span>
            <span className="hidden sm:inline">Telemetry</span>
          </button>
        </div>

        {/* CENTER — Base Rate Input Modifier */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-[#E6F2F2]/50 font-black uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
            Base Rate (lbs/ac)
          </span>
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl px-2 h-9"
            style={{ boxShadow: panelShadow }}>
            <button
              type="button"
              onClick={() => setHistoricalBaseRate(Math.max(0, historicalBaseRate - 5))}
              className="w-6 h-6 flex items-center justify-center text-[#E6F2F2]/60 hover:text-[#CCFF00] font-black text-base leading-none active:scale-90 transition-all"
            >−</button>
            <input
              type="number"
              value={historicalBaseRate}
              onChange={e => setHistoricalBaseRate(Math.max(0, Number(e.target.value)))}
              className="w-10 bg-transparent text-center font-mono font-black text-sm text-[#E6F2F2] focus:outline-none focus:text-[#CCFF00] transition-colors"
            />
            <button
              type="button"
              onClick={() => setHistoricalBaseRate(historicalBaseRate + 5)}
              className="w-6 h-6 flex items-center justify-center text-[#E6F2F2]/60 hover:text-[#CCFF00] font-black text-base leading-none active:scale-90 transition-all"
            >+</button>
          </div>
        </div>

        {/* RIGHT — Capture CTA */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => { setActiveCaptureGateway(!activeCaptureGateway); setDrawerExpanded(false); }}
            className={`h-11 px-5 rounded-xl border-2 font-black text-sm uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all duration-150 min-h-[44px] ${
              activeCaptureGateway
                ? 'border-red-400 text-white'
                : 'border-[#F05A28] text-white hover:brightness-110'
            }`}
            style={{
              background: activeCaptureGateway ? '#dc2626' : '#F05A28',
              boxShadow: activeCaptureGateway
                ? '0 0 24px rgba(220,38,38,0.5), inset 0 1px 0 rgba(255,255,255,0.2)'
                : '0 4px 20px rgba(240,90,40,0.45), inset 0 1px 0 rgba(255,255,255,0.25)',
            }}
          >
            <span className="text-lg font-black leading-none">{activeCaptureGateway ? '✕' : '+'}</span>
            <span className="hidden sm:inline">{activeCaptureGateway ? 'Cancel' : 'Capture'}</span>
          </button>
        </div>

      </div>
    </footer>
  );
};
