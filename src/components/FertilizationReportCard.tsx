import React from 'react';
import { FieldReport } from '../services/schemaValidator';

interface CardProps {
  reportData: FieldReport;
  onClose?: () => void;
}

const FertilizationReportCard: React.FC<CardProps> = ({ reportData, onClose }) => {
  return (
    // Container: Slide-up animation, pinned to bottom on small screens, rounded-xl (12px)
    <div className="absolute inset-x-0 bottom-0 z-50 bg-vibe-dark/95 backdrop-blur-md rounded-t-xl shadow-2xl border-t border-white/10 p-4 flex flex-col gap-4 font-inter text-white animate-slide-up md:absolute md:top-24 md:right-6 md:w-full md:max-w-md md:rounded-xl">

      {/* Grab Handle for Swipe-to-Dismiss */}
      <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-2 md:hidden" onClick={onClose}></div>

      {/* Header */}
      <div className="pb-1">
        <h2 className="text-base font-oswald uppercase tracking-tight flex items-center gap-2">
          <span className="text-vibe-lime">🚜</span>
          Scaled Fertilization Report
        </h2>
      </div>

      {/* Section A & C Condensed for SE Height */}
      <div className="flex gap-2">
        <div className="bg-vibe-teal/60 p-3 rounded-lg flex-1">
          <p className="text-[10px] text-white/50 font-oswald uppercase">Target</p>
          <p className="text-sm font-montserrat font-black text-vibe-lime">{reportData.nitrogenlbs}lbs N-Input</p>
        </div>
        <div className="bg-vibe-lime/10 p-3 rounded-lg flex-1 border border-vibe-lime/20">
          <p className="text-[10px] text-vibe-lime/70 font-oswald uppercase">Saved</p>
          <strong className="text-sm font-montserrat font-black text-vibe-lime">${reportData.savings}/Acre</strong>
        </div>
      </div>

      {/* Section B: Validation (Collapsible if needed) */}
      <div className="text-[10px] md:text-sm text-white/80 font-inter space-y-2">
        <p className="font-bold font-oswald uppercase text-green-400">✅ {reportData.confidence}</p>
        <p className="leading-tight font-inter">Peer Data: {reportData.peerData}</p>
      </div>

      {/* Action Button (Stays 48px height) */}
      <button
        type="button"
        className="w-full bg-vibe-orange text-white rounded-xl min-h-[48px] font-oswald uppercase font-bold text-sm cursor-pointer"
        onClick={() => {}}
      >
        ✅ Lock Prescription
      </button>

    </div>
  );
};

export default FertilizationReportCard;