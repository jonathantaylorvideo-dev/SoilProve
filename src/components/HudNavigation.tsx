import React from 'react';

interface HudProps {
  satellitePrecision: number;
  uploadDurationSeconds: number;
  batteryPercentage: number;
  isSettingsOpen: boolean;
  toggleSettings: () => void;
}

export const HudNavigation: React.FC<HudProps> = ({ 
  satellitePrecision, 
  uploadDurationSeconds, 
  batteryPercentage, 
  isSettingsOpen, 
  toggleSettings 
}) => {
  return (
    <div className="w-full h-16 px-6 flex items-center justify-between bg-black/40 backdrop-blur-md border-b border-white/10 shadow-lg">
      {/* Left: Admin Badge */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#CCFF00] flex items-center justify-center font-mono text-xs font-bold text-[#CCFF00]">
          AD
        </div>
        <span className="text-xs uppercase tracking-widest opacity-70">Administrator</span>
      </div>

      {/* Center: Telemetry Nodes */}
      <div className="flex items-center gap-8 font-mono text-sm">
        <div className="relative flex items-center gap-2">
          <span className="text-xl">📡</span>
          {satellitePrecision < 0.75 && <span className="absolute -top-1 -left-1 text-[#C1392B] text-xl font-bold">✕</span>}
          <span className={satellitePrecision < 0.75 ? 'text-[#C1392B]' : 'text-[#CCFF00]'}>
            {satellitePrecision < 0.75 ? 'DEGRADED' : 'SATELLITE'}
          </span>
        </div>
        <div className="relative flex items-center gap-2">
          <span className="text-xl">📶</span>
          {uploadDurationSeconds > 30 && <span className="absolute -top-1 -left-1 text-[#C1392B] text-xl font-bold">✕</span>}
          <span className={uploadDurationSeconds > 30 ? 'text-[#C1392B]' : 'text-[#CCFF00]'}>CELLULAR</span>
        </div>
        <div className="flex items-center gap-2 border border-white/20 px-2 py-0.5 rounded">
          <span className="w-3 h-5 bg-[#CCFF00]/40 rounded-sm"></span>
          <span>{batteryPercentage}%</span>
        </div>
      </div>

      {/* Right: Settings */}
      <button onClick={toggleSettings} className={`px-4 py-2 rounded text-xs font-bold transition-colors ${isSettingsOpen ? 'bg-[#CCFF00] text-black' : 'bg-white/10 text-white'}`}>
        SETTINGS ENGINE
      </button>
    </div>
  );
};

export default HudNavigation;