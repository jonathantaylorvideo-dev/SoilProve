import React from 'react';

interface DockProps {
  historicalBaseRate: number;
  setBaseRate: (val: number) => void;
  onCapture: () => void;
  onHome: () => void;
  onToggleTelemetry: () => void;
}

export const ControlDock: React.FC<DockProps> = ({ 
  historicalBaseRate, 
  setBaseRate, 
  onCapture, 
  onHome, 
  onToggleTelemetry 
}) => {
  return (
    <div className="w-full h-24 px-8 flex items-center justify-between bg-black/60 backdrop-blur-xl border-t border-white/10">
      {/* Left: Nav */}
      <div className="flex gap-4">
        <button onClick={onHome} className="p-3 bg-white/5 rounded-lg hover:bg-white/10">🏠</button>
        <button onClick={onToggleTelemetry} className="p-3 bg-white/5 rounded-lg hover:bg-white/10">📊</button>
      </div>

      {/* Center: Financial Engine */}
      <div className="flex items-center gap-6">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] uppercase opacity-50 font-bold">Base Rate ($)</label>
          <input 
            type="number" 
            value={historicalBaseRate} 
            onChange={(e) => setBaseRate(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded px-2 py-1 w-20 text-center font-mono"
          />
        </div>
        <div className="flex gap-6 border-l border-white/10 pl-6 font-mono">
          <div className="flex flex-col"><span className="text-[10px] opacity-50">TRADITIONAL</span><span>${historicalBaseRate * 420}</span></div>
          <div className="flex flex-col"><span className="text-[10px] opacity-50">OPTIMIZED</span><span>${historicalBaseRate * 280}</span></div>
        </div>
        <div className="bg-[#CCFF00] text-black px-4 py-2 rounded shadow-[0_0_15px_rgba(204,255,0,0.4)]">
          <div className="text-[10px] font-bold uppercase">Savings Recovered</div>
          <div className="text-xl font-black">${(historicalBaseRate * 420) - (historicalBaseRate * 280)}</div>
        </div>
      </div>

      {/* Right: Capture */}
      <button onClick={onCapture} className="w-16 h-16 rounded-full bg-[#F05A28] flex items-center justify-center text-3xl font-bold shadow-2xl hover:scale-105 active:scale-95 transition-transform">
        +
      </button>
    </div>
  );
};

export default ControlDock;