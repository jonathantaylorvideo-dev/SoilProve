// src/components/MapStage.tsx
import React from 'react';

// GPS Mock for Android/PWA readiness - ensures status persists even if browser location API hangs
const GPS_MOCK_ENABLED = import.meta.env.DEV;

export const MapStage: React.FC<any> = ({ fieldId, setFieldId, currentRole, gpsSatelliteCount }) => {
  const isLocked = gpsSatelliteCount >= 6;
  const gpsStatus = isLocked ? `GPS: LOCKED (${gpsSatelliteCount} SAT)` : "GPS: SEARCHING...";
  
  const mapShadow = `
    0px 8px 40px rgba(0,0,0,0.45),
    inset 0 1px 0 rgba(255,255,255,0.13),
    inset 0 -1px 0 rgba(0,0,0,0.35),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.25)
  `;

  return (
    <main 
      className="w-full flex-1 relative flex flex-col justify-center items-center select-none"
      style={{ boxShadow: mapShadow }}
    >
      {/* Transparent overlay container: Let Leaflet Map (Layer 0) show through */}
      <div className="w-full h-full relative z-10">
        {/* Technical HUD Overlays */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-2 py-1 rounded border border-white/5 shadow-xl">
            <div className={`w-1.5 h-1.5 rounded-full ${GPS_MOCK_ENABLED ? 'bg-amber-400' : 'bg-[#CCFF00] animate-pulse'}`} />
            <span className="text-[10px] font-mono font-black text-white/80 uppercase tracking-widest">{gpsStatus}</span>
          </div>
          <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded border border-white/5 flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-[0.2em]">Matrix ID: {fieldId}</span>
            {(currentRole === 'Administrator' || currentRole === 'Farm Manager') && (
              <button 
                onClick={() => {
                  const newId = window.prompt("Enter New Matrix ID:", fieldId);
                  if (newId && setFieldId) setFieldId(newId);
                }}
                className="pointer-events-auto text-vibe-lime/60 hover:text-vibe-lime text-[8px] font-black font-oswald uppercase tracking-widest"
              >
                [Edit]
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
