// src/components/MapStage.tsx
import React from 'react';

export const MapStage: React.FC<any> = ({ parallel, fieldId, currentRole, mapPins, setSelectedPin, getPinIconPath }) => {
  const { nx = 0, ny = 0 } = parallel ?? {};

  // Map box: mid-depth layer — tilts gently and drifts with mouse
  const mapTransform = `
    rotateX(${ny * -3}deg)
    rotateY(${nx * 3}deg)
    translateX(${nx * 10}px)
    translateY(${ny * 6}px)
  `;

  // Dynamic drop shadow shifts opposite the mouse (light source = mouse)
  const shadowX = nx * -18;
  const shadowY = ny * -18;
  const mapShadow = `
    ${shadowX}px ${shadowY}px 40px rgba(0,0,0,0.55),
    inset 0 1px 0 rgba(255,255,255,0.13),
    inset 0 -1px 0 rgba(0,0,0,0.35),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.25)
  `;

  // Pins: foreground layer — moves more than the map box beneath them
  const pinShiftX = nx * 20;
  const pinShiftY = ny * 14;

  return (
    <main
      className="w-full flex-1 relative flex flex-col justify-center items-center select-none"
      style={{ perspective: '900px' }}
    >
      <div
        className="w-[85vw] h-[45vh] border border-white/10 bg-[#1F5A5B]/20 backdrop-blur-sm rounded-xl relative flex items-center justify-center z-10"
        style={{
          transform: mapTransform,
          boxShadow: mapShadow,
          transition: 'transform 0.08s ease-out, box-shadow 0.08s ease-out',
          willChange: 'transform',
        }}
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
              transform: `translateX(${pinShiftX}px) translateY(${pinShiftY}px)`,
              transition: 'transform 0.05s ease-out',
              filter: `drop-shadow(${shadowX * 0.4}px ${shadowY * 0.4}px 6px rgba(0,0,0,0.6))`,
            }}
          >
            <img src={getPinIconPath(pin.agronomic_issue)} className="w-6 h-6" alt="pin" />
          </button>
        ))}
      </div>
    </main>
  );
};
