import React from 'react';
import { FieldReport } from '../services/schemaValidator';

interface CardProps {
  reportData: FieldReport;
  onClose?: () => void;
}

const FertilizationReportCard: React.FC<CardProps> = ({ reportData, onClose }) => {
  return (
    // Updated container: Slide-up animation, pinned to bottom on small screens
    <div className="absolute inset-x-0 bottom-0 z-50 bg-[#0D3A3B]/95 backdrop-blur-md rounded-t-2xl shadow-2xl border-t border-white/10 p-4 flex flex-col gap-4 font-mono text-white animate-slide-up md:absolute md:top-24 md:right-6 md:w-full md:max-w-md md:rounded-xl">

      {/* Grab Handle for Swipe-to-Dismiss */}
      <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-2 md:hidden" onClick={onClose}></div>

      {/* Header */}
      <div className="pb-1">
        <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
          <span className="text-[#CCFF00]">🚜</span>
          Scaled Fertilization Report
        </h2>
      </div>

      {/* Section A & C Condensed for SE Height */}
      <div className="flex gap-2">
        <div className="bg-[#1F5A5B]/60 p-3 rounded-lg flex-1">
          <p className="text-[10px] text-white/50 uppercase">Target</p>
          <p className="text-sm font-bold text-[#CCFF00]">{reportData.nitrogenlbs}lbs N-Input</p>
        </div>
        <div className="bg-[#CCFF00]/10 p-3 rounded-lg flex-1 border border-[#CCFF00]/20">
          <p className="text-[10px] text-[#CCFF00]/70 uppercase">Saved</p>
          <strong className="text-sm font-black text-[#CCFF00]">${reportData.savings}/Acre</strong>
        </div>
      </div>

      {/* Section B: Validation (Collapsible if needed) */}
      <div className="text-[10px] md:text-sm text-white/80 space-y-2">
        <p className="font-bold uppercase text-green-400">✅ {reportData.confidence}</p>
        <p className="leading-tight">Peer Data: {reportData.peerData}</p>
      </div>

      {/* Action Button (Stays 48px height) */}
      <button
        type="button"
        className="w-full bg-[#F05A28] text-white rounded-xl min-h-[48px] font-bold text-sm uppercase cursor-pointer"
        onClick={() => console.log('Prescription Locked')}
      >
        ✅ Lock Prescription
      </button>

    </div>
  );
};

export default FertilizationReportCard;