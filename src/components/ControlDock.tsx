// src/components/ControlDock.tsx
import React from 'react';
import { GLASS_STYLE } from './VibeTheme';
import { FieldReport } from '../services/schemaValidator';

interface ControlDockProps {
  currentRole: 'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder';
  parallel: { nx: number; ny: number };
  drawerExpanded: boolean;
  setDrawerExpanded: (expanded: boolean) => void;
  activeCaptureGateway: boolean;
  setActiveCaptureGateway: (active: boolean) => void;
  historicalBaseRate: number;
  setHistoricalBaseRate: (rate: number) => void;
  totalSavedAmount: number;
  totalOptimizedSpend: number;
  traditionalBaseSpend: number;
  report?: FieldReport;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  currentRole, drawerExpanded, setDrawerExpanded,
  activeCaptureGateway, setActiveCaptureGateway,
  historicalBaseRate, setHistoricalBaseRate,
  totalSavedAmount,
  totalOptimizedSpend,
  traditionalBaseSpend,
}) => {
  // Permissions logic
  const canEditParameters = currentRole === 'Administrator' || currentRole === 'Farm Manager';

  const dockShadow = `0px -4px 36px rgba(0,0,0,0.5),
    inset 0 1px 0 rgba(255,255,255,0.12), /* Light top border */
    inset 0 -1px 0 rgba(0,0,0,0.3),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.2)`;

  const panelShadow = `inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -1px 0 rgba(0,0,0,0.25)`;

  return (
    <footer
      className={`w-full ${GLASS_STYLE} border-t border-white/10 z-40 shrink-0 pointer-events-auto`}
      style={{ boxShadow: dockShadow }}
    >
      {/* CAPTURE BUTTON — sits above Savings Recovered */}
      <div className="flex justify-center mt-2 mb-1">
        <button
          type="button"
          onClick={() => { setActiveCaptureGateway(!activeCaptureGateway); setDrawerExpanded(false); }} // Primary CTA
          className="h-9 px-6 rounded-xl font-oswald uppercase text-xs tracking-widest flex items-center gap-2 active:scale-95 transition-all duration-150 border border-white/10"
          style={{
            background: activeCaptureGateway ? '#0D3A3B' : '#1F5A5B', // Dark Spruce / Muted Teal
            color: activeCaptureGateway ? '#ef4444' : '#E6F2F2', // Red for active, Vibe-Gray for inactive
            boxShadow: activeCaptureGateway
              ? 'inset 0 1px 0 rgba(255,255,255,0.08), 0 0 16px rgba(239,68,68,0.2)'
              : 'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.3)',
          }}
        >
          <span className="text-base font-black leading-none">{activeCaptureGateway ? '✕' : '+'}</span>
          <span className="font-oswald">{activeCaptureGateway ? 'Cancel' : 'Capture'}</span>
        </button>
      </div>

      {/* FINANCIAL READOUT STRIP */}
      <div
        className="mx-3 grid grid-cols-3 gap-2 bg-black/40 px-3 py-2 rounded-xl border border-white/5 font-inter"
        style={{ boxShadow: panelShadow }}
      >
        {/* Traditional Spend */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-vibe-gray/50 font-oswald uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
            Traditional Spend
          </span>
          <span className="text-sm font-montserrat font-black text-white/70 tracking-tighter mt-0.5 line-through decoration-vibe-red">
              ${traditionalBaseSpend.toLocaleString()}
          </span>
        </div>

        {/* Savings Recovered — center, most prominent */}
        <div className="flex flex-col items-center justify-center border-x border-white/5 px-1">
          <span className="font-oswald uppercase tracking-widest leading-none text-vibe-lime" style={{ fontSize: '7px' }}>
            Savings Recovered
          </span>
          <span className="text-base font-montserrat font-black text-vibe-lime tracking-tighter mt-0.5"
            style={{ textShadow: '0 0 12px rgba(204,255,0,0.6)' }}> {/* Electric Lime glow */}
            ${totalSavedAmount.toLocaleString()}
          </span>
        </div>

        {/* Optimized Spend */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-vibe-gray/50 font-oswald uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
            Optimized Spend
          </span>
          <span className="text-sm font-montserrat font-black text-emerald-400 tracking-tighter mt-0.5">
            ${totalOptimizedSpend.toLocaleString()}
          </span>
        </div>
      </div>

      {/* CORE 3-SLOT CONTROL MATRIX */}
      <div className="w-full grid grid-cols-3 items-center px-3 py-2 gap-2">

        {/* LEFT — Telemetry Drawer Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button" // Secondary action
            onClick={() => { setDrawerExpanded(!drawerExpanded); setActiveCaptureGateway(false); }} // Toggle drawer
            className={`flex-1 h-11 rounded-xl border font-oswald uppercase text-xs tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-all duration-150 min-h-[44px] ${
              drawerExpanded
                ? 'bg-vibe-teal border-vibe-lime text-vibe-lime shadow-[0_0_15px_rgba(204,255,0,0.2)]' // Active state
                : 'bg-white/5 border-white/10 text-vibe-gray hover:bg-white/10' // Inactive state
            }`}
            style={{ boxShadow: drawerExpanded ? undefined : panelShadow }}
          >
            <span className="text-sm">📊</span>
            <span className="hidden sm:inline">Telemetry</span>
          </button>
        </div>

        {/* CENTER — Base Rate Input Modifier */}
        {canEditParameters ? (
          <div className="flex flex-col items-center gap-1">
            <span className="text-[#E6F2F2]/50 font-black uppercase tracking-widest leading-none" style={{ fontSize: '7px' }}>
              Base Rate (LBS/AC)
            </span>
            <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl px-2 h-9"
              style={{ boxShadow: panelShadow }}>
              <button
                type="button"
                onClick={() => setHistoricalBaseRate(Math.max(0, historicalBaseRate - 5))}
                className="w-6 h-6 flex items-center justify-center text-vibe-gray/60 hover:text-vibe-lime font-black text-base leading-none active:scale-90 transition-all"
              >−</button>
              <input
                type="number"
                value={historicalBaseRate}
                onChange={e => setHistoricalBaseRate(Math.max(0, Number(e.target.value)))}
                className="w-10 bg-transparent text-center font-inter font-black text-sm text-vibe-gray focus:outline-none focus:text-vibe-lime transition-colors"
              />
              <button
                type="button"
                onClick={() => setHistoricalBaseRate(historicalBaseRate + 5)}
                className="w-6 h-6 flex items-center justify-center text-vibe-gray/60 hover:text-vibe-lime font-black text-base leading-none active:scale-90 transition-all"
              >+</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center opacity-40">
             <span className="text-[10px] text-white/50">🔒 CONFIG LOCKED</span>
          </div>
        )}

        {/* RIGHT — empty slot */}
        <div />

      </div>
    </footer>
  );
};
