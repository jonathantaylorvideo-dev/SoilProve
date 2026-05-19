// src/components/MapStage.tsx
import React from 'react';
import { VIBE_SHADOWS } from './VibeTheme';

export const MapStage: React.FC<any> = ({ mousePos, fieldId, currentRole, mapPins, setSelectedPin, getPinIconPath }) => (
  <main className="w-full flex-1 relative flex flex-col justify-center items-center select-none" style={{ perspective: '1000px' }}>
    <div className={`w-[85vw] h-[45vh] border border-white/10 bg-[#1F5A5B]/20 backdrop-blur-sm rounded-xl relative flex items-center justify-center ${VIBE_SHADOWS.glass} z-10`}>
      <span className="absolute top-2 left-4 text-xxs font-mono font-black text-[#1F5A5B] uppercase tracking-widest pointer-events-none">
        [Polygon Matrix ID: {fieldId || "DATA_PENDING"}]
      </span>
      {currentRole !== 'Stakeholder' && mapPins && mapPins.map((pin: any) => (
        <button key={pin.id} onClick={() => setSelectedPin(pin)} className="absolute z-20 transition-all hover:scale-125" style={{ left: pin.lng_offset, top: pin.lat_offset }}>
          <img src={getPinIconPath(pin.agronomic_issue)} className="w-6 h-6" alt="pin" />
        </button>
      ))}
    </div>
  </main>
);
