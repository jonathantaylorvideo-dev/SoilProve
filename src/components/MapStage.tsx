// src/components/MapStage.tsx
import React from 'react';

export const MapStage: React.FC<any> = ({ activeCaptureGateway }) => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
    {/* Center crosshair dot */}
    <div
      className="w-2 h-2 rounded-sm"
      style={{
        background: '#ffffff',
        boxShadow: '0 0 8px 2px rgba(255,255,255,0.6)',
        marginTop: '-40px',
      }}
    />
    {/* Subtle capture ring when active */}
    {activeCaptureGateway && (
      <div
        className="absolute rounded-full border border-[#CCFF00]/40 animate-ping"
        style={{ width: 64, height: 64, marginTop: '-40px' }}
      />
    )}
  </div>
);
