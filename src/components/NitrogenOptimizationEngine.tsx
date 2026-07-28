// src/components/NitrogenOptimizationEngine.tsx
import React, { useState, useRef, useEffect } from 'react';
import { HudNavigation } from './HudNavigation';
import { MapStage } from './MapStage';
import { ControlDock } from './ControlDock';
import FloatingCommandDock from './FloatingCommandDock';
import { FieldReport, validateFieldReport } from '../services/schemaValidator';
import { runChaosTest, logTestResult, AVAILABLE_TESTS, ChaosTestType, getTestMetadata } from '../services/chaosTest';
import { executeFieldOrchestration } from '../services/dataOrchestrator';
import { useReportStore } from '../store/useReportStore';

interface NitrogenOptimizationEngineProps {
  report?: FieldReport;
  totalMarkers?: number;
}

export const NitrogenOptimizationEngine: React.FC<NitrogenOptimizationEngineProps> = ({ 
  report, 
  totalMarkers 
}) => {
  const [parallel, setParallax] = useState({ nx: 0, ny: 0 });
  const rafRef = useRef<number | null>(null);

  // Unified Parallax tracking via global window listener
  // This allows the HUD to tilt even while dragging the map foundation
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setParallax({ nx, ny });
      });
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, []);

  const [currentRole, setCurrentRole] = useState<'Administrator' | 'Farm Manager' | 'Farm Hand' | 'Stakeholder'>('Farm Manager');
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);
  const { fieldReports } = useReportStore();
  const [connectionType, setConnectionType] = useState<string>('cellular');
  const [downlink, setDownlink] = useState<number>(10);

  // TASK: Network Connectivity & Hardware Type Integration
  useEffect(() => {
    const handleStatusChange = () => setIsOnline(window.navigator.onLine);
    
    const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    const updateConnectionInfo = () => {
      if (conn) {
        setConnectionType(conn.type || 'cellular'); // Detects 'wifi', 'cellular', 'ethernet'
        setDownlink(conn.downlink || 0); // Mbps proxy for strength
      }
    };

    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    
    if (conn) {
      conn.addEventListener('change', updateConnectionInfo);
      updateConnectionInfo();
    }

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
      if (conn) conn.removeEventListener('change', updateConnectionInfo);
    };
  }, []);

  // Broadcast connection status to the map foundation for GPS grounding (WiFi Default Logic)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('connection-status-update', { 
      detail: { connectionType, isOnline } 
    }));
  }, [connectionType, isOnline]);

  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [activeCaptureGateway, setActiveCaptureGateway] = useState(false);
  const [selectedPin, setSelectedPin] = useState<any | null>(null);
  const [fieldId, setFieldId] = useState('FIELD-CORN-BELT-04');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const isDevelopment = import.meta.env.DEV;
  const [isFieldBuildingMode, setIsFieldBuildingMode] = useState(false);
  const [buildingPointCount, setBuildingPointCount] = useState(0);
  const [gpsAccuracyFeet, setGpsAccuracyFeet] = useState<number | null>(null);

  // TASK: Capture Orchestration State
  const [isProcessingMedia, setIsProcessingMedia] = useState(false);

  const handleCameraTrigger = async () => {
    try {
      setIsProcessingMedia(true);
      // Internal hardware simulation helper
      const blob = await (async (): Promise<Blob> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const canvas = document.createElement('canvas');
        canvas.width = 400; canvas.height = 300;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#1F5A5B';
          ctx.fillRect(0, 0, 400, 300);
          ctx.fillStyle = '#CCFF00';
          ctx.font = 'bold 28px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('Field Capture', 200, 140);
        }
        return new Promise((resolve) => {
          canvas.toBlob((blob) => resolve(blob || new Blob()), 'image/jpeg', 0.9);
        });
      })();
      
      const mediaFile = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
      await executeFieldOrchestration("Camera capture for field health analysis", 1.0, undefined, mediaFile);
    } finally {
      setIsProcessingMedia(false);
    }
  };

  const handleTranscription = async (text: string, confidence: number) => {
    await executeFieldOrchestration(text, confidence);
  };

  useEffect(() => {
    const handleCountUpdate = (e: any) => {
      // Defer state update to next tick to avoid render-phase collision
      setTimeout(() => setBuildingPointCount(e.detail || 0), 0);
    };
    const handleBuildingToggle = (e: any) => {
      // Defer state update to sync HUD state with Editor lifecycle
      setTimeout(() => setIsFieldBuildingMode(e.detail), 0);
    };
    const handlePrecisionUpdate = (e: any) => {
      // Defer state update to next tick to avoid render-phase collision
      setTimeout(() => setGpsAccuracyFeet(e.detail?.feet ?? null), 0);
    };

    window.addEventListener('field-building-count-update', handleCountUpdate);
    window.addEventListener('toggle-field-building', handleBuildingToggle);
    window.addEventListener('gps-precision-update', handlePrecisionUpdate);

    return () => {
      window.removeEventListener('field-building-count-update', handleCountUpdate);
      window.removeEventListener('toggle-field-building', handleBuildingToggle);
      window.removeEventListener('gps-precision-update', handlePrecisionUpdate);
    };
  }, []);

  const handleChaosTest = async (testType: ChaosTestType) => {
    setTestResult(null);
    const testId = `T${String(AVAILABLE_TESTS.indexOf(testType) + 1).padStart(3, '0')}`;
    const metadata = getTestMetadata(testType);
    
    try {
      const rawResponse = await runChaosTest(testType);
      validateFieldReport(rawResponse);
      setTestResult(`✅ ${testType}: PASSED (Unexpected)`);
      await logTestResult({
        testId, testType, timestamp: new Date().toISOString(), passed: false,
        errorMessage: 'Validation should have failed but passed', severity: 'HIGH'
      });
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      setTestResult(`✅ ${testType}: CAUGHT - ${errorMessage}`);
      await logTestResult({
        testId, testType, timestamp: new Date().toISOString(), passed: true,
        errorMessage: errorMessage, severity: metadata.severity as any
      });
    }
  };

  // New spec state
  const [satellitePrecision] = useState(0.92);
  const [uploadDurationSeconds] = useState(14);
  const [gpsSatelliteCount, setGpsSatelliteCount] = useState(12); // Optimum signal lock target
  const [batteryPercentage, setBatteryPercentage] = useState(100);

  useEffect(() => {
    const jitter = setInterval(() => {
      // Simulate live field telemetry jittering around the optimum (11-12 satellites)
      setGpsSatelliteCount(prev => prev === 12 ? 11 : 12);
    }, 15000);
    return () => clearInterval(jitter);
  }, []);

  // TASK: Hardware Integration - Battery Status API
  useEffect(() => {
    let battery: any = null;

    const updateBatteryStatus = () => {
      if (battery) {
        setBatteryPercentage(Math.round(battery.level * 100));
      }
    };

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((batt: any) => {
        battery = batt;
        updateBatteryStatus();
        batt.addEventListener('levelchange', updateBatteryStatus);
      });
    }

    return () => {
      if (battery) {
        battery.removeEventListener('levelchange', updateBatteryStatus);
      }
    };
  }, []);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [historicalBaseRate, setHistoricalBaseRate] = useState(95);

  const getAvatarPath = (role: string) => {
    const map: Record<string, string> = {
      'Administrator': 'admin',
      'Farm Manager': 'manager',
      'Farm Hand': 'hand',
      'Stakeholder': 'stakeholder',
    };
    return `/avatars/${map[role] ?? 'manager'}.png`;
  };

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

  // ROI Justification Logic: Reduce array to calculate field-wide recovery
  const totalSavedAmount = fieldReports.reduce((sum, r) => sum + (r.savings || 0), 0) * 180;
  const traditionalBaseSpend = Math.round(historicalBaseRate * 180);
  const totalOptimizedSpend = traditionalBaseSpend - totalSavedAmount;

  const sharedProps = {
    toggleSettings: () => {},
    setBaseRate: (_rate: number) => {},
    onCapture: () => {},
    onHome: () => {},
    onToggleTelemetry: () => {},
    parallel,
    currentRole, setCurrentRole, isOnline, connectionType, downlink, drawerExpanded, activeCaptureGateway, selectedPin,
    setDrawerExpanded, setActiveCaptureGateway, setSelectedPin, setIsOnline,
    showRoleModal, setShowRoleModal, cachedLogsCount: totalMarkers ?? 0,
    satellitePrecision, uploadDurationSeconds, gpsSatelliteCount,
    batteryPercentage,
    isSettingsOpen, setIsSettingsOpen,
    historicalBaseRate, setHistoricalBaseRate,
    totalSavedAmount, totalOptimizedSpend, traditionalBaseSpend,
    getAvatarPath, getPinIconPath, mapPins: fieldReports, fieldId, setFieldId, report, totalMarkers,
    handleGlobalHomeDismissal,
  };

  return (
    <div
      className="w-full h-full text-[#E6F2F2] relative flex flex-col pointer-events-none"
      style={{ perspective: '1200px' }}
    >
      {/* We removed the redundant background to let the FieldMap show through */}

      <div className="contents">
        <HudNavigation {...sharedProps} />
        <MapStage {...sharedProps} />
        
        {/* NESTED COMMAND BOX: Deployed relative to the Dark Green Capture button below */}
        {activeCaptureGateway && (
          <div className="fixed bottom-40 left-1/2 -translate-x-1/2 z-[1000] pointer-events-auto animate-in fade-in slide-in-from-bottom-4">
            <FloatingCommandDock 
              isProcessingMedia={isProcessingMedia}
              onCameraTrigger={handleCameraTrigger}
              onTranscription={handleTranscription} 
            />
          </div>
        )}

        <ControlDock {...sharedProps} />
      </div>

      {/* SETTINGS MENU OVERLAY */}
      {isSettingsOpen && (
        <div className="absolute top-16 right-4 z-[1000] w-72 bg-vibe-dark/95 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl animate-fade-in pointer-events-auto">
          <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
            <h3 className="text-white font-oswald uppercase text-[10px] tracking-[0.2em]">System Config & Debug</h3>
            <button onClick={() => setIsSettingsOpen(false)} className="text-vibe-gray/40 hover:text-white text-lg font-bold">✕</button>
          </div>
          
          <div className="space-y-4">
            {/* Field Tools Section — Manager/Admin Only */}
            <div className="space-y-2">
              <h4 className="text-vibe-lime font-black text-[10px] uppercase tracking-tighter">Field Management</h4>
              <button
                onClick={() => {
                  const newState = !isFieldBuildingMode;
                  setIsFieldBuildingMode(newState);
                  window.dispatchEvent(new CustomEvent('toggle-field-building', { detail: newState }));
                  if (newState) setIsSettingsOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[9px] transition-all border font-mono uppercase tracking-widest ${
                  isFieldBuildingMode ? 'bg-vibe-red/20 border-vibe-red text-vibe-red' : 'bg-white/5 border-white/5 text-vibe-gray hover:bg-vibe-lime/10'
                }`}
              >
                {isFieldBuildingMode ? 'Stop Construction' : 'Build Field Boundary'}
              </button>
            </div>

            {/* Developer Section */}
            {isDevelopment && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-vibe-red font-black text-[10px] uppercase tracking-tighter">Hardware Chaos Testing</h4>
                  <span className="text-[8px] bg-vibe-red/20 text-vibe-red px-1.5 rounded font-mono">DEV_ONLY</span>
                </div>
                <div className="grid grid-cols-1 gap-1 max-h-48 overflow-y-auto pr-1">
                  {AVAILABLE_TESTS.map((testType) => (
                    <button
                      key={testType}
                      onClick={() => handleChaosTest(testType)}
                      className="text-left bg-white/5 hover:bg-vibe-red/20 text-vibe-gray hover:text-white px-2.5 py-1.5 rounded-lg text-[9px] transition-all border border-white/5 font-mono"
                    >
                      {testType}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {testResult && (
              <div className="p-2 bg-black/40 rounded border border-vibe-lime/30 animate-pulse">
                <p className="text-[9px] text-vibe-lime font-mono leading-tight uppercase">{testResult}</p>
                <button onClick={() => setTestResult(null)} className="text-[8px] text-vibe-gray/40 mt-1 uppercase underline tracking-widest">Clear Status</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- HUD PERSISTENT CONTROLS --- */}
      <div className="fixed top-1/2 -translate-y-1/2 right-4 z-[10000] flex flex-col gap-3 pointer-events-auto">
        {/* MAP VIEW TOGGLE */}
        <button
          onClick={() => {
            window.dispatchEvent(new CustomEvent('toggle-map-layer'));
          }}
          title="Toggle Satellite/Street View"
          className="w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
          style={{
            background: 'rgba(13,58,59,0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#E6F2F2]">
            <path d="M12.89 3L5 7.27V21l7.89-4.27L20 21V7.27L12.89 3zM10 19.74l-3-1.62V7.4l3 1.62v10.72zm5-2.35l-3-1.62V5.05l3 1.62v12.32z"/>
          </svg>
        </button>

        {/* FIELD CONSTRUCTION CONTROLS */}
        {isFieldBuildingMode && (
          <div className="flex flex-col gap-3 animate-slide-up">
            <button
              onClick={() => {
                // Trigger persistent save; The Editor handles data cleanup post-sync
                window.dispatchEvent(new CustomEvent('save-field-construction'));
              }}
              disabled={buildingPointCount < 3}
              className={`w-11 h-11 rounded-full flex items-center justify-center shadow-xl border border-white/20 transition-all ${
                buildingPointCount >= 3 ? 'bg-vibe-orange animate-bounce' : 'bg-vibe-gray/20 opacity-50 cursor-not-allowed'
              }`}
            >
              <span className="text-white font-black text-[10px]">SAVE</span>
            </button>
            <button
              onClick={() => {
                // Toggle visibility only; do not clear point data
                setIsFieldBuildingMode(false);
                window.dispatchEvent(new CustomEvent('toggle-field-building', { detail: false }));
              }}
              className="w-11 h-11 rounded-full bg-vibe-dark/80 backdrop-blur-md flex items-center justify-center shadow-xl border border-vibe-red/50"
            >
              <span className="text-vibe-red font-black text-lg">✕</span>
            </button>
          </div>
        )}

        {/* TARGET / CENTER BUTTON */}
        <button
          onClick={() => {
            // Signal the map to zero in on the current locator position
            const centerEvent = new CustomEvent('center-map-on-user');
            window.dispatchEvent(centerEvent);
          }}
          title="Center on my location"
          className="w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
          style={{
            background: 'rgba(13,58,59,0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-vibe-lime">
            <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
          </svg>
        </button>

        {/* PERSISTENT HOME BUTTON */}
      <button
        onClick={handleGlobalHomeDismissal}
        title="Return home"
        className="w-11 h-11 rounded-full flex items-center justify-center active:scale-90 transition-all duration-150"
        style={{
          background: 'rgba(13,58,59,0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.3)',
        }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#E6F2F2]">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
      </button>
      </div>

      {/* DRAWER UI */}
      <div className={`absolute bottom-0 left-0 w-full bg-vibe-dark/95 backdrop-blur-xl border-t border-white/10 transition-all duration-500 z-50 ${drawerExpanded ? 'h-64' : 'h-0'} overflow-hidden pointer-events-auto`}>
        <div className="p-6">
          <h2 className="text-vibe-lime font-oswald uppercase text-xs tracking-wider mb-2">Telemetry Data</h2>
          <div className="text-vibe-gray/80 font-inter text-xs space-y-1">
            {report ? (
              <>
                <div className="text-vibe-lime font-bold tracking-tight">ANALYSIS: {report.rationale}</div>
                <div>RECOMMENDED: {report.nitrogenlbs} lbs N | EST. SAVINGS: ${report.savings}/acre</div>
                <div className="text-vibe-teal font-bold italic">Active Map Markers: {totalMarkers ?? 0}</div>
              </>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="text-vibe-lime animate-pulse font-bold uppercase tracking-tighter">
                  {activeCaptureGateway ? 'Capture Node Active' : 'System Ready'}
                </div>
                <div className="text-vibe-gray/60">
                  {activeCaptureGateway 
                    ? 'Hardware initialization complete. Awaiting field capture event...' 
                    : 'Tractor-Cab Active: Speak into the dock or capture media to begin analysis.'}
                </div>
                <div className="text-vibe-teal font-bold italic text-[10px] flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <span>Matrix ID: {fieldId}</span>
                    {gpsAccuracyFeet !== null && (
                      <span className={gpsAccuracyFeet < 10 ? "text-vibe-lime font-bold" : "text-vibe-orange"}>
                        🎯 Accuracy: ±{gpsAccuracyFeet} ft
                      </span>
                    )}
                  </div>
                  {(currentRole === 'Administrator' || currentRole === 'Farm Manager') && (
                    <button 
                      onClick={() => {
                        const newId = window.prompt("Rename Matrix ID:", fieldId);
                        if (newId) setFieldId(newId);
                      }}
                      className="text-vibe-lime font-black uppercase text-[8px] border border-vibe-lime/30 px-1 rounded hover:bg-vibe-lime/10 pointer-events-auto"
                    >
                      Rename
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ROLE SELECTION OVERLAY — Consumes showRoleModal and setCurrentRole */}
      {showRoleModal && (
        <div 
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-vibe-dark/60 backdrop-blur-sm p-4 pointer-events-auto"
          onClick={() => setShowRoleModal(false)}
        >
          <div className="bg-vibe-teal border border-white/10 rounded-xl p-6 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-oswald uppercase text-xs tracking-widest">Switch Operator Role</h3>
              <button onClick={() => setShowRoleModal(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div className="flex flex-col gap-2">
              {(['Administrator', 'Farm Manager', 'Farm Hand', 'Stakeholder'] as const).map(role => (
                <button
                  key={role}
                  onClick={(e) => { 
                    e.stopPropagation();
                    setCurrentRole(role); 
                    setShowRoleModal(false); 
                  }}
                  className={`p-3 rounded-lg text-xs font-bold transition-all flex items-center justify-between ${
                    currentRole === role 
                      ? 'bg-vibe-lime text-vibe-dark' 
                      : 'bg-white/5 text-vibe-gray hover:bg-white/10'
                  }`}
                >
                  <span>{role}</span>
                  {currentRole === role && <span className="text-[10px] font-black opacity-60">ACTIVE</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
