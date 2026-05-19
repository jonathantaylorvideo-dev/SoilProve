// src/components/NitrogenOptimizationEngine.tsx
import React, { useState } from 'react';
import { HudNavigation } from './HudNavigation';
import { MapStage } from './MapStage';
import { ControlDock } from './ControlDock';

export const NitrogenOptimizationEngine: React.FC = () => {
  const [currentRole] = useState<'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder'>('Farm Manager');
  const [isOnline, setIsOnline] = useState(true);
  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [activeCaptureGateway, setActiveCaptureGateway] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);
  const [fieldId] = useState('FIELD-CORN-BELT-04');

  const mapPins = [
    { id: 'PIN-01', lat_offset: '35%', lng_offset: '42%', agronomic_issue: 'Nutrient Deficiency' },
    { id: 'PIN-02', lat_offset: '58%', lng_offset: '65%', agronomic_issue: 'Weed Escape' },
    { id: 'PIN-03', lat_offset: '22%', lng_offset: '78%', agronomic_issue: 'General Info' },
  ];

  const getAvatarPath = (role: string) => `/avatars/${role.toLowerCase().replace(' ', '')}.png`;
  const getPinIconPath = (issue: string) => {
    switch (issue) {
      case 'Nutrient Deficiency': return '/icons/pin-critical-nitrogen.png';
      case 'Weed Escape': return '/icons/pin-alert-weed.png';
      default: return '/icons/pin-info-general.png';
    }
  };

  const handleGlobalHomeDismissal = () => {
    setActiveCaptureGateway(false);
    setDrawerExpanded(false);
    setSelectedPin(null);
  };

  const sharedProps = {
    currentRole, isOnline, drawerExpanded, activeCaptureGateway, selectedPin,
    setDrawerExpanded, setActiveCaptureGateway, setSelectedPin, setIsOnline,
    getAvatarPath, getPinIconPath, mapPins, fieldId, handleGlobalHomeDismissal,
  };

  return (
    <div
      className="w-full h-screen overflow-hidden relative"
      style={{
        background: 'radial-gradient(ellipse at 50% 0%, #1a5c40 0%, #0e4035 30%, #0a2e2f 60%, #071e1f 100%)',
      }}
    >
      {/* Retro grid background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url('/vibe-hud-bg.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          opacity: 0.85,
        }}
      />

      {/* HUD top navigation */}
      <HudNavigation
        activeCaptureGateway={activeCaptureGateway}
        setActiveCaptureGateway={setActiveCaptureGateway}
      />

      {/* Center crosshair */}
      <MapStage activeCaptureGateway={activeCaptureGateway} />

      {/* Bottom mountain + dock */}
      <ControlDock
        drawerExpanded={drawerExpanded}
        setDrawerExpanded={setDrawerExpanded}
        handleGlobalHomeDismissal={handleGlobalHomeDismissal}
      />
    </div>
  );
};
