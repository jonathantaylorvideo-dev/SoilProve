// src/components/HudNavigation.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

interface HudNavigationProps {
  currentRole: 'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder';
  isOnline: boolean;
  cachedLogsCount: number;
  setShowRoleModal: (show: boolean) => void;
  setIsOnline: (online: boolean) => void;
  getAvatarPath: (role: string) => string;
  // Network Telemetry constraints matching specific platform criteria
  signalPrecision: number;       // e.g., meters of accuracy
  targetPrecision: number;       // boundary floor threshold
  uploadDurationSeconds: number; // current network latency trace
}

export const HudNavigation: React.FC<HudNavigationProps> = ({
  currentRole,
  isOnline,
  cachedLogsCount,
  setShowRoleModal,
  setIsOnline,
  getAvatarPath,
  signalPrecision,
  targetPrecision,
  uploadDurationSeconds
}) => {
  
  const isSatelliteDegraded = signalPrecision > targetPrecision;
  const isCellReceptionStalled = uploadDurationSeconds > 30;

  return (
    <nav className={`w-full h-14 ${GLASS_STYLE} relative flex flex-row items-center justify-between px-2 z-40 flex-nowrap shrink-0 ${VIBE_SHADOWS.glass} hover:border-white/20 transition-all duration-300`}>
      
      {/* LEFT MODULE: Persona Selection Configuration */}
      <div className="flex items-center gap-2 flex-nowrap shrink-0">
        <button
          type="button"
          onClick={() => setShowRoleModal(true)}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 active:scale-95 transition-all cursor-pointer"
        >
          <span className="text-sm font-mono">⚙️</span>
        </button>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xxs font-black text-[#CCFF00] uppercase tracking-widest leading-none">Persona</span>
          <span className="text-xs font-black text-[#E6F2F2] font-mono tracking-tighter uppercase">{currentRole}</span>
        </div>
      </div>

      {/* CENTER-LEFT MODULE: Hardware / Environmental Reception Arrays */}
      <div className="flex items-center gap-3 shrink-0 flex-nowrap">
        {/* Satellite Signal Indicator Layer */}
        <div className="relative w-9 h-9 bg-black/30 border border-white/5 rounded-xl flex items-center justify-center">
          <span className="text-sm font-mono text-[#E6F2F2]">🛰️</span>
          {isSatelliteDegraded && (
            <div className="absolute inset-0 bg-red-600/80 rounded-xl flex items-center justify-center font-mono font-black text-xs text-white z-10 animate-pulse">
              ✕
            </div>
          )}
        </div>

        {/* Cell Reception Status Indicator Layer */}
        <div className="relative w-9 h-9 bg-black/30 border border-white/5 rounded-xl flex items-center justify-center">
          <span className="text-sm font-mono text-[#E6F2F2]">📶</span>
          {isCellReceptionStalled && (
            <div className="absolute inset-0 bg-red-600/80 rounded-xl flex items-center justify-center font-mono font-black text-xs text-white z-10 animate-pulse">
              ✕
            </div>
          )}
        </div>

        {/* Connectivity Toggle Trigger */}
        <button
          type="button"
          onClick={() => setIsOnline(!isOnline)}
          className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/5 active:scale-95 transition-all"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-xxs font-mono font-black uppercase text-[#E6F2F2]">
            {isOnline ? 'ONLINE_4G' : `CACHED::${cachedLogsCount}`}
          </span>
        </button>
      </div>

      {/* CORE IDENTITY CENTERPIECE NODE — absolutely centered */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
        <img 
          src={getAvatarPath(currentRole)}
          alt="Admin Profile Context avatar"
          onClick={() => setShowRoleModal(true)}
          className="w-20 h-20 rounded-full border-2 border-[#CCFF00] object-cover cursor-pointer shadow-[0_8px_32px_0_rgba(13,58,59,0.37)] hover:scale-105 transition-transform"
        />
      </div>

      {/* RIGHT UTILITY MODULES: In-Cab Asset Logs */}
      <div className="flex items-center gap-2 shrink-0 flex-nowrap font-mono">
        {/* Battery Capacity Readout */}
        <div className="flex items-center gap-1 text-xxs font-black bg-black/30 px-2.5 py-2 rounded-xl border border-white/5 text-[#E6F2F2]">
          <span className="scale-90">🔋</span>
          <span>94%</span>
        </div>

        {/* Notification Pipeline Counter */}
        <div className="relative">
          <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 active:scale-95 transition-all">
            <span className="text-sm">🔔</span>
          </button>
          <span className="absolute -top-1 -right-1 bg-red-500 text-slate-950 text-xxs font-black px-1.5 py-0.5 rounded-full leading-none scale-90 border border-[#1F5A5B]">
            {cachedLogsCount + 3}
          </span>
        </div>
      </div>

    </nav>
  );
};