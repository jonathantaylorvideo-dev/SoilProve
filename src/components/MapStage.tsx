// src/components/MapStage.tsx
import React from 'react';

// GPS Mock for Android/PWA readiness - ensures status persists even if browser location API hangs
const GPS_MOCK_ENABLED = import.meta.env.DEV;

export const MapStage: React.FC<any> = ({ fieldId, currentRole, mapPins, setSelectedPin, getPinIconPath }) => {
  const gpsStatus = GPS_MOCK_ENABLED ? "GPS: Mock Mode" : "GPS: Connected";
  
  const mapShadow = `
    0px 8px 40px rgba(0,0,0,0.45),
    inset 0 1px 0 rgba(255,255,255,0.13),
    inset 0 -1px 0 rgba(0,0,0,0.35),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.25)
  `;

  return (
    <main className="w-full flex-1 relative flex flex-col justify-center items-center select-none">
      <div
        className="w-[85vw] h-[45vh] border border-white/10 bg-[#1F5A5B]/20 backdrop-blur-sm rounded-xl relative flex items-center justify-center z-10"
        style={{ boxShadow: mapShadow }}
      >
        <span className="absolute top-2 left-4 text-xxs font-mono font-black text-[#1F5A5B] uppercase tracking-widest pointer-events-none">
          [Polygon Matrix ID: {fieldId || 'DATA_PENDING'}]
        </span>

        {currentRole !== 'Stakeholder' && mapPins && mapPins.map((pin: any) => (
          <button
            key={pin.id}
            onClick={() => setSelectedPin(pin)}
            className="absolute z-20 transition-all hover:scale-125"
            style={{
              left: pin.lng_offset,
              top: pin.lat_offset,
              filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.6))',
            }}
          >
            <img src={getPinIconPath(pin.agronomic_issue)} className="w-6 h-6" alt="pin" />
          </button>
        ))}
      </div>
    </main>
  );
};
