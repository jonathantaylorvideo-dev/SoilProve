// src/components/ControlDock.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

interface ControlDockProps {
  drawerExpanded: boolean;
  setDrawerExpanded: (expanded: boolean) => void;
  activeCaptureGateway: boolean;
  setActiveCaptureGateway: (active: boolean) => void;
  handleGlobalHomeDismissal: () => void;
  // Ingested data metrics
  calculatedMrtnRate: number;
  realizedSavingsPerAcre: number;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  drawerExpanded,
  setDrawerExpanded,
  activeCaptureGateway,
  setActiveCaptureGateway,
  handleGlobalHomeDismissal,
  calculatedMrtnRate,
  realizedSavingsPerAcre
}) => {
  return (
    <footer className={`w-full ${GLASS_STYLE} border-t border-white/10 px-0 py-2 pb-safe z-40 shrink-0 relative shadow-[0_8px_32px_0_rgba(13,58,59,0.37)]`}>
      
      {/* COMPACT FLOATING HEADS UP PREVIEW STRIP */}
      {!drawerExpanded && !activeCaptureGateway && (
        <div className="mx-3 grid grid-cols-2 gap-2 mb-2 bg-black/40 p-2 rounded-xl border border-white/5 font-mono">
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Target Application Rate</span>
            <span className="text-base font-black text-white tracking-tighter mt-0.5">
              {calculatedMrtnRate} <span className="text-xxs text-[#CCFF00] font-sans font-black">Lbs/Ac</span>
            </span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 border-l border-white/5">
            <span className="text-[#E6F2F2]/50 text-xxs font-black uppercase tracking-widest leading-none">Realized Savings</span>
            <span className="text-base font-black text-[#CCFF00] tracking-tighter mt-0.5">
              ${realizedSavingsPerAcre} <span className="text-xxs text-[#E6F2F2] font-sans font-black">/ Ac</span>
            </span>
          </div>
        </div>
      )}

      {/* CORE 3-SLOT HORIZONTAL CONTROL MATRIX */}
      <div className="w-full grid grid-cols-3 items-center px-4 h-16">
        
        {/* LEFT COLUMN slot: Lower Left Parameter Drawer Toggle */}
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => { setDrawerExpanded(!drawerExpanded); setActiveCaptureGateway(false); }}
            className={`px-4 py-2.5 rounded-xl border font-black text-xs uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all duration-150 min-h-[44px] ${
              drawerExpanded 
                ? 'bg-[#1F5A5B] border-[#CCFF00] text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.2)]' 
                : 'bg-white/5 border-white/10 text-[#E6F2F2] hover:bg-white/10'
            }`}
          >
            <span>📊</span>
            <span className="hidden sm:inline font-black tracking-widest">Parameters</span>
          </button>
        </div>

        {/* CENTER COLUMN slot: Perfectly anchored high-contrast Capture Gateway Trigger */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => { setActiveCaptureGateway(!activeCaptureGateway); setDrawerExpanded(false); }}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl border-2 transform -translate-y-4 active:scale-90 transition-all duration-150 z-50 ${
              activeCaptureGateway 
                ? 'bg-red-600 border-red-400 text-white shadow-lg' 
                : 'bg-gradient-to-tr from-emerald-500 to-teal-400 border-emerald-200 text-slate-950 ring-4 ring-emerald-500/20 shadow-[0_8px_32px_0_rgba(13,58,59,0.37)] hover:scale-105'
            }`}
          >
            {activeCaptureGateway ? '✕' : '+'}
          </button>
        </div>
        
        {/* RIGHT COLUMN slot: Home View Reset Node */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleGlobalHomeDismissal}
            className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center active:scale-95 hover:bg-white/10 transition-all text-slate-300 min-h-[44px] min-w-[44px]"
          >
            <span className="text-base font-mono">🏠</span>
          </button>
        </div>

      </div>
    </footer>
  );
};
4. src/components/DataDrawer.tsx
This positioning component slots explicitly into the lower left zone, maintaining consistent glassmorphic cardinality when expanded.

TypeScript
// src/components/DataDrawer.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

interface DataDrawerProps {
  isOpen: boolean;
  fieldId: string;
  setFieldId: (id: string) => void;
  rotationProfile: 'corn_after_soybeans' | 'corn_on_corn';
  setRotationProfile: (profile: 'corn_after_soybeans' | 'corn_on_corn') => void;
  acres: number;
  setAcres: (acres: number) => void;
  fertilizerCostPerTon: number;
  setFertilizerCostPerTon: (cost: number) => void;
  targetGrainPrice: number;
  setTargetGrainPrice: (price: number) => void;
  historicalBaseRate: number;
  setHistoricalBaseRate: (rate: number) => void;
  soilTypeProfile: string;
  traditionalSpend: number;
  optimizedSpend: number;
  totalSavings: number;
}

export const DataDrawer: React.FC<DataDrawerProps> = ({
  isOpen,
  fieldId,
  setFieldId,
  rotationProfile,
  setRotationProfile,
  acres,
  setAcres,
  fertilizerCostPerTon,
  setFertilizerCostPerTon,
  targetGrainPrice,
  setTargetGrainPrice,
  historicalBaseRate,
  setHistoricalBaseRate,
  soilTypeProfile,
  traditionalSpend,
  optimizedSpend,
  totalSavings
}) => {
  if (!isOpen) return null;

  return (
    <div className={`absolute bottom-20 left-4 max-w-md w-[calc(100%-2rem)] bg-[#1F5A5B]/90 backdrop-blur-md border border-white/10 p-4 space-y-4 shadow-[0_8px_32px_0_rgba(13,58,59,0.37)] z-40 rounded-xl animate-slide-up`}>
      
      {/* DRAWER SECTION HEADER */}
      <div className="flex justify-between items-center pb-2 border-b border-white/10">
        <h3 className="text-xs font-black uppercase tracking-tighter text-[#CCFF00]">MRTN Optimization Configurations</h3>
        <span className="text-xxs font-mono font-black text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded-xl border border-indigo-900/30 uppercase">
          {soilTypeProfile}
        </span>
      </div>

      {/* PARAMETER CONFIGURATION GRID */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Plot ID</label>
          <input 
            type="text" 
            value={fieldId} 
            onChange={(e) => setFieldId(e.target.value)}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-mono font-black text-white focus:border-[#CCFF00] transition-colors focus:outline-none"
          />
        </div>

        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Rotation Profile</label>
          <select
            value={rotationProfile}
            onChange={(e) => setRotationProfile(e.target.value as any)}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-black text-white focus:border-[#CCFF00] transition-colors focus:outline-none cursor-pointer"
          >
            <option value="corn_after_soybeans">Corn after Soy</option>
            <option value="corn_on_corn">Corn on Corn</option>
          </select>
        </div>

        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Acreage Block</label>
          <input 
            type="number" 
            value={acres} 
            onChange={(e) => setAcres(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-mono font-black text-white focus:border-[#CCFF00] focus:outline-none"
          />
        </div>

        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Fertilizer ($/Ton)</label>
          <input 
            type="number" 
            step="0.01"
            value={fertilizerCostPerTon} 
            onChange={(e) => setFertilizerCostPerTon(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-mono font-black text-white focus:border-[#CCFF00] focus:outline-none"
          />
        </div>

        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Grain Price ($/Bu)</label>
          <input 
            type="number" 
            step="0.01"
            value={targetGrainPrice} 
            onChange={(e) => setTargetGrainPrice(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-mono font-black text-white focus:border-[#CCFF00] focus:outline-none"
          />
        </div>

        <div className="bg-black/40 p-2 rounded-xl border border-white/5">
          <label className="block text-[#E6F2F2]/60 text-xxs font-black uppercase tracking-wider mb-1">Baseline N (Lbs/Ac)</label>
          <input 
            type="number" 
            value={historicalBaseRate} 
            onChange={(e) => setHistoricalBaseRate(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[#0D3A3B]/60 border border-white/10 rounded-xl p-2 text-xs font-mono font-black text-white focus:border-[#CCFF00] focus:outline-none"
          />
        </div>
      </div>

      {/* CONSOLIDATED FINANCIAL VALUATION ANALYSIS SUB-CARD */}
      <div className="bg-black/50 backdrop-blur-sm p-3 rounded-xl border border-white/10 space-y-2 font-mono text-xs uppercase">
        <div className="flex justify-between tracking-tighter">
          <span className="text-[#E6F2F2]/60 font-black">Traditional Baseline Spend:</span>
          <span className="text-red-400 font-black">${traditionalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between tracking-tighter">
          <span className="text-[#E6F2F2]/60 font-black">Optimized Input Asset Spend:</span>
          <span className="text-indigo-400 font-black">${optimizedSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between text-sm pt-2 border-t border-white/10 text-[#CCFF00] font-black tracking-tighter">
          <span className="tracking-wide">Field Financial Recovery:</span>
          <span>${totalSavings.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

    </div>
  );
};