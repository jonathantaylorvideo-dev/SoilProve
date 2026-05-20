import React from 'react';

const FloatingCommandDock: React.FC = () => {
  return (
    <div className="bg-[#1F5A5B]/85 backdrop-blur-md rounded-2xl shadow-2xl border border-white/10 px-6 py-4 flex flex-col items-center justify-center min-w-[320px] w-full max-w-sm">

      {/* Primary Action Button (Tractor-Cab Compliant 48px Target) */}
      <button
        type="button"
        className="w-full bg-[#F05A28] hover:bg-[#D94F22] active:bg-[#C1392B] text-white rounded-xl min-h-[48px] font-bold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-150 cursor-pointer"
        onClick={() => console.log('Telemetry recording initiated...')}
      >
        <span className="text-xl">🎙️</span>
        Record Field Telemetry
      </button>

      {/* System Status Subtext */}
      <div className="mt-3 flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-[#CCFF00] animate-pulse"></div>
        <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">
          A.I. Voice-to-GIS Engine Active
        </span>
      </div>

    </div>
  );
};

export default FloatingCommandDock;