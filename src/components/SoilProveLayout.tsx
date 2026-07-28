import React from 'react';

interface SoilProveLayoutProps {
  children: React.ReactNode;
}

/**
 * SoilProveLayout: Enforces the vibe-dark (#0D3A3B) background and a non-scrollable grid.
 * Prevents feature creep and satisfies the UI lockdown requirements.
 */
const SoilProveLayout: React.FC<SoilProveLayoutProps> = ({ children }) => {
  return (
    <div className="fixed inset-0 grid grid-rows-[auto_1fr_auto] bg-[#0D3A3B] overflow-hidden select-none text-white font-sans">
      {children}
    </div>
  );
};

export default SoilProveLayout;