// src/components/NitrogenOptimizationEngine.tsx
import React, { useState, useCallback, useRef } from 'react';
import { HudNavigation } from './HudNavigation';
import { MapStage } from './MapStage';
import { ControlDock } from './ControlDock';

export const NitrogenOptimizationEngine: React.FC = () => {
  const [parallel, setParallax] = useState({ nx: 0, ny: 0 });
  const rafRef = useRef<number | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ nx, ny });
    });
  }, []);

  const [currentRole, setCurrentRole] = useState<'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder'>('Farm Manager');
  const [isOnline, setIsOnline] = useState(true);
  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [activeCaptureGateway, setActiveCaptureGateway] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);
  const [fieldId] = useState('FIELD-CORN-BELT-04');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [cachedLogsCount] = useState(2);

  // New spec state
  const [satellitePrecision] = useState(0.92);
  const [uploadDurationSeconds] = useState(14);
  const [batteryPercentage] = useState(88);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [historicalBaseRate, setHistoricalBaseRate] = useState(95);

  const mapPins = [
    { id: 'PIN-01', lat_offset: '35%', lng_offset: '42%', agronomic_issue: 'Nutrient Deficiency' },
    { id: 'PIN-02', lat_offset: '58%', lng_offset: '65%', agronomic_issue: 'Weed Escape' },
    { id: 'PIN-03', lat_offset: '22%', lng_offset: '78%', agronomic_issue: 'General Info' },
  ];

  const getAvatarPath = (role: string) => {
    const map: Record<string, string> = {
      'Administrator': 'admin',
      'Farm Manager': 'manager',
      'Farm Hand': 'hand',
      'Stakeholder': 'stakeholder',
    };
    return `/avatars/${map[role] ?? 'manager'}.png`;
  };

  const getPinIconPath = (issue: string) => {
    switch (issue) {
      case 'Nutrient Deficiency': return '/icons/pin-critical-nitrogen.png';
      case 'Weed Escape': return '/icons/pin-alert-weed.png';
      default: return '/icons/pin-info-general.png';
    }
  };

  const handleGlobalHomeDismissal = () => {
    setActiveCaptureGateway(false);
    setDrawerExpanded(false);
    setSelectedPin(null);
  };

  const sharedProps = {
    parallel,
    currentRole, isOnline, drawerExpanded, activeCaptureGateway, selectedPin,
    setDrawerExpanded, setActiveCaptureGateway, setSelectedPin, setIsOnline,
    setShowRoleModal, cachedLogsCount,
    satellitePrecision, uploadDurationSeconds,
    batteryPercentage,
    isSettingsOpen, setIsSettingsOpen,
    historicalBaseRate, setHistoricalBaseRate,
    getAvatarPath, getPinIconPath, mapPins, fieldId,
    handleGlobalHomeDismissal,
  };

  // Background moves the most — deepest parallax layer
  const bgX = parallel.nx * 30;
  const bgY = parallel.ny * 20;

  return (
    <div
      className="w-full h-screen bg-[#0D3A3B] text-[#E6F2F2] overflow-hidden relative flex flex-col"
      onMouseMove={handleMouseMove}
      style={{ perspective: '1200px' }}
    >
      {/* BACKGROUND — deepest layer, moves the most */}
      <div
        className="absolute bg-[url('/vibe-hud-bg.png')] bg-cover bg-center pointer-events-none"
        style={{
          inset: '-40px',
          transform: `translateX(${bgX}px) translateY(${bgY}px)`,
          transition: 'transform 0.12s ease-out',
          willChange: 'transform',
          zIndex: 0,
        }}
      />

      <HudNavigation {...sharedProps} />
      <MapStage {...sharedProps} />
      <ControlDock {...sharedProps} />

      {/* PERSISTENT HOME BUTTON — always reachable above drawers */}
      <button
        onClick={handleGlobalHomeDismissal}
        title="Return home"
        className="fixed bottom-8 right-4 z-[9999] w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
        style={{
          background: 'rgba(13,58,59,0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.3)',
        }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#E6F2F2]">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
      </button>

      {/* DRAWER UI */}
      <div className={`absolute bottom-0 left-0 w-full bg-[#0D3A3B]/95 backdrop-blur-xl border-t border-white/10 transition-all duration-500 z-50 ${drawerExpanded ? 'h-64' : 'h-0'} overflow-hidden`}>
        <div className="p-6">
          <h2 className="text-[#CCFF00] font-black uppercase text-xs tracking-widest mb-2">Telemetry Data</h2>
          <div className="text-white/60 font-mono text-xs">
            {activeCaptureGateway ? 'Capture Active...' : 'System Idle — Awaiting Field Input'}
          </div>
        </div>
      </div>

    </div>
  );
};
