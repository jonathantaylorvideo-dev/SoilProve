// src/components/ControlDock.tsx
import React from 'react';
import { VIBE_SHADOWS, GLASS_STYLE } from './VibeTheme';

export const ControlDock: React.FC<any> = (props) => (
  <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-2 p-2 rounded-2xl ${GLASS_STYLE} ${VIBE_SHADOWS.glass} z-50`}>
    <button onClick={props.handleGlobalHomeDismissal} className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-xs font-black uppercase">Home</button>
    <button onClick={() => props.setDrawerExpanded(!props.drawerExpanded)} className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-xs font-black uppercase">Data</button>
    <button className="px-4 py-2 bg-[#F05A28] rounded-xl text-xs font-black uppercase">Photo</button>
    <button className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-xs font-black uppercase">Video</button>
  </div>
);
