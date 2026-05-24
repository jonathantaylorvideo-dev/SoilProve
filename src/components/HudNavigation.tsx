// src/components/HudNavigation.tsx
import React from 'react';
import { GLASS_STYLE } from './VibeTheme';

interface HudNavigationProps {
  parallel: { nx: number; ny: number };
  currentRole: 'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder';
  isOnline: boolean;
  connectionType: string;
  downlink: number;
  cachedLogsCount: number;
  setShowRoleModal: (show: boolean) => void;
  setIsOnline: (online: boolean) => void;
  getAvatarPath: (role: string) => string;
  satellitePrecision: number;
  gpsSatelliteCount: number;
  uploadDurationSeconds: number;
  batteryPercentage: number;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

export const HudNavigation: React.FC<HudNavigationProps> = ({
  parallel,
  currentRole,
  isOnline,
  connectionType,
  downlink,
  cachedLogsCount,
  setShowRoleModal,
  setIsOnline,
  getAvatarPath,
  satellitePrecision,
  gpsSatelliteCount,
  uploadDurationSeconds,
  batteryPercentage,
  isSettingsOpen,
  setIsSettingsOpen,
}) => {
  const { nx = 0, ny = 0 } = parallel ?? {};
  // Optimum is 12 satellites. Signal is degraded if satellites drop below 6.
  const isSatelliteDegraded = satellitePrecision < 0.75 || gpsSatelliteCount < 6;
  const isOptimumLock = gpsSatelliteCount >= 12;

  const isCellStalled = uploadDurationSeconds > 30;

  const canAccessSettings = currentRole === 'Administrator' || currentRole === 'Farm Manager';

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

  // Map network type to display string
  const connectionLabel = connectionType === 'wifi' ? 'WIFI' : '4G';
  
  // Signal strength proxy (0-4 bars) based on downlink speed
  const signalBars = downlink > 15 ? 'IIII' : downlink > 5 ? 'III.' : downlink > 1 ? 'II..' : downlink > 0 ? 'I...' : '....';

  return ( // Top-level navigation bar
    <nav
      className={`w-full h-14 ${GLASS_STYLE} relative flex flex-row items-center justify-between px-2 z-40 shrink-0 flex-nowrap pointer-events-auto`}
      style={{
        transform: navTransform,
        boxShadow: navShadow,
        transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
        willChange: 'transform',
      }}
    >
      {/* LEFT — Telemetry Indicators */}
      <div className="flex items-center gap-2 flex-nowrap shrink-0">

        {/* Satellite Telemetry Node */}
        <div className="relative w-9 h-9 bg-vibe-dark/30 border border-white/5 rounded-xl flex items-center justify-center shrink-0">
          <span className="text-sm leading-none">📡</span>
          {isSatelliteDegraded && (
            <div className="absolute inset-0 rounded-xl flex items-center justify-center z-10 animate-pulse"
              style={{ background: 'rgba(193,57,43,0.85)' }}>
              <span className="font-mono font-black text-white text-xs">✕</span>
            </div>
          )}
          <span
            className={`absolute -bottom-1 left-1/2 -translate-x-1/2 text-xxs font-black font-mono leading-none px-1 rounded ${
              isSatelliteDegraded ? 'text-vibe-red bg-vibe-red/10' : (isOptimumLock ? 'text-vibe-lime bg-vibe-lime/10' : 'text-emerald-400')
            }`} // Visual cues for signal quality
            style={{ fontSize: '8px' }}
          >
            {isSatelliteDegraded ? 'LOST LOCK' : `${gpsSatelliteCount} SAT ${isOptimumLock ? '⚓' : '✔'}`}
          </span>
        </div>

        {/* Cellular Telemetry Node */}
        <div className="relative w-9 h-9 bg-vibe-dark/30 border border-white/5 rounded-xl flex items-center justify-center shrink-0">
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
            }`} // Red for stalled, green for active
            style={{ fontSize: '8px' }}
          >
            {isCellStalled ? 'STALLED' : 'CELL'}
          </span>
        </div>

        {/* Connectivity Toggle */}
        <button
          type="button"
          onClick={() => setIsOnline(!isOnline)}
          className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-vibe-dark/40 border border-white/5 active:scale-95 transition-all"
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-xxs font-mono font-black uppercase text-[#E6F2F2] flex items-center gap-1.5">
            {isOnline ? (
              <>
                <span className="opacity-40">{signalBars}</span>
                <span>ONLINE_{connectionLabel}</span>
              </>
            ) : (
              `CACHED::${cachedLogsCount}`
            )}
          </span>
        </button>
      </div>

      {/* CENTER — Avatar Centerpiece — click to switch role */}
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

        {/* Battery — compact pill */}
        <div
          className="flex items-center gap-1.5 bg-black/30 border border-white/10 rounded-xl px-2 py-1.5"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}
        >
          <span className="text-sm leading-none">🔋</span>
          <span className="font-mono font-black text-xs leading-none" style={{ color: batteryColor }}>{batteryFill}%</span>
        </div>

        {/* Settings Engine Button */}
        {canAccessSettings && (
          <button
            type="button"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`w-10 h-10 flex items-center justify-center rounded-xl border font-mono font-black text-xs active:scale-95 transition-all duration-150 ${
              isSettingsOpen // Active state
                ? 'bg-vibe-lime border-vibe-lime text-vibe-dark shadow-[0_0_16px_rgba(204,255,0,0.4)]'
                : 'bg-white/5 border-white/10 text-vibe-gray hover:bg-white/10' // Inactive state
            }`}
          >
            ⚙️
          </button>
        )}
      </div>
    </nav>
  );
};
