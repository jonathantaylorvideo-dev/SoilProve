// src/components/HudNavigation.tsx
import React from 'react';
import { GLASS_STYLE } from './VibeTheme';

interface HudNavigationProps {
  parallel: { nx: number; ny: number };
  currentRole: 'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder';
  isOnline: boolean;
  cachedLogsCount: number;
  setShowRoleModal: (show: boolean) => void;
  setIsOnline: (online: boolean) => void;
  getAvatarPath: (role: string) => string;
  satellitePrecision: number;
  uploadDurationSeconds: number;
  batteryPercentage: number;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

export const HudNavigation: React.FC<HudNavigationProps> = ({
  parallel,
  currentRole,
  isOnline,
  cachedLogsCount,
  setShowRoleModal,
  setIsOnline,
  getAvatarPath,
  satellitePrecision,
  uploadDurationSeconds,
  batteryPercentage,
  isSettingsOpen,
  setIsSettingsOpen,
}) => {
  const { nx = 0, ny = 0 } = parallel ?? {};
  const isSatelliteDegraded = satellitePrecision < 0.75;
  const isCellStalled = uploadDurationSeconds > 30;

  const navTransform = `rotateX(${ny * -1}deg) rotateY(${nx * 0.8}deg) translateY(${ny * 3}px)`;
  const shadowX = nx * -14;
  const shadowY = ny * -14;
  const navShadow = `${shadowX}px ${shadowY}px 32px rgba(0,0,0,0.45),
    inset 0 1px 0 rgba(255,255,255,0.12),
    inset 0 -1px 0 rgba(0,0,0,0.3),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.2)`;

  const batteryFill = Math.min(100, Math.max(0, batteryPercentage));
  const batteryColor =
    batteryFill > 40 ? '#34d399' : batteryFill > 20 ? '#fbbf24' : '#ef4444';

  return (
    <nav
      className={`w-full h-14 ${GLASS_STYLE} relative flex flex-row items-center justify-between px-2 z-40 shrink-0 flex-nowrap`}
      style={{
        transform: navTransform,
        boxShadow: navShadow,
        transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
        willChange: 'transform',
      }}
    >
      {/* LEFT — Admin Profile Badge + Telemetry Indicators */}
      <div className="flex items-center gap-2 flex-nowrap shrink-0">

        {/* AD Profile Badge */}
        <button
          type="button"
          onClick={() => setShowRoleModal(true)}
          className="flex items-center gap-2 active:scale-95 transition-all"
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-mono font-black text-sm text-[#CCFF00]"
            style={{ border: '2px solid #CCFF00', background: 'rgba(0,0,0,0.35)' }}
          >
            {currentRole === 'Administrator' ? 'AD'
              : currentRole === 'Farm Manager' ? 'FM'
              : currentRole === 'Farm Hand' ? 'FH'
              : 'SK'}
          </div>
          <div className="hidden sm:flex flex-col text-left leading-none">
            <span className="text-xxs font-black text-[#CCFF00] uppercase tracking-widest">Persona</span>
            <span className="text-xs font-black text-[#E6F2F2] font-mono tracking-tight uppercase">{currentRole}</span>
          </div>
        </button>

        {/* Satellite Telemetry Node */}
        <div className="relative w-9 h-9 bg-black/30 border border-white/5 rounded-xl flex items-center justify-center shrink-0">
          <span className="text-sm leading-none">📡</span>
          {isSatelliteDegraded && (
            <div className="absolute inset-0 rounded-xl flex items-center justify-center z-10 animate-pulse"
              style={{ background: 'rgba(193,57,43,0.85)' }}>
              <span className="font-mono font-black text-white text-xs">✕</span>
            </div>
          )}
          <span
            className={`absolute -bottom-1 left-1/2 -translate-x-1/2 text-xxs font-black font-mono leading-none px-1 rounded ${
              isSatelliteDegraded ? 'text-red-400' : 'text-emerald-400'
            }`}
            style={{ fontSize: '8px' }}
          >
            {isSatelliteDegraded ? 'DEGRADED' : 'SAT'}
          </span>
        </div>

        {/* Cellular Telemetry Node */}
        <div className="relative w-9 h-9 bg-black/30 border border-white/5 rounded-xl flex items-center justify-center shrink-0">
          <span className="text-sm leading-none">📶</span>
          {isCellStalled && (
            <div className="absolute inset-0 rounded-xl flex items-center justify-center z-10 animate-pulse"
              style={{ background: 'rgba(193,57,43,0.85)' }}>
              <span className="font-mono font-black text-white text-xs">✕</span>
            </div>
          )}
          <span
            className={`absolute -bottom-1 left-1/2 -translate-x-1/2 font-black font-mono leading-none px-1 rounded ${
              isCellStalled ? 'text-red-400' : 'text-emerald-400'
            }`}
            style={{ fontSize: '8px' }}
          >
            {isCellStalled ? 'STALLED' : 'CELL'}
          </span>
        </div>

        {/* Connectivity Toggle */}
        <button
          type="button"
          onClick={() => setIsOnline(!isOnline)}
          className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/5 active:scale-95 transition-all"
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-xxs font-mono font-black uppercase text-[#E6F2F2]">
            {isOnline ? 'ONLINE_4G' : `CACHED::${cachedLogsCount}`}
          </span>
        </button>
      </div>

      {/* CENTER — Avatar Centerpiece (absolutely positioned) */}
      <div className="absolute left-1/2 top-2 -translate-x-1/2 pointer-events-auto z-50">
        <img
          src={getAvatarPath(currentRole)}
          alt="Profile avatar"
          onClick={() => setShowRoleModal(true)}
          className="w-20 h-20 rounded-full border-2 border-[#CCFF00] object-cover cursor-pointer shadow-[0_8px_32px_0_rgba(13,58,59,0.37)] hover:scale-105 transition-transform"
        />
      </div>

      {/* RIGHT — Battery + Settings Engine */}
      <div className="flex items-center gap-2 shrink-0 flex-nowrap">

        {/* Horizontal Battery Container */}
        <div
          className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl px-2.5 py-1.5"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}
        >
          <div className="relative w-14 h-3 rounded-sm border border-white/20 overflow-hidden bg-black/40">
            <div
              className="absolute inset-y-0 left-0 rounded-sm transition-all duration-500"
              style={{ width: `${batteryFill}%`, background: batteryColor }}
            />
          </div>
          <span className="font-mono font-black text-xxs text-[#E6F2F2] leading-none">{batteryFill}%</span>
          {/* Battery terminal nub */}
          <div className="w-1 h-2 rounded-r bg-white/20 -ml-1" />
        </div>

        {/* Settings Engine Button */}
        <button
          type="button"
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className={`w-10 h-10 flex items-center justify-center rounded-xl border font-mono font-black text-xs active:scale-95 transition-all duration-150 ${
            isSettingsOpen
              ? 'bg-[#CCFF00] border-[#CCFF00] text-[#0D3A3B] shadow-[0_0_16px_rgba(204,255,0,0.4)]'
              : 'bg-white/5 border-white/10 text-[#E6F2F2] hover:bg-white/10'
          }`}
        >
          ⚙️
        </button>
      </div>
    </nav>
  );
};
