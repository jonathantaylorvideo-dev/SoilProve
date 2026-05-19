// src/components/HudNavigation.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

export const HudNavigation: React.FC<any> = ({ currentRole, isOnline, getAvatarPath }) => (
  <nav className={`w-full h-14 ${GLASS_STYLE} border-b border-white/10 flex items-center justify-between px-4 z-40 ${VIBE_SHADOWS.glass}`}>
    <div className="flex items-center gap-4">
      <span className="font-mono text-[10px] uppercase tracking-widest text-[#CCFF00]">GPS::ACTIVE</span>
      <span className="font-mono text-[10px] uppercase tracking-widest">CAM::DJI_NEO</span>
    </div>
    <div className="flex items-center gap-4">
      <span className="font-mono text-[10px]">🔋 94%</span>
      <img src={getAvatarPath(currentRole)} className="w-8 h-8 rounded-full border border-[#CCFF00]" />
    </div>
  </nav>
);
