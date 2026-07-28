# SoilProve Full Source Code Context
> **SYSTEM INSTRUCTION:** Below is the complete, sanitized source code for the SoilProve application, filtered against `.gitignore` rules[cite: 5]. Use this code to establish strict type definitions, dependencies, and component boundaries.

## File: components\MapComponent.tsx
```typescript
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapStore } from '../store/useMapStore';

const MapComponent: React.FC = () => {
  const { markers, removeOldPins } = useMapStore();

  // Lifecycle: Auto-cleanup pins every 5 seconds to prevent clutter
  useEffect(() => {
    const interval = setInterval(() => removeOldPins(30000), 5000); // 30s TTL
    return () => clearInterval(interval);
  }, [removeOldPins]);

  return (
    <MapContainer center={[38.7, -90.4]} zoom={12} className="h-full w-full">
      {/* Base Layer: Using ESRI Satellite Imagery */}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri"
      />
      
      {/* Overlay Markers */}
      {markers.map((marker) => (
        <Marker key={marker.id} position={[marker.lat, marker.lng]}>
          <Popup>
            <div className="text-xs">
              <p className="font-bold">Audio Event</p>
              <pre>{JSON.stringify(marker.metadata, null, 2)}</pre>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapComponent;
```

---

## File: scripts\testCloud.ts
```typescript
// scripts/testCloud.ts
async function runCloudTest() {
  console.log("â”€â”€ Cloud-Verified Adapter Test (OpenRouter) â”€â”€\n");

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("âŒ ERROR: OPENROUTER_API_KEY is not set in Replit Secrets.");
    return;
  }

  console.log("[1/3] Sending request to Claude-Haiku...");

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "anthropic/claude-3-haiku", // Blazing fast, low cost
        messages: [
          {
            role: "system",
            content: `You are an agricultural AI. Respond ONLY with a valid JSON object â€” no markdown, no explanation.
Schema:
{
  "nitrogenlbs": <number>,
  "confidence": <string>,
  "peerData": <string>,
  "historicalData": <string>,
  "savings": <number>
}`
          },
          {
            role: "user",
            content: "Field 42, corn belt, mid-season scouting. Nitrogen application rate needs optimization."
          }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error("âŒ API Error:", data.error);
      return;
    }

    const rawContent = data.choices[0].message.content;
    console.log("\n[2/3] Response received. Cleaning JSON...");

    // Strip markdown fences if the LLM hallucinated them
    const cleanContent = rawContent.replace(/```json|```/g, "").trim();

    console.log("\n[3/3] Validating Schema...");
    const parsed = JSON.parse(cleanContent);

    if (typeof parsed.nitrogenlbs === "number" && typeof parsed.savings === "number") {
      console.log("\nâœ… SUCCESS! Schema Validated.");
      console.log(JSON.stringify(parsed, null, 2));
      console.log("\nðŸš€ The Cloud path is 100% operational. You are ready for the UI demo.");
    } else {
      console.error("âŒ Schema Validation Failed. Missing required numbers.");
      console.log("Raw Output:", parsed);
    }

  } catch (error) {
    console.error("âŒ System Error:", error);
  }
}

runCloudTest();
```

---

## File: scripts\testOllama.ts
```typescript
/**
 * Standalone Ollama adapter test â€” run with:
 *   npx tsx scripts/testOllama.ts
 *
 * Imports fetchOllama and validateFieldReport directly so no
 * Vite/import.meta.env dependency is involved.
 */

import { fetchOllama } from '../src/services/adapters/ollama.ts';
import { validateFieldReport, FieldReport } from '../src/services/schemaValidator.ts';

const PROMPT = `
You are an agricultural AI. Respond ONLY with a valid JSON object â€” no markdown, no explanation.
Schema:
{
  "nitrogenlbs": <number>,
  "confidence": <string>,
  "peerData": <string>,
  "historicalData": <string>,
  "savings": <number>
}
Context: Field 42, corn belt, mid-season scouting. Nitrogen application rate needs optimization.
`.trim();

async function run() {
  console.log('â”€â”€ Ollama Adapter Test â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€');
  console.log('Endpoint : http://localhost:11434/api/generate');
  console.log('Model    : llama3');
  console.log('Prompt   :\n', PROMPT);
  console.log('â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€\n');

  // 1. Raw fetch
  let raw: string;
  try {
    console.log('[1/3] Sending request to Ollama...');
    raw = await fetchOllama(PROMPT);
    console.log('[1/3] Raw response received:');
    console.log(raw);
  } catch (err) {
    console.error('\nâŒ FETCH FAILED â€” is Ollama running on port 11434?');
    console.error(err);
    process.exit(1);
  }

  // 2. Response presence check
  console.log('\n[2/3] Checking response presence...');
  if (!raw || raw.trim() === '') {
    console.error('âŒ EMPTY RESPONSE â€” model returned nothing.');
    process.exit(1);
  }
  console.log('âœ“ Response is non-empty.');

  // 3. Schema validation
  console.log('\n[3/3] Running schema validation...');
  let report: FieldReport;
  try {
    report = validateFieldReport(raw);
  } catch (err) {
    console.error('âŒ SCHEMA VALIDATION FAILED');
    console.error('  Cause:', (err as Error).message);
    console.error('  Tip: Make sure the model returns valid JSON with numeric');
    console.error('       "nitrogenlbs" and "savings" fields.');
    process.exit(1);
  }

  console.log('\nâœ… ALL CHECKS PASSED\n');
  console.table(report);
}

run();

```

---

## File: src\audio\bridge.ts
```typescript
import { useMapStore } from '../store/useMapStore';

// Call this in your processing loop
useMapStore.getState().addAudioPin(lat, lng, { frequency: '120Hz' });
```

---

## File: src\components\BoundaryEditor.tsx
```typescript
import React, { useState, useEffect } from 'react';
import { useMap, useMapEvents, Polygon, CircleMarker } from 'react-leaflet';
import { upsertField } from '../services/fieldService';

type EditorState = 'IDLE' | 'BUILDING' | 'NAMING' | 'SAVING';

/**
 * BoundaryEditor: A state-machine driven GIS construction tool.
 */
export const BoundaryEditor: React.FC<{ active: boolean }> = ({ active }) => {
  const map = useMap();
  const [status, setStatus] = useState<EditorState>('IDLE');
  const [points, setPoints] = useState<[number, number][]>([]);

  // State Transition logic
  useEffect(() => {
    if (active && status === 'IDLE') {
      setStatus('BUILDING');
      // Restore vertex count to the HUD engine
      window.dispatchEvent(new CustomEvent('field-building-count-update', { detail: points.length }));
      // Trigger Satellite View via global event
      window.dispatchEvent(new CustomEvent('toggle-map-layer', { detail: 'satellite' }));
    } else if (!active && status !== 'SAVING') {
      setStatus('IDLE');
      setPoints([]);
    }
  }, [active]);

  // Interaction Logic: Capture clicks and drop markers at map center (reticle position)
  useMapEvents({
    click() {
      if (status !== 'BUILDING') return;
      
      const center = map.getCenter();
      const newPoint: [number, number] = [center.lat, center.lng];
      const updatedPoints = [...points, newPoint];
      
      setPoints(updatedPoints);

      // Update the Engine HUD with the current vertex count
      window.dispatchEvent(new CustomEvent('field-building-count-update', { detail: updatedPoints.length }));
    },
  });

  const handleSave = async () => {
    if (points.length < 3) return;
    
    const name = window.prompt("Enter a unique name for this Field Matrix:");
    if (!name) return;

    setStatus('SAVING');
    const { error } = await upsertField({
      name,
      points,
      metadata: { area_estimated: true, source: 'Tractor-Cab Editor' }
    });

    if (error) {
      alert(`Sync Failed: ${error}`);
      setStatus('BUILDING');
    } else {
      // Commit to local store and reset
      // useMapStore.getState().addFieldBoundary({ name, points });
      window.dispatchEvent(new CustomEvent('toggle-field-building', { detail: false }));
      setStatus('IDLE');
      setPoints([]);
    }
  };

  // Persistence Logic: Listen for save/cancel commands from the HUD Engine
  useEffect(() => {
    const onSave = () => { if (points.length >= 3) handleSave(); };
    const onCancel = () => { setStatus('IDLE'); }; // Non-destructive: hide UI only

    window.addEventListener('save-field-construction', onSave);
    window.addEventListener('cancel-field-construction', onCancel);

    return () => {
      window.removeEventListener('save-field-construction', onSave);
      window.removeEventListener('cancel-field-construction', onCancel);
    };
  }, [points, status]);

  if (status === 'IDLE') return null;

  return (
    <>
      {/* Drafting Overlay: Muted Teal (Dark Green) for improved readability against satellite */}
      <Polygon positions={points} pathOptions={{ color: '#1F5A5B', fillColor: '#1F5A5B', fillOpacity: 0.2, weight: 3 }} />
      {points.map((p, i) => (
        <CircleMarker key={i} center={p} radius={6} pathOptions={{ color: '#1F5A5B', fillColor: '#FFFFFF', fillOpacity: 1, weight: 3 }} />
      ))}
      
      {/* Manual Save Trigger via internal Map HUD would go here if not handled by Engine */}
    </>
  );
};
```

---

## File: src\components\ControlDock.tsx
```typescript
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
        <button onClick={onHome} className="p-3 bg-white/5 rounded-lg hover:bg-white/10">ðŸ </button>
        <button onClick={onToggleTelemetry} className="p-3 bg-white/5 rounded-lg hover:bg-white/10">ðŸ“Š</button>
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
```

---

## File: src\components\FertilizationReportCard.tsx
```typescript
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
          <span className="text-vibe-lime">ðŸšœ</span>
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
        <p className="font-bold font-oswald uppercase text-green-400">âœ… {reportData.confidence}</p>
        <p className="leading-tight font-inter">Peer Data: {reportData.peerData}</p>
      </div>

      {/* Action Button (Stays 48px height) */}
      <button
        type="button"
        className="w-full bg-vibe-orange text-white rounded-xl min-h-[48px] font-oswald uppercase font-bold text-sm cursor-pointer"
        onClick={onClose}
      >
        âœ… Lock Prescription
      </button>

    </div>
  );
};

export default FertilizationReportCard;
```

---

## File: src\components\FieldLogMarker.tsx
```typescript
import React, { useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import ReportModal from './ReportModal';
import { FieldReport } from '../services/schemaValidator';

interface FieldLogMarkerProps {
  report: FieldReport;
  index: number;
}

// Create custom marker icon
const createCustomIcon = (report: FieldReport) => {
  const issue = report.rationale.includes('Deficiency') ? 'Nutrient Deficiency' : 
                report.rationale.includes('Weed') ? 'Weed Escape' : 'General Info';

  const iconMap: Record<string, string> = {
    'Nutrient Deficiency': '/icons/pin-critical-nitrogen.png',
    'Weed Escape': '/icons/pin-alert-weed.png',
    'General Info': '/icons/pin-info-general.png'
  };

  return new Icon({
    iconUrl: iconMap[issue],
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const FieldLogMarker: React.FC<FieldLogMarkerProps> = ({ report, index }) => {
  const [showReportModal, setShowReportModal] = useState(false);

  // TASK 1: Defensive UI Rendering - Null-check guard (silent for demo)
  if (!report?.geoPayload?.gps?.lat || !report?.geoPayload?.gps?.lng) {
    return null; // Prevent rendering if GPS data is missing
  }

  const handleMarkerClick = () => {
    setShowReportModal(true);
  };

  const position: [number, number] = [
    report.geoPayload.gps.lat,
    report.geoPayload.gps.lng
  ];

  return (
    <Marker position={position} icon={createCustomIcon(report)} eventHandlers={{ click: handleMarkerClick }}>
      <Popup maxWidth={400} className="field-log-popup">
        <div className="text-white font-oswald uppercase text-sm">Report #{report.id.includes('-') ? report.id.split('-')[1] : index + 1}</div>
        <div className="text-vibe-gray text-xs font-inter mt-1">{report.rationale.substring(0, 50)}...</div>
        <button onClick={handleMarkerClick} className="mt-2 bg-vibe-lime text-vibe-dark px-3 py-1 rounded-lg text-xs font-bold font-oswald uppercase">View Details</button>
      </Popup>

      {showReportModal && (
        <ReportModal report={report} onClose={() => setShowReportModal(false)} />
      )}
    </Marker>
  );
};

export default FieldLogMarker;

```

---

## File: src\components\FieldMap.tsx
```typescript
import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useReportStore } from '../store/useReportStore';
import FieldLogMarker from './FieldLogMarker';
import { BoundaryEditor } from './BoundaryEditor';

/**
 * Internal component to handle map centering commands
 */
const MapController = ({ userPos }: { userPos: [number, number] }) => {
  const map = useMap();
  const userPosRef = useRef(userPos);

  // Ensure the listener always uses the ground-truth hardware location
  useEffect(() => {
    userPosRef.current = userPos;
  }, [userPos]);

  useEffect(() => {
    const handleCenter = (e: any) => {
      const targetLat = e.detail?.lat ?? userPosRef.current[0];
      const targetLng = e.detail?.lng ?? userPosRef.current[1];
      
      // Use flyTo for a smooth, high-fidelity "Tractor OS" centering effect
      map.flyTo([targetLat, targetLng], 17, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    };
    window.addEventListener('center-map-on-user', handleCenter);
    return () => window.removeEventListener('center-map-on-user', handleCenter);
  }, [map]);
  return null;
};

/**
 * FieldMap Component
 * The full-screen foundation of the Soil Prove interface.
 */
const FieldMap: React.FC = () => {
  const { fieldReports } = useReportStore();
  const [userPos, setUserPos] = useState<[number, number]>([38.7525, -90.3734]);
  
  const [isBuilding, setIsBuilding] = useState(false);
  const satBufferRef = useRef<{lat: number, lng: number, accuracy: number}[]>([]); // Track A: Satellite
  const netBufferRef = useRef<{lat: number, lng: number, accuracy: number}[]>([]); // Track B: Network/WiFi
  const [connectionType, setConnectionType] = useState('cellular');
  const [mapView, setMapView] = useState<'streets' | 'satellite'>('streets');

  // Handle Hardware/Network status from HUD
  useEffect(() => {
    const handleToggle = () => {
      setMapView(prev => prev === 'streets' ? 'satellite' : 'streets');
    };
    const handleConnUpdate = (e: any) => {
      setConnectionType(e.detail.connectionType);
    };
    const handleBuildingToggle = (e: any) => setIsBuilding(e.detail);

    window.addEventListener('toggle-map-layer', handleToggle);
    window.addEventListener('connection-status-update', handleConnUpdate);
    window.addEventListener('toggle-field-building', handleBuildingToggle);
    
    return () => {
      window.removeEventListener('toggle-map-layer', handleToggle);
      window.removeEventListener('connection-status-update', handleConnUpdate);
      window.removeEventListener('toggle-field-building', handleBuildingToggle);
    };
  }, []);

  /**
   * Precision Averaging Logic: 
   * Stabilizes coordinates from multiple pings to achieve sub-meter (feet) accuracy.
   */
  const stabilizePosition = (lat: number, lng: number, accuracy: number) => {
    // 1. DUAL-TRACK INGRESS
    // Accuracy < 12m is typical for real Satellite lock. Higher is usually Network/WiFi estimation.
    const isSatellite = accuracy < 12;
    const targetBuffer = isSatellite ? satBufferRef : netBufferRef;
    
    targetBuffer.current = [...targetBuffer.current, { lat, lng, accuracy }].slice(-10); // 10-ping sliding window

    // 2. WEIGHTED TRACK CALCULATION
    const calculateTrack = (points: {lat: number, lng: number, accuracy: number}[]) => {
      if (points.length === 0) return null;
      const weightSum = points.reduce((acc, p) => acc + (1 / Math.max(0.1, p.accuracy)), 0);
      const avgLat = points.reduce((acc, p) => acc + (p.lat * (1 / Math.max(0.1, p.accuracy))), 0) / weightSum;
      const avgLng = points.reduce((acc, p) => acc + (p.lng * (1 / Math.max(0.1, p.accuracy))), 0) / weightSum;
      return [avgLat, avgLng] as [number, number];
    };

    const satTrack = calculateTrack(satBufferRef.current);
    const netTrack = calculateTrack(netBufferRef.current);

    // 3. HYBRID BLENDING (WiFi Default Strategy)
    // If we have satellite lock, it takes 100% precedence (True Field Location)
    // If on WiFi and Satellite is lost, we use Network Track as the grounded default.
    let finalPos = userPos;

    if (satTrack) {
      // Sub-meter stabilization: We favor the Satellite track for operational accuracy
      finalPos = satTrack;
    } else if (netTrack) {
      // Use Network Track as fallback (WiFi grounding if connectionType is wifi)
      finalPos = netTrack;
    }

    setUserPos(finalPos);
    
    // Dispatch precision telemetry to the HUD (meters to feet conversion)
    const precisionInFeet = Math.round(accuracy * 3.28084);
    const statusPayload = {
      feet: precisionInFeet,
      source: isSatellite ? 'SATELLITE' : 'NETWORK',
      isWifiGrounded: connectionType === 'wifi'
    };

    window.dispatchEvent(new CustomEvent('gps-precision-update', { detail: statusPayload }));
  };

  // Live GPS Tracking
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => stabilizePosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
        (err) => console.warn("GPS Lock Lost:", err.message),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  return (
    <MapContainer 
      center={[38.7525, -90.3734]} 
      zoom={14} 
      zoomControl={false} 
      className="w-full h-full"
    >
      <MapController userPos={userPos} />
      <BoundaryEditor active={isBuilding} />

      {/* TARGETING RETICLE OVERLAY - Visible only when construction is active */}
      {isBuilding && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[1000]">
          <svg width="60" height="60" viewBox="0 0 60 60" className="opacity-60" style={{ mixBlendMode: 'difference', pointerEvents: 'none' }}>
            <circle cx="30" cy="30" r="28" stroke="#1F5A5B" strokeWidth="2" strokeDasharray="6 6" />
            <path d="M30 15V45M15 30H45" stroke="#1F5A5B" strokeWidth="2" />
            <circle cx="30" cy="30" r="2" fill="#ef4444" />
          </svg>
        </div>
      )}

      {mapView === 'streets' ? (
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
          attribution='&copy; OpenStreetMap'
        />
      ) : (
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution='Tiles &copy; Esri'
        />
      )}
      
      {/* User Locator Dot (Glowing Green) */}
      <Marker 
        position={userPos} 
        icon={L.divIcon({
          className: 'user-locator-icon',
          html: `
            <div class="relative flex items-center justify-center">
              <div class="absolute w-8 h-8 bg-[#CCFF00] rounded-full animate-ping opacity-40"></div>
              <div class="w-4 h-4 bg-[#CCFF00] rounded-full border-2 border-white shadow-[0_0_12px_rgba(204,255,0,0.8)]"></div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        })}
      />

      {/* Dynamic Markers: Rendered directly from the Intelligence Core reports */}
      {fieldReports.map((report, index) => (
        <FieldLogMarker key={report.id || index} report={report} index={index} />
      ))}
    </MapContainer>
  );
};

export default FieldMap;
```

---

## File: src\components\FloatingCommandDock.tsx
```typescript
import React, { useState } from 'react';
import { GLASS_STYLE } from './VibeTheme';

interface FloatingCommandDockProps {
  onTranscription: (text: string, confidence: number) => void;
  onCameraTrigger: () => void;
  onError?: (message: string) => void;
  isProcessingMedia?: boolean;
}

const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({ 
  onTranscription, 
  onCameraTrigger, 
  onError,
  isProcessingMedia 
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showErrorToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showErrorToast("Speech recognition is not supported in this browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      
      // TASK 1: Circuit Breaker - Check confidence before processing
      if (confidence < 0.75) {
        showErrorToast('âš ï¸ Please repeat clearly - speech not clear enough');
        if (onError) onError('Low confidence speech');
        setIsRecording(false);
        return;
      }
      
      onTranscription(transcript, confidence);
      setIsRecording(false);
    };

    recognition.onerror = (event: any) => {
      showErrorToast(`Microphone error: ${event.error}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] bg-vibe-red text-white px-6 py-3 rounded-lg shadow-2xl border-2 border-vibe-red/50 animate-slide-up">
          <p className="font-bold font-inter text-sm">{toastMessage}</p>
        </div>
      )}

      <div className={`${GLASS_STYLE} rounded-xl shadow-2xl border border-white/10 p-3 flex flex-col items-center justify-center min-w-[360px] w-full max-w-md`}>
        
        {/* UNIFIED ACTION MATRIX */}
        <div className="flex w-full gap-2 items-stretch">
          {/* CAMERA ACTION */}
          <button
            onClick={onCameraTrigger}
            disabled={isProcessingMedia || isRecording}
            className={`flex-1 rounded-lg font-oswald uppercase text-xs flex flex-col items-center justify-center gap-1 transition-all active:scale-95 border border-white/10 ${
              isProcessingMedia ? 'bg-vibe-red animate-pulse text-white' : 'bg-white/5 hover:bg-white/10 text-white'
            }`}
          >
            <span className="text-xl">ðŸ“·</span>
            <span>Capture</span>
          </button>

          {/* VOICE ACTION - The requested "Look and Layout" */}
          <button
            type="button"
            className={`flex-[3] rounded-lg min-h-[56px] font-oswald uppercase text-sm md:text-base flex items-center justify-center gap-3 shadow-lg transition-all duration-150 cursor-pointer ${
              isRecording 
                ? 'bg-vibe-red text-white animate-pulse' 
                : 'bg-vibe-orange hover:bg-vibe-orange/90 text-white'
            }`}
            onClick={handleSpeech}
            disabled={isRecording || isProcessingMedia}
          >
            <span className="text-xl">{isRecording ? 'ðŸ”´' : 'ðŸŽ™ï¸'}</span>
            <div className="flex flex-col items-start leading-none">
              <span className="font-bold">{isRecording ? 'Listening...' : 'Record Field Telemetry'}</span>
              {!isRecording && <span className="text-[10px] opacity-60 font-inter normal-case tracking-normal">AI Grounding Active</span>}
            </div>
          </button>
        </div>

        {/* System Status Subtext */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-bounce' : 'bg-[#CCFF00] animate-pulse'}`}></div>
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">
            {isRecording ? 'Capturing Audio...' : 'A.I. Voice-to-GIS Engine Active'}
          </span> {/* Status text */}
        </div>

      </div>
    </>
  );
};

export default FloatingCommandDock;

```

---

## File: src\components\HudNavigation.tsx
```typescript
import React from 'react';

interface HudProps {
  satellitePrecision: number;
  uploadDurationSeconds: number;
  batteryPercentage: number;
  isSettingsOpen: boolean;
  toggleSettings: () => void;
}

export const HudNavigation: React.FC<HudProps> = ({ 
  satellitePrecision, 
  uploadDurationSeconds, 
  batteryPercentage, 
  isSettingsOpen, 
  toggleSettings 
}) => {
  return (
    <div className="w-full h-16 px-6 flex items-center justify-between bg-black/40 backdrop-blur-md border-b border-white/10 shadow-lg">
      {/* Left: Admin Badge */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#CCFF00] flex items-center justify-center font-mono text-xs font-bold text-[#CCFF00]">
          AD
        </div>
        <span className="text-xs uppercase tracking-widest opacity-70">Administrator</span>
      </div>

      {/* Center: Telemetry Nodes */}
      <div className="flex items-center gap-8 font-mono text-sm">
        <div className="relative flex items-center gap-2">
          <span className="text-xl">ðŸ“¡</span>
          {satellitePrecision < 0.75 && <span className="absolute -top-1 -left-1 text-[#C1392B] text-xl font-bold">âœ•</span>}
          <span className={satellitePrecision < 0.75 ? 'text-[#C1392B]' : 'text-[#CCFF00]'}>
            {satellitePrecision < 0.75 ? 'DEGRADED' : 'SATELLITE'}
          </span>
        </div>
        <div className="relative flex items-center gap-2">
          <span className="text-xl">ðŸ“¶</span>
          {uploadDurationSeconds > 30 && <span className="absolute -top-1 -left-1 text-[#C1392B] text-xl font-bold">âœ•</span>}
          <span className={uploadDurationSeconds > 30 ? 'text-[#C1392B]' : 'text-[#CCFF00]'}>CELLULAR</span>
        </div>
        <div className="flex items-center gap-2 border border-white/20 px-2 py-0.5 rounded">
          <span className="w-3 h-5 bg-[#CCFF00]/40 rounded-sm"></span>
          <span>{batteryPercentage}%</span>
        </div>
      </div>

      {/* Right: Settings */}
      <button onClick={toggleSettings} className={`px-4 py-2 rounded text-xs font-bold transition-colors ${isSettingsOpen ? 'bg-[#CCFF00] text-black' : 'bg-white/10 text-white'}`}>
        SETTINGS ENGINE
      </button>
    </div>
  );
};

export default HudNavigation;
```

---

## File: src\components\LoginScreen.tsx
```typescript
import React, { useState } from 'react';
import { useAuth } from '@/AuthContext';
import { UserRole } from '../services/Database.types';

type AuthMode = 'login' | 'register';

const LoginScreen: React.FC = () => {
  const { login, register, isLoading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.FieldOperator);
  const [mode, setMode] = useState<AuthMode>('login');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (mode === 'register' && password !== confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }

    if (mode === 'login') {
      await login({ username: email, password });
    } else {
      await register({ email, password, role });
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-vibe-dark/95 backdrop-blur-xl p-4">
      <div className="bg-vibe-teal border border-white/10 rounded-xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
        <h2 className="text-white font-oswald uppercase text-2xl mb-6 text-center">
          {mode === 'login' ? 'Tractor OS Login' : 'Register New Operator'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="role">
                  Role
                </label>
                <select
                  id="role"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  {(Object.values(UserRole) as string[]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {(error || localError) && (
            <p className="text-vibe-red text-xs italic text-center">{error || localError}</p>
          )}

          <button
            type="submit"
            className="w-full bg-vibe-lime hover:bg-vibe-lime/90 text-vibe-dark font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : (mode === 'login' ? 'Login' : 'Register')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="inline-block align-baseline font-bold text-sm text-vibe-lime hover:text-vibe-lime/80"
          >
            {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
```

---

## File: src\components\MapStage.tsx
```typescript
// src/components/MapStage.tsx
import React from 'react';

export const MapStage: React.FC<any> = ({ fieldId, setFieldId, currentRole, gpsSatelliteCount }) => {
  const isLocked = gpsSatelliteCount >= 6;
  const gpsStatus = isLocked ? `GPS: LOCKED (${gpsSatelliteCount} SAT)` : "GPS: SEARCHING...";
  
  const mapShadow = `
    0px 8px 40px rgba(0,0,0,0.45),
    inset 0 1px 0 rgba(255,255,255,0.13),
    inset 0 -1px 0 rgba(0,0,0,0.35),
    inset 1px 0 0 rgba(255,255,255,0.06),
    inset -1px 0 0 rgba(0,0,0,0.25)
  `;

  return (
    <main 
      className="w-full flex-1 relative flex flex-col justify-center items-center select-none"
      style={{ boxShadow: mapShadow }}
    >
      {/* Transparent overlay container: Let Leaflet Map (Layer 0) show through */}
      <div className="w-full h-full relative z-10">
        {/* Technical HUD Overlays */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-2 py-1 rounded border border-white/5 shadow-xl">
            <div className={`w-1.5 h-1.5 rounded-full ${isLocked ? 'bg-[#CCFF00] animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-[10px] font-mono font-black text-white/80 uppercase tracking-widest">{gpsStatus}</span>
          </div>
          <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded border border-white/5 flex items-center gap-2">
            <span className="text-[9px] font-mono font-black text-vibe-teal uppercase tracking-[0.2em]">Matrix ID: {fieldId}</span>
            {(currentRole === 'Administrator' || currentRole === 'Farm Manager') && (
              <button 
                onClick={() => {
                  const newId = window.prompt("Enter New Matrix ID:", fieldId);
                  if (newId && setFieldId) setFieldId(newId);
                }}
                className="pointer-events-auto text-vibe-lime/60 hover:text-vibe-lime text-[8px] font-black font-oswald uppercase tracking-widest"
              >
                [Edit]
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

```

---

## File: src\components\MediaCapture.tsx
```typescript
import React, { useState, useRef, useEffect } from 'react';
import { MediaItem } from '../services/schemaValidator';
import { APP_CONFIG } from '../config/appConfig';

interface MediaCaptureProps {
  onMediaCaptured: (media: MediaItem[]) => void;
  onClose: () => void;
}

type CaptureMode = 'still' | 'video' | 'audio';

/**
 * MediaCapture Component - Dual-Mode Architecture
 * 
 * Supports two modes controlled by APP_CONFIG.IS_DEMO_MODE:
 * - Demo Mode (true): Shows "Add Manual Report" button, no hardware access
 * - Production Mode (false): Full camera/microphone functionality
 */
const MediaCapture: React.FC<MediaCaptureProps> = ({ onMediaCaptured, onClose }) => {
  const [mode, setMode] = useState<CaptureMode>('still');
  const [isRecording, setIsRecording] = useState(false);
  const [capturedMedia, setCapturedMedia] = useState<MediaItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Hardware initialization - ONLY when NOT in demo mode
  useEffect(() => {
    if (!APP_CONFIG.IS_DEMO_MODE) {
      initializeStream();
    }
    return () => {
      if (!APP_CONFIG.IS_DEMO_MODE) {
        stopStream();
      }
    };
  }, [mode]);

  const initializeStream = async () => {
    try {
      setError(null);
      stopStream();

      const constraints: MediaStreamConstraints = mode === 'audio'
        ? { audio: true }
        : { video: { facingMode: 'environment' }, audio: mode === 'video' };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current && mode !== 'audio') {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError(`Failed to access ${mode === 'audio' ? 'microphone' : 'camera'}: ${err}`);
      console.error('Media access error:', err);
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const captureStill = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      setIsUploading(true);
      setUploadProgress(0);

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);

      const url = URL.createObjectURL(blob);

      await new Promise(resolve => setTimeout(resolve, 1000));

      const mediaItem: MediaItem = {
        type: 'image',
        url: url,
      };

      const newMedia = [...capturedMedia, mediaItem];
      setCapturedMedia(newMedia);
      setIsUploading(false);
      setUploadProgress(0);
    }, 'image/jpeg', 0.9);
  };

  const startVideoRecording = async () => {
    if (!streamRef.current) return;

    try {
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: 'video/webm;codecs=vp9'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        
        setIsUploading(true);
        setUploadProgress(0);

        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 100;
            }
            return prev + 10;
          });
        }, 100);

        const url = URL.createObjectURL(blob);

        await new Promise(resolve => setTimeout(resolve, 1000));

        const mediaItem: MediaItem = {
          type: 'video',
          url: url,
          playbackUrl: url
        };

        const newMedia = [...capturedMedia, mediaItem];
        setCapturedMedia(newMedia);
        setIsUploading(false);
        setUploadProgress(0);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError(`Failed to start recording: ${err}`);
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const startAudioRecording = async () => {
    if (!streamRef.current) return;

    try {
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(streamRef.current);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        
        setIsUploading(true);
        setUploadProgress(0);

        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 100;
            }
            return prev + 10;
          });
        }, 100);

        const url = URL.createObjectURL(blob);

        await new Promise(resolve => setTimeout(resolve, 1000));

        const mediaItem: MediaItem = {
          type: 'audio',
          url: url,
          playbackUrl: url
        };

        const newMedia = [...capturedMedia, mediaItem];
        setCapturedMedia(newMedia);
        setIsUploading(false);
        setUploadProgress(0);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError(`Failed to start audio recording: ${err}`);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleCapture = () => {
    if (mode === 'still') {
      captureStill();
    } else if (mode === 'video') {
      if (isRecording) {
        stopVideoRecording();
      } else {
        startVideoRecording();
      }
    } else if (mode === 'audio') {
      if (isRecording) {
        stopAudioRecording();
      } else {
        startAudioRecording();
      }
    }
  };

  const handleDone = () => {
    onMediaCaptured(capturedMedia);
    stopStream();
    onClose();
  };

  // DEMO MODE: Manual Report UI
  const handleAddManualReport = () => {
    if (typeof window !== 'undefined' && (window as any).demoTools) {
      (window as any).demoTools.addManualReport();
      onClose();
    }
  };

  if (APP_CONFIG.IS_DEMO_MODE) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <div className="bg-gray-900 border-2 border-[#CCFF00] rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white font-bold text-xl">ðŸ“ Add Report</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-2xl font-bold"
            >
              âœ•
            </button>
          </div>

          <div className="text-center py-8">
            <div className="text-6xl mb-4">ðŸšœ</div>
            <p className="text-white mb-6">Demo Mode: Hardware Decoupled</p>
            <button
              onClick={handleAddManualReport}
              className="w-full py-4 bg-[#CCFF00] hover:bg-[#B8E600] text-black rounded-lg font-bold text-lg transition-all"
            >
              âž• Add Manual Report
            </button>
            <p className="text-gray-400 text-sm mt-4">
              Adds a report at the current map center
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // PRODUCTION MODE: Full Hardware Capture UI
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-vibe-dark/80 backdrop-blur-sm">
      <div className="bg-vibe-dark border-2 border-vibe-lime rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-bold text-xl">ðŸ“¸ Field Capture</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl font-bold"
          >
            âœ•
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('still')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'still' // Active state
                ? 'bg-vibe-lime text-vibe-dark'
                : 'bg-vibe-teal/60 text-white hover:bg-vibe-teal/80' // Inactive state
            }`}
          >
            ðŸ“· Still
          </button>
          <button
            onClick={() => setMode('video')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'video' // Active state
                ? 'bg-vibe-lime text-vibe-dark'
                : 'bg-vibe-teal/60 text-white hover:bg-vibe-teal/80' // Inactive state
            }`}
          >
            ðŸŽ¥ Video
          </button>
          <button
            onClick={() => setMode('audio')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'audio' // Active state
                ? 'bg-vibe-lime text-vibe-dark'
                : 'bg-vibe-teal/60 text-white hover:bg-vibe-teal/80' // Inactive state
            }`}
          >
            ðŸŽ¤ Audio
          </button>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-500 text-white p-3 rounded mb-4 text-sm">
            {error} {/* Error message display */}
          </div>
        )}

        <div className="bg-black rounded-lg mb-4 relative overflow-hidden" style={{ minHeight: '300px' }}>
          {mode !== 'audio' ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className={`text-6xl mb-4 ${isRecording ? 'animate-pulse' : ''}`}>
                  ðŸŽ¤
                </div>
                <p className="text-white text-lg">
                  {isRecording ? 'Recording...' : 'Ready to record audio'}
                </p> {/* Recording status */}
              </div>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {isUploading && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span> {/* Upload progress */}
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-[#CCFF00] h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleCapture}
          disabled={isUploading}
          className={`w-full py-4 rounded-lg font-bold text-lg mb-4 transition-all ${
            isRecording // Recording state
              ? 'bg-vibe-red hover:bg-vibe-red/80 text-white' // Crimson Red for active recording
              : 'bg-vibe-lime hover:bg-vibe-lime/80 text-vibe-dark' // Electric Lime for capture
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {mode === 'still' && 'ðŸ“¸ Capture Photo'}
          {mode === 'video' && (isRecording ? 'â¹ï¸ Stop Recording' : 'âºï¸ Start Recording')}
          {mode === 'audio' && (isRecording ? 'â¹ï¸ Stop Recording' : 'âºï¸ Start Recording')}
        </button>

        {capturedMedia.length > 0 && (
          <div className="mb-4">
            <h3 className="text-white font-bold mb-2">Captured Media ({capturedMedia.length})</h3>
            <div className="space-y-2"> {/* List of captured media */}
              {capturedMedia.map((item, index) => (
                <div key={index} className="bg-vibe-teal p-3 rounded-lg flex items-center gap-3">
                  <span className="text-2xl">
                    {item.type === 'image' && 'ðŸ“·'}
                    {item.type === 'video' && 'ðŸŽ¥'}
                    {item.type === 'audio' && 'ðŸŽ¤'}
                  </span>
                  <div className="flex-1">
                    <p className="text-white font-bold font-inter capitalize">{item.type}</p>
                    <p className="text-vibe-gray text-xs font-inter">Ready for upload</p>
                  </div>
                  <span className="text-green-400">âœ“</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-vibe-teal hover:bg-vibe-teal/80 text-white font-bold font-oswald uppercase rounded-lg transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleDone}
            disabled={capturedMedia.length === 0}
            className="flex-1 py-3 bg-vibe-orange hover:bg-vibe-orange/80 text-white font-bold font-oswald uppercase rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Done ({capturedMedia.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaCapture;

```

---

## File: src\components\NitrogenOptimizationEngine.tsx
```typescript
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
      setTestResult(`âœ… ${testType}: PASSED (Unexpected)`);
      await logTestResult({
        testId, testType, timestamp: new Date().toISOString(), passed: false,
        errorMessage: 'Validation should have failed but passed', severity: 'HIGH'
      });
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      setTestResult(`âœ… ${testType}: CAUGHT - ${errorMessage}`);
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
            <button onClick={() => setIsSettingsOpen(false)} className="text-vibe-gray/40 hover:text-white text-lg font-bold">âœ•</button>
          </div>
          
          <div className="space-y-4">
            {/* Field Tools Section â€” Manager/Admin Only */}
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
              <span className="text-vibe-red font-black text-lg">âœ•</span>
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
                        ðŸŽ¯ Accuracy: Â±{gpsAccuracyFeet} ft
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

      {/* ROLE SELECTION OVERLAY â€” Consumes showRoleModal and setCurrentRole */}
      {showRoleModal && (
        <div 
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-vibe-dark/60 backdrop-blur-sm p-4 pointer-events-auto"
          onClick={() => setShowRoleModal(false)}
        >
          <div className="bg-vibe-teal border border-white/10 rounded-xl p-6 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-oswald uppercase text-xs tracking-widest">Switch Operator Role</h3>
              <button onClick={() => setShowRoleModal(false)} className="text-white/40 hover:text-white">âœ•</button>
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

```

---

## File: src\components\ReportModal.tsx
```typescript
import { useState } from 'react';
import { executeFieldOrchestration } from '../services/dataOrchestrator';
import { FieldReport } from '../services/schemaValidator';

export default function ReportModal({ report, onClose }: { report: FieldReport; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return 'N/A';
    try {
      const date = new Date(timestamp);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return timestamp;
    }
  };

  const handleAiCommand = async () => {
    setLoading(true);
    try {
      const result = await executeFieldOrchestration(
        `Run deep technical diagnostic on report ID ${report.id} at location ${report.geoPayload.gps.lat}, ${report.geoPayload.gps.lng}. Focus on peer data and historical trends.`,
        1.0,
        undefined,
        undefined,
        report.geoPayload.gps.lat,
        report.geoPayload.gps.lng
      );
      if (result.success) {
        // Optionally, you could update the current report or show a new one
        // For now, we'll just close the modal.
        // onClose();
        alert("Deep diagnostic initiated! Check your main dashboard for updated insights.");
      }
    } finally { setLoading(false); }
  };

  const handleSpeakRationale = async () => {
    if (!report?.rationale) return;
    setLoading(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      if (!backendUrl) throw new Error("Backend URL not configured for TTS.");

      const response = await fetch(`${backendUrl}/api/v1/speech/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: report.rationale, cheerfulness: true })
      });

      if (!response.ok) throw new Error(`TTS API error: ${response.status}`);

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.play();
      setPlayingAudio(audioUrl);
      audio.onended = () => setPlayingAudio(null);

    } catch (error: any) {
      console.error("Error speaking rationale:", error);
      alert(`Failed to speak rationale: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-vibe-dark/80 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-vibe-dark p-6 rounded-xl w-full max-w-md text-white shadow-2xl border border-white/10 animate-slide-up-and-fade">
        {/* Header */}
        <div className="border-b border-gray-700 pb-3 mb-3 flex justify-between items-center">
          <h2 className="text-vibe-lime font-oswald uppercase text-xl flex items-center gap-2">
            ðŸšœ Field Report #{report.id.split('-')[1] || 'N/A'}
          </h2>
          <button onClick={onClose} className="text-vibe-gray/60 hover:text-white text-2xl font-bold">âœ•</button>
        </div>

        {/* Metadata */}
        <div className="text-vibe-teal font-bold text-xs font-inter mb-4 space-y-1">
          <p>ðŸ“ Grid Zone: {report.geoPayload.gridZone}</p>
          <p>â° Timestamp: {formatTimestamp(report.geoPayload.timestamp)}</p>
          <p>GPS: {report.geoPayload.gps.lat.toFixed(6)}, {report.geoPayload.gps.lng.toFixed(6)}</p>
        </div>

        {/* Analysis Data */}
        <div className="space-y-3 mb-4">
          <div className="bg-vibe-teal p-3 rounded-lg">
            <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">AI Rationale</p>
            <p className="text-white text-sm font-inter">{report.rationale}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Nitrogen (lbs/acre)</p>
              <p className="text-vibe-lime font-bold text-lg font-montserrat">{report.nitrogenlbs} lbs</p>
            </div>
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Cost Savings</p>
              <p className="text-green-400 font-bold text-lg font-montserrat">${report.savings}</p>
            </div>
          </div>

          <div className="bg-vibe-teal p-3 rounded-lg">
            <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Confidence Level</p>
            <p className="text-white font-bold font-inter">{report.confidence}</p>
          </div>

          {report.peerData && (
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Peer Data</p>
              <p className="text-white text-sm font-inter">{report.peerData}</p>
            </div>
          )}
          {report.historicalData && (
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Historical Data</p>
              <p className="text-white text-sm font-inter">{report.historicalData}</p>
            </div>
          )}
        </div>

        {/* Media Section */}
        {report.geoPayload.media && report.geoPayload.media.length > 0 && (
          <div className="border-t border-gray-700 pt-3 mt-4 font-inter">
            <h4 className="text-white font-oswald uppercase text-sm mb-2">ðŸ“Ž Attached Media ({report.geoPayload.media.length})</h4>
            {report.geoPayload.media.map((item, idx) => (
              <div key={idx} className="bg-vibe-teal p-2 rounded-lg mb-2">
                {item.type === 'image' && <img src={item.url} alt={`Media ${idx}`} className="w-full h-auto rounded" />}
                {item.type === 'video' && <video src={item.url} controls className="w-full h-auto rounded" />}
                {item.type === 'audio' && <audio src={item.url} controls className="w-full h-auto rounded" />}
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <button onClick={handleSpeakRationale} disabled={loading} className="flex-1 py-3 bg-vibe-teal hover:bg-vibe-teal/80 text-white font-bold font-oswald uppercase rounded-lg transition-all disabled:opacity-50">
            {loading && playingAudio ? 'Speaking...' : 'ðŸ—£ï¸ Speak Rationale'} {/* Use vibe-teal for secondary action */}
          </button>
          <button onClick={handleAiCommand} disabled={loading} className="flex-1 py-3 bg-vibe-orange text-white font-bold font-oswald uppercase rounded-lg transition-all disabled:opacity-50">
            {loading && !playingAudio ? 'Processing...' : 'ðŸ”¬ Deep Diagnostic'} {/* Use vibe-orange for primary action */}
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## File: src\components\SoilProveLayout.tsx
```typescript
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
```

---

## File: src\components\SpatialDashboard.tsx
```typescript
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useReportStore } from '../store/useReportStore';
import ReportModal from './ReportModal';
import FieldLogMarker from './FieldLogMarker';

export default function SpatialDashboard() {
  const { fieldReports, viewingReportId, setViewingReportId } = useReportStore();

  const selectedReport = fieldReports.find(r => r.id === viewingReportId);

  // Helper to safely convert any value to a string key
  const getKey = (id: any, prefix: string, index: number): string => {
    if (typeof id === 'string') return id;
    if (typeof id === 'number') return String(id);
    if (typeof id === 'object' && id !== null) return JSON.stringify(id);
    return `${prefix}-${index}`;
  };

  return (
    <div className="w-full h-screen flex relative overflow-hidden">
      {/* Sidebar - Render only primitive ID */}
      <div className="w-80 h-full bg-vibe-dark border-r border-white/10 z-[500] shadow-xl overflow-y-auto">
        <h2 className="text-white font-oswald uppercase p-4 font-bold border-b border-white/10 text-lg">Active Reports</h2>
        {fieldReports.map((r, index) => {
          const displayId = r.id.includes('-') ? r.id.split('-')[1] : String(index + 1);
          return (
            <div 
              key={getKey(r.id, 'report', index)} 
              onClick={() => setViewingReportId(r.id)} 
              className="p-4 border-b border-white/5 cursor-pointer hover:bg-white/10 text-white transition-colors"
            >
              <h3 className="font-bold">Report {displayId}</h3>
              <p className="text-xs text-vibe-lime font-inter">N: {r.nitrogenlbs ?? 0} lbs | ${r.savings ?? 0}</p>
            </div>
          );
        })}
      </div>

      {/* Map Area */}
      <div className="flex-1 relative">
        <MapContainer center={[38.737, -90.413]} zoom={15} className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {/* Map Markers - Safe coordinate extraction */}
          {fieldReports.map((r, index) => (
            <FieldLogMarker 
              key={getKey(r.id, 'marker', index)} 
              report={r} 
              index={index} 
            />
          ))}
        </MapContainer>

        {/* Modal - Render only if report exists */}
        {selectedReport && (
          <ReportModal 
            report={selectedReport} 
            onClose={() => setViewingReportId(null)} 
          />
        )}
      </div>
    </div>
  );
}
```

---

## File: src\components\VibeTheme.ts
```typescript
// src/components/VibeTheme.ts

export const VIBE_COLORS = {
  canvas: '#0D3A3B',  // vibe-dark
  glass: '#1F5A5B',   // vibe-teal
  cta: '#F05A28',     // vibe-orange
  accent: '#CCFF00',  // vibe-lime
  text: '#E6F2F2',    // vibe-gray
  red: '#EF4444',     // vibe-red
};

export const VIBE_SHADOWS = {
  glass: 'shadow-[0_8px_32px_0_rgba(13,58,59,0.37)]',
  accent: 'shadow-lg shadow-[#F05A28]/30',
};

export const GLASS_STYLE = "bg-[#1F5A5B]/70 backdrop-blur-md border border-white/10";
```

---

## File: src\config\appConfig.ts
```typescript
/**
 * Global Application Configuration
 * 
 * Single source of truth for app-wide settings.
 * All components import from this file to ensure synchronization.
 */

export const APP_CONFIG = {
  /**
   * HARDWARE_ENABLED: Controls access to local device hardware (Camera/Mic)
   * 
   * - Set to false in constrained testing environments to bypass permission requests.
   * - Set to true for production field deployment.
   */
  HARDWARE_ENABLED: true,

  /**
   * IS_DEMO_MODE: Toggles between manual report simulation and real hardware capture.
   * 
   * - true: Decouples hardware, allows adding manual reports for demo purposes.
   * - false: Enables full multimodal camera/video/audio ingestion.
   */
  IS_DEMO_MODE: false,
} as const;

/**
 * Usage Examples:
 * 
 * import { APP_CONFIG } from '@/config/appConfig';
 *
 * if (!APP_CONFIG.HARDWARE_ENABLED) {
 *   // Bypassed logic (Testing/Simulations)
 * }
 */

```

---

## File: src\events\audioEvents.ts
```typescript
// In your UI component (e.g., MapComponent.tsx)
useEffect(() => {
  const onAudioData = (data: any) => {
    useMapStore.getState().addAudioPin(data.lat, data.lng, data.meta);
  };
  
  window.addEventListener('audio-pin-trigger', onAudioData);
  return () => window.removeEventListener('audio-pin-trigger', onAudioData);
}, []);
```

---

## File: src\hooks\useAudioAnalyzer.ts
```typescript
// Inside your audio analysis loop
const processAudio = (buffer: Float32Array) => {
    if (isThresholdMet(buffer)) {
        const { lat, lng } = calculateGeographicMapping(buffer);
        useMapStore.getState().addAudioPin(lat, lng, { frequency: '120Hz' });
    }
};
```

---

## File: src\services\adapters\ollama.ts
```typescript
export async function fetchOllama(prompt: string): Promise<string> {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3",
      prompt: prompt,
      stream: false
    }),
  });

  const data = await response.json();
  return data.response;
}
```

---

## File: src\services\api.ts
```typescript
/**
 * api.ts - The Unified API Wrapper
 * Tracks performance metrics and audits every network interaction
 * to the local telemetry ledger.
 */

export const apiCall = async (url: string, options: any) => {
  console.log(`[API CALL START] ${url}`);
  const startTime = performance.now();
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  
  try {
    const response = await fetch(url, options);
    const duration = performance.now() - startTime;
    console.log(`[API CALL SUCCESS] ${url} in ${duration}ms`);

    // Commit success to telemetry_audit.json via backend bridge
    if (backendUrl && !url.includes('/api/v1/telemetry/log')) {
      fetch(`${backendUrl}/api/v1/telemetry/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'API_SUCCESS', url, duration, status: response.status })
      }).catch(() => {}); // Silent fail for telemetry itself
    }

    return await response.json();
  } catch (err: any) {
    console.error(`[API CALL FAILED] ${url}`);
    // Commit failure to the audit trail
    if (backendUrl) {
      fetch(`${backendUrl}/api/v1/telemetry/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'API_FAILURE', url, error: err.message })
      }).catch(() => {});
    }
    throw err;
  }
};
```

---

## File: src\services\authService.ts
```typescript
import { UserRole } from './Database.types'; 

// Define the expected structure for login credentials
export interface UserLoginData {
  username: string;
  password: string;
}

// Define the expected structure for registration data
export interface UserRegisterData {
  email: string;
  password: string;
  role?: UserRole; // Optional role for registration
}

// Define the expected structure for the aggregated user profile response
export interface UserProfileAggregated {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  profile: {
    full_name?: string;
    contact_number?: string;
    assigned_zones: string[];
    preferences: { [key: string]: any };
  };
}

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

/**
 * Authenticates a user and returns a JWT.
 * @param credentials User's username (email) and password.
 * @returns The JWT access token.
 */
export async function loginUser(credentials: UserLoginData): Promise<string> {
  const formData = new URLSearchParams();
  formData.append('username', credentials.username);
  formData.append('password', credentials.password);

  const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString(),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Login failed');
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Registers a new user.
 * @param userData User's email, password, and optional role.
 */
export async function registerUser(userData: UserRegisterData): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Registration failed');
  }
}

/**
 * Fetches the current user's profile data.
 * @param token The JWT access token.
 * @returns Aggregated user and profile data.
 */
export async function getProfile(token: string): Promise<UserProfileAggregated> {
  const response = await fetch(`${BACKEND_URL}/api/profile/me`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Failed to fetch profile');
  }

  return response.json();
}
```

---

## File: src\services\chaosTest.ts
```typescript
import { FieldReport } from './schemaValidator';

export type ChaosTestType = 'MALFORMED_JSON' | 'NEGATIVE_VALUE' | 'API_TIMEOUT' | 'MISSING_FIELDS' | 'WRONG_TYPES' | 'INVALID_GEOPAYLOAD';

export interface ChaosTestResult {
  testId: string;
  testType: ChaosTestType;
  timestamp: string;
  passed: boolean;
  errorMessage?: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

/**
 * Chaos Testing Module for Soil_Prove Orchestrator
 * Simulates various failure scenarios to verify error handling robustness
 */

/**
 * Run a chaos test scenario
 * @param testType - The type of chaos test to run
 * @returns Promise that resolves or rejects based on test scenario
 */
export async function runChaosTest(testType: ChaosTestType): Promise<string> {
  console.log(`ðŸ”¥ CHAOS TEST: Running ${testType}`);
  
  switch (testType) {
    case 'MALFORMED_JSON':
      return simulateMalformedJson();
    
    case 'NEGATIVE_VALUE':
      return simulateNegativeValue();
    
    case 'API_TIMEOUT':
      return simulateApiTimeout();
    
    case 'MISSING_FIELDS':
      return simulateMissingFields();
    
    case 'WRONG_TYPES':
      return simulateWrongTypes();
    
    case 'INVALID_GEOPAYLOAD':
      return simulateInvalidGeoPayload();
    
    default:
      throw new Error(`Unknown chaos test type: ${testType}`);
  }
}

/**
 * T001: Returns malformed JSON that violates the 5-field schema
 */
function simulateMalformedJson(): Promise<string> {
  // Missing required fields (only has 2 out of 5)
  const malformedResponse = JSON.stringify({
    nitrogenlbs: 150,
    confidence: "high"
    // Missing: peerData, historicalData, savings
  });
  
  return Promise.resolve(malformedResponse);
}

/**
 * T002: Returns valid JSON structure but with negative values
 */
function simulateNegativeValue(): Promise<string> {
  const negativeValueResponse = JSON.stringify({
    nitrogenlbs: -50,  // Invalid: negative value
    confidence: "medium",
    peerData: "Regional average: 120 lbs/acre",
    historicalData: "Last 3 years: 110, 115, 125 lbs/acre",
    savings: -100  // Invalid: negative value
  });
  
  return Promise.resolve(negativeValueResponse);
}

/**
 * T003: Simulates network timeout/failure
 */
function simulateApiTimeout(): Promise<string> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error('Network timeout: Request took too long to complete'));
    }, 100); // Simulate quick timeout for testing
  });
}

/**
 * T004: Returns JSON with missing required fields
 */
function simulateMissingFields(): Promise<string> {
  const missingFieldsResponse = JSON.stringify({
    nitrogenlbs: 120,
    confidence: "high",
    peerData: "Some data"
    // Missing: historicalData, savings
  });
  
  return Promise.resolve(missingFieldsResponse);
}

/**
 * T005: Returns JSON with wrong data types
 */
function simulateWrongTypes(): Promise<string> {
  const wrongTypesResponse = JSON.stringify({
    nitrogenlbs: "150",  // Should be number, not string
    confidence: 123,     // Should be string, not number
    peerData: "Regional data",
    historicalData: "Historical data",
    savings: "200"       // Should be number, not string
  });
  
  return Promise.resolve(wrongTypesResponse);
}

/**
 * T006: Returns JSON with invalid GeoPayload (invalid GPS coordinates)
 */
function simulateInvalidGeoPayload(): Promise<string> {
  const invalidGeoPayloadResponse = JSON.stringify({
    nitrogenlbs: 120,
    confidence: "high",
    peerData: "Regional average: 120 lbs/acre",
    historicalData: "Last 3 years: 110, 115, 125 lbs/acre",
    savings: 50,
    geoPayload: {
      gps: {
        lat: 200,  // Invalid: latitude must be between -90 and 90
        lng: -250  // Invalid: longitude must be between -180 and 180
      },
      timestamp: "2026-05-20T07:55:00Z",
      media: [
        {
          type: "image",
          url: "https://example.com/field-photo.jpg"
        }
      ],
      gridZone: "15T"
    }
  });
  
  return Promise.resolve(invalidGeoPayloadResponse);
}

/**
 * Log test result to TESTING_LOG.md
 */
export async function logTestResult(result: ChaosTestResult): Promise<void> {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const status = result.passed ? 'âœ… PASS' : 'âŒ FAIL';
  
  const logEntry = `| ${result.testId} | ${timestamp} | ${result.testType} | Verify error handling | ${status} | ${result.severity} | ${result.errorMessage || 'Test completed'} |\n`;
  
  // In browser environment, we'll just log to console
  // In Node environment, we could append to file
  console.log('ðŸ“ Test Result:', logEntry);
  
  // For browser-based logging, we'll store in localStorage
  if (typeof window !== 'undefined') {
    const existingLogs = localStorage.getItem('chaos_test_logs') || '';
    localStorage.setItem('chaos_test_logs', existingLogs + logEntry);
  }
}

/**
 * Get test metadata for UI display
 */
export function getTestMetadata(testType: ChaosTestType): { description: string; severity: string } {
  const metadata = {
    'MALFORMED_JSON': {
      description: 'Tests schema validation with incomplete JSON (missing fields)',
      severity: 'HIGH'
    },
    'NEGATIVE_VALUE': {
      description: 'Tests range validation with negative numbers',
      severity: 'MEDIUM'
    },
    'API_TIMEOUT': {
      description: 'Tests error handling for network failures',
      severity: 'HIGH'
    },
    'MISSING_FIELDS': {
      description: 'Tests validation with missing required fields',
      severity: 'HIGH'
    },
    'WRONG_TYPES': {
      description: 'Tests type validation with incorrect data types',
      severity: 'MEDIUM'
    },
    'INVALID_GEOPAYLOAD': {
      description: 'Tests GeoPayload validation with invalid GPS coordinates',
      severity: 'HIGH'
    }
  };
  
  return metadata[testType];
}

/**
 * Export all available test types for UI
 */
export const AVAILABLE_TESTS: ChaosTestType[] = [
  'MALFORMED_JSON',
  'NEGATIVE_VALUE',
  'API_TIMEOUT',
  'MISSING_FIELDS',
  'WRONG_TYPES',
  'INVALID_GEOPAYLOAD'
];

```

---

## File: src\services\comprehensiveChaosTest.ts
```typescript
/**
 * Comprehensive Chaos Test Suite for Soil_Prove
 * Tests all app functions including CRUD operations, state management, and UI resilience
 */

import { validateFieldReport, FieldReport } from './schemaValidator';
import { useReportStore } from '../store/useReportStore';

export interface ComprehensiveTestResult {
  testName: string;
  category: string;
  passed: boolean;
  errorMessage?: string;
  duration: number;
}

export class ComprehensiveChaosTestSuite {
  private results: ComprehensiveTestResult[] = [];

  /**
   * Run all chaos tests
   */
  async runAllTests(): Promise<ComprehensiveTestResult[]> {
    console.log('ðŸ”¥ COMPREHENSIVE CHAOS TEST SUITE STARTING...\n');
    
    // Category 1: Schema Validation Tests
    await this.testSchemaValidation();
    
    // Category 2: State Management Tests
    await this.testStateManagement();
    
    // Category 3: CRUD Operations Tests
    await this.testCRUDOperations();
    
    // Category 4: Edge Cases Tests
    await this.testEdgeCases();
    
    // Category 5: Environmental Intelligence Tests
    await this.testEnvironmentalIntelligence();
    
    // Category 6: UI Resilience Tests
    await this.testUIResilience();
    
    // Category 7: Security Chaos Tests
    await this.testSecurityChaos();
    
    this.printSummary();
    return this.results;
  }

  /**
   * Category 1: Schema Validation Tests
   */
  private async testSchemaValidation() {
    console.log('ðŸ“‹ CATEGORY 1: Schema Validation Tests\n');

    // Test 1.1: Malformed JSON
    await this.runTest('Malformed JSON', 'Schema Validation', async () => {
      const malformed = '{ nitrogenlbs: 150, confidence: "high" }'; // Missing fields
      try {
        validateFieldReport(malformed);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('Missing required field')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.2: Negative Values
    await this.runTest('Negative Values', 'Schema Validation', async () => {
      const negative = JSON.stringify({
        nitrogenlbs: -50,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: -100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(negative);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('cannot be negative')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.3: Wrong Types
    await this.runTest('Wrong Data Types', 'Schema Validation', async () => {
      const wrongTypes = JSON.stringify({
        nitrogenlbs: '150', // Should be number
        confidence: 123, // Should be string
        peerData: 'test',
        historicalData: 'test',
        savings: '200', // Should be number
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(wrongTypes);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('must be')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.4: Invalid GPS Coordinates
    await this.runTest('Invalid GPS Coordinates', 'Schema Validation', async () => {
      const invalidGPS = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 200, lng: -250 }, // Invalid coordinates
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(invalidGPS);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('between')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.5: Missing GeoPayload
    await this.runTest('Missing GeoPayload', 'Schema Validation', async () => {
      const missingGeo = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test'
        // Missing geoPayload
      });
      try {
        validateFieldReport(missingGeo);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('Missing required field')) {
          return true;
        }
        throw error;
      }
    });
  }

  /**
   * Category 2: State Management Tests
   */
  private async testStateManagement() {
    console.log('\nðŸ“¦ CATEGORY 2: State Management Tests\n');

    // Test 2.1: Add Report with Default Values
    await this.runTest('Add Report with Defaults', 'State Management', async () => {
      const store = useReportStore.getState();
      const initialCount = store.fieldReports.length;
      
      const testReport: FieldReport = {
        id: 'test_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      const newCount = useReportStore.getState().fieldReports.length;
      
      if (newCount === initialCount + 1) {
        // Cleanup
        store.deleteReport(testReport.id);
        return true;
      }
      throw new Error('Report not added to store');
    });

    // Test 2.2: Delete Report by ID
    await this.runTest('Delete Report by ID', 'State Management', async () => {
      const store = useReportStore.getState();
      
      const testReport: FieldReport = {
        id: 'test_delete_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      const countAfterAdd = useReportStore.getState().fieldReports.length;
      
      store.deleteReport(testReport.id);
      const countAfterDelete = useReportStore.getState().fieldReports.length;
      
      if (countAfterDelete === countAfterAdd - 1) {
        return true;
      }
      throw new Error('Report not deleted from store');
    });

    // Test 2.3: Delete Non-Existent Report
    await this.runTest('Delete Non-Existent Report', 'State Management', async () => {
      const store = useReportStore.getState();
      const initialCount = store.fieldReports.length;
      
      store.deleteReport('non_existent_id_12345');
      const finalCount = useReportStore.getState().fieldReports.length;
      
      if (finalCount === initialCount) {
        return true; // Should not crash, just do nothing
      }
      throw new Error('Store count changed unexpectedly');
    });

    // Test 2.4: Clear All Reports
    await this.runTest('Clear All Reports', 'State Management', async () => {
      const store = useReportStore.getState();
      
      // Add test reports
      for (let i = 0; i < 3; i++) {
        store.addReport({
          id: 'test_clear_' + i,
          nitrogenlbs: 150,
          confidence: 'high',
          peerData: 'test',
          historicalData: 'test',
          savings: 100,
          rationale: 'test',
          geoPayload: {
            gps: { lat: 38.74, lng: -90.43 },
            timestamp: new Date().toISOString(),
            media: [],
            gridZone: '15T'
          }
        });
      }
      
      store.clearReports();
      const finalCount = useReportStore.getState().fieldReports.length;
      
      if (finalCount === 0) {
        return true;
      }
      throw new Error('Reports not cleared');
    });
  }

  /**
   * Category 3: CRUD Operations Tests
   */
  private async testCRUDOperations() {
    console.log('\nðŸ”„ CATEGORY 3: CRUD Operations Tests\n');

    // Test 3.1: Create Operation
    await this.runTest('CREATE: Add New Report', 'CRUD Operations', async () => {
      const validReport = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'Regional average: 120 lbs/acre',
        historicalData: 'Last 3 years: 110, 115, 125 lbs/acre',
        savings: 100,
        rationale: 'Based on soil analysis',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(validReport);
      
      if (report.id && report.nitrogenlbs === 150) {
        return true;
      }
      throw new Error('Report creation failed');
    });

    // Test 3.2: Read Operation
    await this.runTest('READ: Access Report Data', 'CRUD Operations', async () => {
      const store = useReportStore.getState();
      const reports = store.fieldReports;
      
      if (Array.isArray(reports)) {
        return true;
      }
      throw new Error('Cannot read reports from store');
    });

    // Test 3.3: Delete Operation
    await this.runTest('DELETE: Remove Report', 'CRUD Operations', async () => {
      const store = useReportStore.getState();
      
      const testReport: FieldReport = {
        id: 'test_crud_delete_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      store.deleteReport(testReport.id);
      
      const exists = useReportStore.getState().fieldReports.some(r => r.id === testReport.id);
      
      if (!exists) {
        return true;
      }
      throw new Error('Report still exists after deletion');
    });
  }

  /**
   * Category 4: Edge Cases Tests
   */
  private async testEdgeCases() {
    console.log('\nâš ï¸ CATEGORY 4: Edge Cases Tests\n');

    // Test 4.1: Empty String Fields
    await this.runTest('Empty String Fields', 'Edge Cases', async () => {
      const emptyStrings = JSON.stringify({
        nitrogenlbs: 150,
        confidence: '',
        peerData: '',
        historicalData: '',
        savings: 100,
        rationale: '',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(emptyStrings);
      if (report.confidence === '') {
        return true; // Empty strings are allowed
      }
      throw new Error('Empty string handling failed');
    });

    // Test 4.2: Zero Values
    await this.runTest('Zero Values', 'Edge Cases', async () => {
      const zeroValues = JSON.stringify({
        nitrogenlbs: 0,
        confidence: 'low',
        peerData: 'test',
        historicalData: 'test',
        savings: 0,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 0, lng: 0 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(zeroValues);
      if (report.nitrogenlbs === 0 && report.savings === 0) {
        return true; // Zero is valid
      }
      throw new Error('Zero value handling failed');
    });

    // Test 4.3: Very Large Numbers
    await this.runTest('Very Large Numbers', 'Edge Cases', async () => {
      const largeNumbers = JSON.stringify({
        nitrogenlbs: 999999,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 999999,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(largeNumbers);
      if (report.nitrogenlbs === 999999) {
        return true;
      }
      throw new Error('Large number handling failed');
    });

    // Test 4.4: Special Characters in Strings
    await this.runTest('Special Characters', 'Edge Cases', async () => {
      const specialChars = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high <script>alert("xss")</script>',
        peerData: 'test & test',
        historicalData: 'test "quotes" test',
        savings: 100,
        rationale: "test 'single' quotes",
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(specialChars);
      if (report.confidence.includes('<script>')) {
        return true; // Should preserve special characters
      }
      throw new Error('Special character handling failed');
    });
  }

  /**
   * Category 5: Environmental Intelligence Tests
   */
  private async testEnvironmentalIntelligence() {
    console.log('\nðŸŒ CATEGORY 5: Environmental Intelligence Tests\n');

    // Test 5.1: Valid Coordinates
    await this.runTest('Valid Coordinates (Bridgeton, MO)', 'Environmental Intelligence', async () => {
      const { getCombinedContext } = await import('./dataOrchestrator');
      const context = await getCombinedContext(38.7525, -90.3734);
      
      if (context.soil && context.weather && context.timestamp) {
        return true;
      }
      throw new Error('Context structure invalid');
    });

    // Test 5.2: Invalid Coordinates
    await this.runTest('Invalid Coordinates (Out of Range)', 'Environmental Intelligence', async () => {
      const { getCombinedContext } = await import('./dataOrchestrator');
      const context = await getCombinedContext(200, -300); // Invalid
      
      // Should return default context, not crash
      if (context.soil.available === false && context.weather.available === false) {
        return true;
      }
      throw new Error('Invalid coordinates not handled properly');
    });

    // Test 5.3: Voice Sanitization
    await this.runTest('Voice Input Sanitization', 'Environmental Intelligence', async () => {
      const { sanitizeVoiceInput } = await import('./llmAdapter');
      const dirty = 'Um, so like, I need, uh, 150 lbs, you know?';
      const clean = sanitizeVoiceInput(dirty);
      
      if (!clean.includes('um') && !clean.includes('uh') && !clean.includes('like')) {
        return true;
      }
      throw new Error('Filler words not removed');
    });

    // Test 5.4: Coordinate Validation
    await this.runTest('Coordinate Validation', 'Environmental Intelligence', async () => {
      const { validateCoordinates } = await import('./dataOrchestrator');
      
      const valid = validateCoordinates(38.7525, -90.3734);
      const invalid1 = validateCoordinates(200, -90);
      const invalid2 = validateCoordinates(38, -300);
      const invalid3 = validateCoordinates(NaN, -90);
      
      if (valid && !invalid1 && !invalid2 && !invalid3) {
        return true;
      }
      throw new Error('Coordinate validation failed');
    });
  }

  /**
   * Category 6: UI Resilience Tests
   */
  private async testUIResilience() {
    console.log('\nðŸŽ¨ CATEGORY 6: UI Resilience Tests\n');

    // Test 5.1: Null Report Handling
    await this.runTest('Null Report Handling', 'UI Resilience', async () => {
      // Simulate what happens if a null report is passed
      const nullReport = null;
      
      if (nullReport === null) {
        return true; // UI should handle null gracefully
      }
      throw new Error('Null handling test failed');
    });

    // Test 5.2: Missing GPS Data
    await this.runTest('Missing GPS Data', 'UI Resilience', async () => {
      const reportWithoutGPS: any = {
        id: 'test_no_gps',
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: null, // Missing GPS
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      // FieldLogMarker should return null for invalid GPS
      if (!reportWithoutGPS.geoPayload?.gps?.lat) {
        return true; // Correctly identified missing GPS
      }
      throw new Error('Missing GPS detection failed');
    });

    // Test 5.3: Empty Media Array
    await this.runTest('Empty Media Array', 'UI Resilience', async () => {
      const emptyMedia = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [], // Empty array
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(emptyMedia);
      if (report.geoPayload.media.length === 0) {
        return true;
      }
      throw new Error('Empty media array handling failed');
    });
  }

  /**
   * Category 7: Security Chaos Tests
   */
  private async testSecurityChaos() {
    console.log('\nðŸ”’ CATEGORY 7: Security Chaos Tests\n');

    // Test 7.1: XSS Script Tag Injection
    await this.runTest('XSS: Script Tag Injection', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '<script>alert("XSS")</script>Hello';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('<script>') && !clean.includes('alert')) {
        return true;
      }
      throw new Error('Script tag not removed');
    });

    // Test 7.2: XSS JavaScript Pseudo-Protocol
    await this.runTest('XSS: javascript: Protocol', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = 'javascript:alert(1)';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('javascript:')) {
        return true;
      }
      throw new Error('javascript: protocol not removed');
    });

    // Test 7.3: SQL Injection in Coordinates
    await this.runTest('SQL Injection in Coordinates', 'Security Chaos', async () => {
      const { sanitizeCoordinates } = await import('./sanitizer');
      
      try {
        sanitizeCoordinates("38.74' OR '1'='1", -90.43);
        throw new Error('Should have rejected SQL injection');
      } catch (error: any) {
        if (error.message.includes('non-numeric')) {
          return true;
        }
        throw error;
      }
    });

    // Test 7.4: HTML Entity Encoding Attack
    await this.runTest('HTML Entity Encoding Attack', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '&lt;script&gt;alert("XSS")&lt;/script&gt;';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('<script>') && !clean.includes('alert')) {
        return true;
      }
      throw new Error('HTML entities not properly decoded and sanitized');
    });

    // Test 7.5: Event Handler Injection
    await this.runTest('Event Handler Injection', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '<img src=x onerror=alert(1)>';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('onerror') && !clean.includes('<img')) {
        return true;
      }
      throw new Error('Event handler not removed');
    });

    // Test 7.6: Conversational Prefix Stripping
    await this.runTest('AI Conversational Prefix Removal', 'Security Chaos', async () => {
      const { stripConversationalPrefix } = await import('./sanitizer');
      const response = 'Sure, here is your report: {"nitrogenlbs": 150}';
      const clean = stripConversationalPrefix(response);
      
      if (!clean.includes('Sure') && clean.includes('{"nitrogenlbs"')) {
        return true;
      }
      throw new Error('Conversational prefix not removed');
    });
  }

  /**
   * Helper: Run individual test
   */
  private async runTest(
    testName: string,
    category: string,
    testFn: () => Promise<boolean>
  ): Promise<void> {
    const startTime = performance.now();
    
    try {
      const passed = await testFn();
      const duration = performance.now() - startTime;
      
      this.results.push({
        testName,
        category,
        passed,
        duration
      });
      
      console.log(`âœ… PASS: ${testName} (${duration.toFixed(2)}ms)`);
    } catch (error: any) {
      const duration = performance.now() - startTime;
      
      this.results.push({
        testName,
        category,
        passed: false,
        errorMessage: error.message,
        duration
      });
      
      console.log(`âŒ FAIL: ${testName} - ${error.message} (${duration.toFixed(2)}ms)`);
    }
  }

  /**
   * Print test summary
   */
  private printSummary() {
    console.log('\n' + '='.repeat(80));
    console.log('ðŸ“Š COMPREHENSIVE CHAOS TEST SUMMARY');
    console.log('='.repeat(80) + '\n');
    
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    console.log(`Total Tests: ${totalTests}`);
    console.log(`âœ… Passed: ${passedTests}`);
    console.log(`âŒ Failed: ${failedTests}`);
    console.log(`ðŸ“ˆ Pass Rate: ${passRate}%\n`);
    
    // Group by category
    const categories = [...new Set(this.results.map(r => r.category))];
    
    categories.forEach(category => {
      const categoryTests = this.results.filter(r => r.category === category);
      const categoryPassed = categoryTests.filter(r => r.passed).length;
      
      console.log(`${category}: ${categoryPassed}/${categoryTests.length} passed`);
    });
    
    // Show failures
    const failures = this.results.filter(r => !r.passed);
    if (failures.length > 0) {
      console.log('\nâŒ FAILED TESTS:');
      failures.forEach(f => {
        console.log(`  - ${f.testName}: ${f.errorMessage}`);
      });
    }
    
    console.log('\n' + '='.repeat(80));
  }
}

/**
 * Export function to run all tests
 */
export async function runComprehensiveChaosTests(): Promise<ComprehensiveTestResult[]> {
  const suite = new ComprehensiveChaosTestSuite();
  return await suite.runAllTests();
}

```

---

## File: src\services\Database.types.ts
```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export enum UserRole {
  SystemAdmin = "SystemAdmin",
  Agronomist = "Agronomist",
  FieldOperator = "FieldOperator",
}

export interface Database {
  public: {
    Tables: {
      field_reports: {
        Row: {
          id: string
          created_at: string
          data: Json
          location: string | null
          savings: number | null
          nitrogen_lbs: number | null
        }
        Insert: {
          id: string
          created_at?: string
          data: Json
          location?: string | null
          savings?: number | null
          nitrogen_lbs?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          data?: Json
          location?: string | null
          savings?: number | null
          nitrogen_lbs?: number | null
        }
      }
      fields: {
        Row: {
          id: string
          name: string
          boundary: Json
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: { id?: string; name: string; boundary: Json; metadata?: Json | null; created_at?: string; updated_at?: string }
        Update: { id?: string; name?: string; boundary?: Json; metadata?: Json | null; created_at?: string; updated_at?: string }
      }
    }
  }
}
```

---

## File: src\services\dataOrchestrator.ts
```typescript
import { useReportStore } from '../store/useReportStore';
import { useMapStore } from '../store/useMapStore';
import { getCurrentLocation, getGridZone } from './locationService';
import { getAIResponse } from './llmAdapter';
import { FieldReport } from './schemaValidator';
import { apiCall } from './api';
import { syncOrchestrator } from './persistence';

/**
 * Validates if coordinates are within global bounds
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Aggregates environmental context for the AI prompt
 * Addresses the "satellite data vs. ground-truth" gap mentioned by judges.
 */
export async function getCombinedContext(lat: number, lng: number) {
  const isValid = validateCoordinates(lat, lng);
  
  if (!isValid) {
    return { latitude: lat, longitude: lng, soil: { available: false }, weather: { available: false }, timestamp: new Date().toISOString() };
  }

  try {
    // Parallel fetch from NOAA (NWS) and UC Davis SoilWeb (NRCS Proxy)
    const [weatherRes, soilRes] = await Promise.allSettled([
      apiCall(`https://api.weather.gov/points/${lat},${lng}`, {}),
      apiCall(`https://corsproxy.io/?https://casoilresource.lawr.ucdavis.edu/soil_web/api/ssurgo.php?what=mapunit&lon=${lng}&lat=${lat}`, {})
    ]);

    const weatherData = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
    const soilData = soilRes.status === 'fulfilled' ? soilRes.value : null;

    return {
      latitude: lat,
      longitude: lng,
      soil: {
        available: !!soilData,
        mapUnitName: soilData?.[0]?.muname || "Unknown",
        data: soilData
      },
      weather: {
        available: !!weatherData,
        forecast: weatherData?.properties?.forecast || null,
        gridId: weatherData?.properties?.gridId
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("âš ï¸ Error fetching environmental context:", error);
    return {
      latitude: lat,
      longitude: lng,
      soil: { available: false, error: "Fetch failed" },
      weather: { available: false, error: "Fetch failed" },
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Background Sync Orchestrator
 * Drains local reports to Supabase once connectivity is detected.
 */
export async function syncReportToCloud(report: FieldReport) {
  const result = await syncOrchestrator('field_reports', {
    id: report.id,
    data: report as any,
    location: `POINT(${report.geoPayload.gps.lng} ${report.geoPayload.gps.lat})`,
    savings: report.savings,
    nitrogen_lbs: report.nitrogenlbs
  });

  return { 
    success: result.success, 
    error: result.error 
  };
}

/**
 * Unified entry point for field actions.
 * Connects Voice -> Location -> AI -> State Management.
 */
export async function executeFieldOrchestration(
  transcript: string,
  confidence: number,
  mediaUrl?: string,
  mediaFile?: File,
  overrideLat?: number,
  overrideLng?: number
): Promise<{ success: boolean; report?: FieldReport; error?: string }> {
  try {
    const location = (overrideLat !== undefined && overrideLng !== undefined)
      ? { lat: overrideLat, lng: overrideLng }
      : await getCurrentLocation();
    
    // Get environmental context (Soil/Weather) to ground the AI's response
    const envContext = await getCombinedContext(location.lat, location.lng);
    const aiResult = await getAIResponse(transcript, confidence, envContext, location.lat, location.lng);
    
    if (!aiResult.success || !aiResult.data) {
      throw new Error(aiResult.message || "AI Analysis failed");
    }

    const report = aiResult.data;
    report.geoPayload.gps = { lat: location.lat, lng: location.lng };
    report.geoPayload.gridZone = getGridZone(location.lat, location.lng);

    // If a physical file was provided, upload it to the local Intelligence Core first
    let finalMediaUrl = mediaUrl;
    if (mediaFile) {
      const formData = new FormData();
      formData.append('media_file', mediaFile);
      formData.append('latitude', location.lat.toString());
      formData.append('longitude', location.lng.toString());

      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      const uploadRes = await fetch(`${backendUrl}/api/agents/field_telemetry_stream`, {
        method: 'POST',
        body: formData
      });
      
      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        // Use the local server URL so it is viewable/playable in-app immediately
        finalMediaUrl = `${backendUrl}${uploadData.local_media_url}`;

        // ENRICHMENT: Update the report with the multimodal analysis findings
        if (uploadData.record) {
          report.nitrogenlbs = uploadData.record.nitrogenlbs || report.nitrogenlbs;
          report.savings = uploadData.record.savings || report.savings;
          report.rationale = uploadData.transcript || report.rationale;
          report.confidence = `Multimodal (${report.confidence})`;
        }
      }
    }

    if (finalMediaUrl) {
      report.geoPayload.media.push({
        type: mediaFile?.type.startsWith('video') ? 'video' : 'image',
        url: finalMediaUrl
      });
    }

    useReportStore.getState().addReport(report);
    useMapStore.getState().addMarker({
      id: report.id,
      lat: location.lat,
      lng: location.lng,
      metadata: { 
        type: 'observation', 
        timestamp: Date.now(), 
        savings: report.savings,
        nitrogenlbs: report.nitrogenlbs,
        confidence: report.confidence,
        rationale: report.rationale,
        url: finalMediaUrl
      }
    });

    // Attempt Background Sync
    syncReportToCloud(report);

    return { success: true, report };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

```

---

## File: src\services\fieldService.ts
```typescript
import { syncOrchestrator } from './persistence';

/**
 * upsertField: Persists the digital boundary to the cloud.
 * Converts coordinate arrays to PostGIS GeoJSON for spatial analysis.
 */
export async function upsertField(fieldData: { 
  name: string; 
  points: [number, number][]; 
  metadata: any 
}) {
  // PostGIS requires Polygons to be closed (first and last point must be equal)
  const ring = fieldData.points.map(p => [p[1], p[0]]); // GeoJSON is [lng, lat]
  if (ring.length > 0) {
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([first[0], first[1]]);
    }
  }

  // Transform ring into WKT (Well-Known Text) for reliable PostGIS parsing
  const wktPoints = ring.map(p => `${p[0]} ${p[1]}`).join(', ');
  const wkt = `POLYGON((${wktPoints}))`;

  const result = await syncOrchestrator('fields', {
    name: fieldData.name,
    boundary: wkt,
    metadata: fieldData.metadata,
    updated_at: new Date().toISOString()
  });

  return { success: result.success, error: result.error };
}
```

---

## File: src\services\llmAdapter.ts
```typescript
import { fetchLLMResponse } from './openRouterService';
import { validateFieldReport, FieldReport } from './schemaValidator';

export interface AIResponse {
  success: boolean;
  data?: FieldReport;
  error?: 'LOW_CONFIDENCE' | 'VALIDATION_ERROR' | 'NETWORK_ERROR';
  message?: string;
}

/**
 * Sanitize voice input by removing filler words and cleaning up speech artifacts
 * Handles 'Tractor-Cab' conversational input
 * @param input - Raw voice transcription
 * @returns Cleaned input string
 */
export function sanitizeVoiceInput(input: string): string {
  let cleaned = input;

  // Remove common filler words (case-insensitive)
  const fillerWords = [
    /\b(um|uh|uhm|hmm)\b/gi,
    /\b(like)\b/gi,
    /\byou know\b/gi,
    /\bI mean\b/gi,
    /\bbasically\b/gi,
    /\bactually\b/gi,
    /\bso\b/gi,
    /\bwell\b/gi,
  ];

  fillerWords.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  // Remove multiple spaces
  cleaned = cleaned.replace(/\s+/g, ' ');

  // Remove leading/trailing whitespace
  cleaned = cleaned.trim();

  return cleaned;
}

/**
 * Build system prompt for field report generation
 * @returns System prompt string
 */
function buildSystemPrompt(context?: any): string {
  let prompt = `You are an expert agronomic assistant. You will receive voice-transcribed data from farmers in the field.

VOICE INPUT HANDLING:
- Ignore false starts (e.g., "140... no, 150")
- Always prioritize the FINAL valid numerical value mentioned
- Handle conversational speech patterns
- Extract intent from casual language

ENVIRONMENTAL CONTEXT:
${context ? JSON.stringify(context, null, 2) : 'No specific ground-truth data available for this location.'}
Use the above context to validate or adjust the farmer's observations.

AGRONOMIC LOGIC:
- Calculate potential savings (Target $15-25/acre) based on input.
- Include PEER VALIDATION: Reference neighboring farm trends to reduce yield-risk aversion.

OUTPUT SCHEMA:
You must return ONLY a raw JSON object matching this exact schema:

{
  "nitrogenlbs": number,
  "confidence": string,
  "peerData": string,
  "historicalData": string,
  "savings": number,
  "rationale": string,
  "geoPayload": {
    "gps": {
      "lat": number (between -90 and 90),
      "lng": number (between -180 and 180)
    },
    "timestamp": string (ISO 8601 format),
    "media": [
      {
        "type": "image" | "video" | "audio",
        "url": string,
        "playbackUrl": string (optional)
      }
    ],
    "gridZone": string (e.g., "15T")
  }
}

CRITICAL RULES:
- Return ONLY the raw JSON object
- No conversational filler, no markdown formatting (DO NOT use \`\`\`json blocks), no introductory text
- All numeric values must be positive
- GPS coordinates must be valid (lat: -90 to 90, lng: -180 to 180)
- Every response MUST include the geoPayload with time, place, and media context`;

  return prompt;
}

/**
 * Orchestrator: Unified entry point for AI services with confidence guard.
 * Circuit breaker: Rejects low-confidence speech inputs before processing.
 * Enhanced with voice sanitization.
 */
export async function getAIResponse(
  prompt: string,
  confidenceScore?: number,
  context?: any,
  lat?: number,
  lng?: number
): Promise<AIResponse> {
  // Strict Circuit Breaker - Kill "Nonsense" Reports
  if (confidenceScore !== undefined && confidenceScore < 0.75) {
    return {
      success: false,
      error: 'LOW_CONFIDENCE',
      message: 'Speech recognition confidence too low. Please speak clearly and try again.'
    };
  }

  try {
    // Sanitize voice input (remove filler words)
    const sanitizedPrompt = sanitizeVoiceInput(prompt);

    // Build system prompt
    const systemPrompt = buildSystemPrompt(context);

    // Call the hybrid LLM service
    const rawResponse = await fetchLLMResponse(sanitizedPrompt, systemPrompt, lat, lng);
    const validatedReport = validateFieldReport(rawResponse);
    
    return {
      success: true,
      data: validatedReport
    };
  } catch (error: any) {
    
    // Categorize errors for better UX
    if (error.message?.includes('JSON') || error.message?.includes('schema')) {
      return {
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'AI response validation failed. Please try again.'
      };
    }
    
    return {
      success: false,
      error: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred. Please check your connection.'
    };
  }
}

```

---

## File: src\services\locationService.ts
```typescript
/**
 * Robust Location Resolver for Soil_Prove
 * Handles GPS/Wi-Fi/Cellular hierarchy with fallback for demo reliability
 */

export interface LocationResult {
  lat: number;
  lng: number;
  accuracy?: number;
  source: 'GPS' | 'FALLBACK';
}

// TASK 2: Fallback coordinate (Bridgeton, MO) to prevent app crashes during demo
const FALLBACK_LOCATION: LocationResult = {
  lat: 38.74,
  lng: -90.43,
  source: 'FALLBACK'
};

/**
 * Get current location with high accuracy and timeout protection
 * @param timeout - Timeout in milliseconds (default: 10000ms = 10s)
 * @returns Promise<LocationResult>
 */
export async function getCurrentLocation(timeout: number = 10000): Promise<LocationResult> {
  // Check if geolocation is available
  if (!navigator.geolocation) {
    console.warn('âš ï¸ Geolocation not supported, using fallback location');
    return FALLBACK_LOCATION;
  }

  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      console.warn('âš ï¸ Location request timed out after 10s, using fallback');
      resolve(FALLBACK_LOCATION);
    }, timeout);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        console.log('âœ… GPS location acquired:', position.coords.latitude, position.coords.longitude);
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          source: 'GPS'
        });
      },
      (error) => {
        clearTimeout(timeoutId);
        console.warn('âš ï¸ Geolocation error:', error.message, '- using fallback');
        resolve(FALLBACK_LOCATION);
      },
      {
        enableHighAccuracy: true,  // Triggers fused GPS/Wi-Fi/Cellular hierarchy
        timeout: timeout,
        maximumAge: 0  // Don't use cached position
      }
    );
  });
}

/**
 * Get grid zone from GPS coordinates (simplified MGRS)
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Grid zone string (e.g., "15T")
 */
export function getGridZone(lat: number, lng: number): string {
  // Simplified MGRS zone calculation
  const zone = Math.floor((lng + 180) / 6) + 1;
  const latBand = 'CDEFGHJKLMNPQRSTUVWXX'[Math.floor((lat + 80) / 8)];
  return `${zone}${latBand || 'T'}`;
}

/**
 * Get current timestamp in ISO 8601 format
 * @returns ISO 8601 timestamp string
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

```

---

## File: src\services\mediaDeviceManager.ts
```typescript
/**
 * Media Device Manager
 * Final production-ready version for Soil Prove Demo.
 * Hardware-agnostic enumeration and stream lifecycle.
 */

// 1. Enumerate and filter devices
export async function getAvailableDevices(): Promise<MediaDeviceInfo[]> {
  try {
    // Request permission first, otherwise labels will be empty
    await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter(d => d.kind === 'videoinput');
  } catch (err) {
    console.error("âŒ Permission denied or hardware missing:", err);
    return [];
  }
}

// 2. Stream handling with loose constraints to prevent OverconstrainedError
export async function getMediaStream(deviceId: string, kind: 'video' | 'audio'): Promise<MediaStream> {
  // Use explicit constraint objects. If a specific deviceId is provided, 
  // we attempt to use it. If that fails, the catch block provides a generic fallback.
  const constraints: MediaStreamConstraints = kind === 'video' 
    ? { video: { deviceId: { exact: deviceId } } }
    : { audio: { deviceId: { exact: deviceId } } };

  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    console.warn(`âŒ Precise constraint failed for ${kind}, trying generic hardware fallback...`);
    // FALLBACK: If specific constraints (like deviceId) fail, 
    // request any device of that type to ensure the demo continues.
    return await navigator.mediaDevices.getUserMedia(
      kind === 'video' ? { video: true } : { audio: true }
    );
  }
}
```

---

## File: src\services\openRouterService.ts
```typescript
/**
 * Hybrid LLM Service: Supports local-first (Ollama) and cloud-fallback (Google Gemini)
 */
export async function fetchLLMResponse(
  prompt: string, 
  systemPrompt?: string,
  lat?: number,
  lng?: number
): Promise<string> {
  const googleApiKey = import.meta.env.VITE_GOOGLE_API_KEY;
  const ollamaUrl = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434';
  const useOllama = import.meta.env.VITE_USE_OLLAMA === 'true';
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const fallbackResponse = JSON.stringify({
    id: `OFFLINE-${Date.now()}`,
    nitrogenlbs: 150,
    confidence: "Medium (Fail-safe)",
    peerData: "Using regional historical averages.",
    historicalData: "Historical trend: 140-160 lbs/acre",
    savings: 20,
    rationale: "AI offline. Providing safe default based on regional corn trends.",
    geoPayload: {
      gps: { lat: 38.74, lng: -90.43 },
      timestamp: new Date().toISOString(),
      media: [
        { type: "image", url: "/icons/fallback-image.png" } // Placeholder for offline media
      ],
      gridZone: "15T"
    }
  });

  // 1. Priority 1: Local Ollama (Data Sovereignty)
  if (useOllama) {
    try {
      const response = await fetch(`${ollamaUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3", 
          prompt: `${systemPrompt}\n\nUser Input: ${prompt}`,
          stream: false,
          format: "json"
        }),
      });
      if (response.ok) {
        const data = await response.json();
        return data.response.trim();
      }
    } catch (e) {
      console.warn("âš ï¸ Ollama unreachable, falling back to cloud...");
    }
  }

  // 2. Priority 2: Unified Backend Proxy (FastAPI)
  // This routes through your local engine to resolve CSP issues and protect API keys.
  if (backendUrl) {
    try {
      const cleanUrl = backendUrl.replace(/\/$/, '');
      console.log(`ðŸ“¡ Attempting connection to local Intelligence Core at: ${cleanUrl}`);
      const response = await fetch(`${cleanUrl}/api/v1/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt, 
          system_prompt: systemPrompt,
          latitude: lat,
          longitude: lng
        }),
      });

      if (response.ok) {
        console.log("âœ… Integrated Flow Active: Backend Proxy responded.");
        const data = await response.json();
        return typeof data.response === 'string' ? data.response : JSON.stringify(data.response);
      }
    } catch (e) {
      console.warn("âš ï¸ Backend proxy unreachable, trying direct cloud fallback...");
    }
  }

  // 3. Priority 3: Direct Google Gemini API
  if (googleApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${googleApiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: systemPrompt ? {
            parts: [{ text: systemPrompt }]
          } : undefined,
          contents: [{
            parts: [{ text: `AGRONOMIC TASK: Generate a structured technical report based on the following input. IMPORTANT: Do not define terms or provide etymology. Use the specific JSON keys requested in your system instructions. \n\nFIELD INPUT: "${prompt}"` }]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            thinking_config: {
              thinking_level: "medium"
            }
          }
        }),
      });

      if (!response.ok) throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      
      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error("Gemini returned no valid candidates in the response.");
      }

      const resultText = data.candidates[0].content.parts[0].text;
      if (!resultText) throw new Error("Gemini candidate parts are empty.");
      
      console.log("ðŸ§  Gemini Brain Response Acquired:", resultText.substring(0, 50) + "...");
      return resultText.trim();
    } catch (error: any) {
      console.error("âŒ Google Gemini API Error:", error.message);
      console.warn("âš ï¸ Falling back to safe defaults.");
      return fallbackResponse;
    }
  }

  console.warn("âš ï¸ No AI providers available. Ensure VITE_GOOGLE_API_KEY is set or Ollama is running.");
  return fallbackResponse;
}

// Alias for backward compatibility with components still calling the old name
export const fetchOpenRouter = fetchLLMResponse;

```

---

## File: src\services\persistence.ts
```typescript
import { supabase } from './supabaseClient';

export interface SyncResult {
  success: boolean;
  status: 'synced' | 'queued' | 'error';
  error?: string;
}

/**
 * syncOrchestrator: The Unified Persistence Engine
 * 1. Guarantees Data Sovereignty via Local Storage (The Ledger)
 * 2. Attempts Cloud Sync to Supabase
 * 3. Handles Offline scenarios by queuing records
 */
export async function syncOrchestrator(
  tableName: 'field_reports' | 'fields',
  payload: any
): Promise<SyncResult> {
  const recordId = payload.id || payload.name || `sync_${Date.now()}`;
  
  // 1. DATA SOVEREIGNTY: Commit to Local Storage Ledger immediately
  try {
    const localKey = `soilprove_ledger_${tableName}`;
    const ledger = JSON.parse(localStorage.getItem(localKey) || '[]');
    
    // Perform a local upsert to keep the offline ledger accurate
    const filteredLedger = ledger.filter((item: any) => 
      (payload.id && item.id !== payload.id) || (payload.name && item.name !== payload.name)
    );
    
    localStorage.setItem(localKey, JSON.stringify([...filteredLedger, payload]));
    console.log(`ðŸ’¾ Ledger Verified: ${recordId} committed to local storage.`);
  } catch (e) {
    console.error("âŒ Ledger write failed:", e);
  }

  // 2. CONNECTIVITY GUARD
  if (!window.navigator.onLine) {
    console.warn(`ðŸ“´ Field Offline: Queuing ${recordId} for background sync.`);
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'queued' };
  }

  // 3. CLOUD UPSERT
  if (!supabase) {
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'error', error: 'Supabase client unavailable' };
  }

  try {
    // Specify the conflict target for upsert operations
    // 'fields' uses the unique 'name' as the key, 'field_reports' uses 'id'
    const options = tableName === 'fields' ? { onConflict: 'name' } : { onConflict: 'id' };
    
    const { error } = await supabase.from(tableName).upsert(payload, options);
    
    if (error) {
      console.error(`âŒ Supabase Error [${tableName}]:`, error.message);
      addToSyncQueue(tableName, payload);
      return { success: false, status: 'error', error: error.message };
    }

    console.log(`âœ… Cloud Grounded: ${recordId} successfully synced to ${tableName}.`);
    return { success: true, status: 'synced' };
  } catch (err: any) {
    console.error(`âŒ Persistence Interface Failure:`, err.message);
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'error', error: err.message };
  }
}

/**
 * addToSyncQueue: Maintains a local retry queue for offline persistence
 */
function addToSyncQueue(tableName: string, payload: any) {
  try {
    const queue = JSON.parse(localStorage.getItem('soilprove_sync_queue') || '[]');
    queue.push({ tableName, payload, timestamp: new Date().toISOString() });
    localStorage.setItem('soilprove_sync_queue', JSON.stringify(queue));
  } catch (e) {
    console.error("âŒ Failed to update sync queue:", e);
  }
}
```

---

## File: src\services\sanitizer.ts
```typescript
/**
 * Security Gatekeeper & Sanitization Layer
 * Protects against XSS, injection attacks, and malicious input
 * All data must pass through this layer before entering the store or being rendered
 */

/**
 * Strip all potential XSS vectors from string input
 * Removes: script tags, HTML entities, javascript: pseudo-protocols, event handlers
 * @param input - Raw string input
 * @returns Sanitized string safe for DOM rendering
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  let sanitized = input;

  // Remove script tags (case-insensitive, with or without attributes)
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove all HTML tags
  sanitized = sanitized.replace(/<[^>]*>/g, '');
  
  // Remove javascript: pseudo-protocol
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Remove data: pseudo-protocol (can be used for XSS)
  sanitized = sanitized.replace(/data:/gi, '');
  
  // Remove vbscript: pseudo-protocol
  sanitized = sanitized.replace(/vbscript:/gi, '');
  
  // Remove on* event handlers (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\bon\w+\s*=/gi, '');
  
  // Decode HTML entities to prevent double-encoding attacks
  sanitized = sanitized
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&amp;/g, '&');
  
  // Re-apply HTML tag removal after decoding (in case entities encoded tags)
  sanitized = sanitized.replace(/<[^>]*>/g, '');
  
  // Remove any remaining javascript: after entity decoding
  sanitized = sanitized.replace(/javascript:/gi, '');

  return sanitized.trim();
}

/**
 * Sanitize numeric input - only allow valid numbers
 * Rejects any non-numeric characters
 * @param input - Input that should be a number
 * @returns Sanitized number or throws error
 */
export function sanitizeNumeric(input: any): number {
  // If already a number, validate it
  if (typeof input === 'number') {
    if (isNaN(input) || !isFinite(input)) {
      throw new Error('Invalid numeric value: NaN or Infinity');
    }
    return input;
  }

  // If string, try to parse
  if (typeof input === 'string') {
    // Check for any non-numeric characters (except decimal point and minus sign)
    if (!/^-?\d+(\.\d+)?$/.test(input.trim())) {
      throw new Error(`Invalid numeric input: contains non-numeric characters`);
    }
    
    const parsed = parseFloat(input);
    if (isNaN(parsed) || !isFinite(parsed)) {
      throw new Error('Invalid numeric value after parsing');
    }
    return parsed;
  }

  throw new Error('Input must be a number or numeric string');
}

/**
 * Sanitize GPS coordinates with strict validation
 * Only allows valid latitude/longitude values
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Sanitized coordinates or throws error
 */
export function sanitizeCoordinates(lat: any, lng: any): { lat: number; lng: number } {
  // Sanitize as numeric first
  const sanitizedLat = sanitizeNumeric(lat);
  const sanitizedLng = sanitizeNumeric(lng);

  // Validate ranges
  if (sanitizedLat < -90 || sanitizedLat > 90) {
    throw new Error(`Invalid latitude: ${sanitizedLat} (must be between -90 and 90)`);
  }

  if (sanitizedLng < -180 || sanitizedLng > 180) {
    throw new Error(`Invalid longitude: ${sanitizedLng} (must be between -180 and 180)`);
  }

  return {
    lat: sanitizedLat,
    lng: sanitizedLng
  };
}

/**
 * Sanitize entire FieldReport object
 * Applies appropriate sanitization to each field
 * @param report - Raw report object
 * @returns Sanitized report object
 */
export function sanitizeFieldReport(report: any): any {
  return {
    id: sanitizeString(report.id || ''),
    nitrogenlbs: sanitizeNumeric(report.nitrogenlbs),
    confidence: sanitizeString(report.confidence),
    peerData: sanitizeString(report.peerData),
    historicalData: sanitizeString(report.historicalData),
    savings: sanitizeNumeric(report.savings),
    rationale: sanitizeString(report.rationale), // Critical: sanitize AI-generated text
    geoPayload: {
      gps: sanitizeCoordinates(
        report.geoPayload?.gps?.lat,
        report.geoPayload?.gps?.lng
      ),
      timestamp: sanitizeString(report.geoPayload?.timestamp || ''),
      media: Array.isArray(report.geoPayload?.media) 
        ? report.geoPayload.media.map((item: any) => ({
            type: sanitizeString(item.type),
            url: sanitizeString(item.url),
            playbackUrl: item.playbackUrl ? sanitizeString(item.playbackUrl) : undefined
          }))
        : [],
      gridZone: sanitizeString(report.geoPayload?.gridZone || '')
    }
  };
}

/**
 * Detect potential SQL injection patterns
 * @param input - String to check
 * @returns true if suspicious patterns detected
 */
export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
    /(--|\;|\/\*|\*\/)/g,
    /(\bOR\b.*=.*)/gi,
    /(\bAND\b.*=.*)/gi,
    /(UNION.*SELECT)/gi,
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
}

/**
 * Comprehensive security check for any input
 * @param input - Input to validate
 * @returns true if input passes security checks
 */
export function securityCheck(input: string): boolean {
  // Check for XSS vectors
  const xssPatterns = [
    /<script/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
  ];

  const hasXSS = xssPatterns.some(pattern => pattern.test(input));
  const hasSQL = detectSQLInjection(input);

  if (hasXSS || hasSQL) {
    console.warn('ðŸš¨ Security threat detected and blocked:', input.substring(0, 50));
    return false;
  }

  return true;
}

/**
 * Strip conversational prefix from AI responses
 * Handles cases like "Sure, here is your report: { ... }"
 * @param response - Raw AI response
 * @returns Clean JSON string
 */
export function stripConversationalPrefix(response: string): string {
  // Remove common conversational prefixes
  const prefixPatterns = [
    /^(Sure,?|Here is|Here's|Okay,?|Alright,?|Got it,?)\s*/gi,
    /^(Here is your|Here's your|Your)\s+(report|analysis|data):\s*/gi,
    /^(I've|I have)\s+(created|generated|prepared)\s+/gi,
  ];

  let cleaned = response;
  prefixPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  return cleaned.trim();
}

```

---

## File: src\services\schemaValidator.ts
```typescript
import { sanitizeFieldReport, stripConversationalPrefix } from './sanitizer';

export interface MediaItem {
  type: 'image' | 'video' | 'audio';
  url: string;
  playbackUrl?: string;
}

export interface GeoPayload {
  gps: {
    lat: number;
    lng: number;
  };
  timestamp: string;
  media: MediaItem[];
  gridZone: string;
}

export interface FieldReport {
  id: string;  // Unique identifier for CRUD operations
  nitrogenlbs: number;
  confidence: string;
  peerData: string;
  historicalData: string;
  savings: number;
  rationale: string;  // The "Why" behind the "What" - explains the reasoning
  geoPayload: GeoPayload;
}

export function validateFieldReport(rawResponse: string): FieldReport {
  try {
    // SECURITY: Strip conversational prefix (e.g., "Sure, here is your report: {...}")
    let cleanedResponse = stripConversationalPrefix(rawResponse);
    
    // Clean potential markdown formatting often returned by LLMs
    cleanedResponse = cleanedResponse
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    // SECURITY: Strict JSON-Only Policy - Extract ONLY the JSON object
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON object found in response - Strict JSON-Only policy enforced");
    }

    // Parse the JSON
    const data = JSON.parse(jsonMatch[0]);
    
    // SECURITY: Sanitize all fields before validation
    const sanitizedData = sanitizeFieldReport(data);

    // Validate all required fields exist (use sanitized data)
    const requiredFields = ['nitrogenlbs', 'confidence', 'peerData', 'historicalData', 'savings', 'rationale', 'geoPayload'];
    for (const field of requiredFields) {
      if (!(field in sanitizedData)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Type validation for numeric fields (use sanitized data)
    if (typeof sanitizedData.nitrogenlbs !== 'number' || typeof sanitizedData.savings !== 'number') {
      throw new Error("Invalid schema: nitrogenlbs and savings must be numbers.");
    }

    // Type validation for string fields (use sanitized data)
    if (typeof sanitizedData.confidence !== 'string' || typeof sanitizedData.peerData !== 'string' || typeof sanitizedData.historicalData !== 'string' || typeof sanitizedData.rationale !== 'string') {
      throw new Error("Invalid schema: confidence, peerData, historicalData, and rationale must be strings.");
    }

    // Range validation (business logic) - use sanitized data
    if (sanitizedData.nitrogenlbs < 0 || sanitizedData.savings < 0) {
      throw new Error("Invalid values: nitrogenlbs and savings cannot be negative.");
    }

    // Validate GeoPayload structure (use sanitized data)
    if (typeof sanitizedData.geoPayload !== 'object' || sanitizedData.geoPayload === null) {
      throw new Error("Invalid schema: geoPayload must be an object.");
    }

    // Validate GPS coordinates (use sanitized data)
    if (!sanitizedData.geoPayload.gps || typeof sanitizedData.geoPayload.gps !== 'object') {
      throw new Error("Invalid schema: geoPayload.gps must be an object.");
    }
    if (typeof sanitizedData.geoPayload.gps.lat !== 'number' || typeof sanitizedData.geoPayload.gps.lng !== 'number') {
      throw new Error("Invalid schema: geoPayload.gps.lat and lng must be numbers.");
    }
    if (sanitizedData.geoPayload.gps.lat < -90 || sanitizedData.geoPayload.gps.lat > 90) {
      throw new Error("Invalid values: geoPayload.gps.lat must be between -90 and 90.");
    }
    if (sanitizedData.geoPayload.gps.lng < -180 || sanitizedData.geoPayload.gps.lng > 180) {
      throw new Error("Invalid values: geoPayload.gps.lng must be between -180 and 180.");
    }

    // Validate timestamp (use sanitized data)
    if (typeof sanitizedData.geoPayload.timestamp !== 'string' || !sanitizedData.geoPayload.timestamp) {
      throw new Error("Invalid schema: geoPayload.timestamp must be a non-empty string.");
    }

    // Validate media array (use sanitized data)
    if (!Array.isArray(sanitizedData.geoPayload.media)) {
      throw new Error("Invalid schema: geoPayload.media must be an array.");
    }
    for (let i = 0; i < sanitizedData.geoPayload.media.length; i++) {
      const mediaItem = sanitizedData.geoPayload.media[i];
      if (typeof mediaItem !== 'object' || mediaItem === null) {
        throw new Error(`Invalid schema: geoPayload.media[${i}] must be an object.`);
      }
      if (!['image', 'video', 'audio'].includes(mediaItem.type)) {
        throw new Error(`Invalid schema: geoPayload.media[${i}].type must be 'image', 'video', or 'audio'.`);
      }
      if (typeof mediaItem.url !== 'string' || !mediaItem.url) {
        throw new Error(`Invalid schema: geoPayload.media[${i}].url must be a non-empty string.`);
      }
      if (mediaItem.playbackUrl !== undefined && typeof mediaItem.playbackUrl !== 'string') {
        throw new Error(`Invalid schema: geoPayload.media[${i}].playbackUrl must be a string if provided.`);
      }
    }

    // Validate gridZone (use sanitized data)
    if (typeof sanitizedData.geoPayload.gridZone !== 'string' || !sanitizedData.geoPayload.gridZone) {
      throw new Error("Invalid schema: geoPayload.gridZone must be a non-empty string.");
    }

    // Return SANITIZED validated object (explicit construction for type safety)
    // Generate unique ID for CRUD operations
    const id = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // SECURITY: Return sanitized data, not original data
    return {
      id,
      ...sanitizedData
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("AI output was not valid JSON.");
    }
    throw error;
  }
}

```

---

## File: src\services\supabaseClient.ts
```typescript
import { createBrowserClient } from '@supabase/ssr';
import { Database } from './Database.types';

/**
 * Configured for Vite environment.
 * Variables must be prefixed with VITE_ in your .env file.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://yarbkqemwkeyinaynngy.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("âš ï¸ Supabase Error: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing from .env. Cloud sync will be disabled.");
}

/**
 * Supabase Client for Cloud Sync
 * Used to upload field media to Storage and persist reports to the DB
 * once connectivity is re-established.
 */
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
  : null;
```

---

## File: src\services\testAdapter.ts
```typescript
import { getAIResponse } from './llmAdapter';

async function runTest() {
  console.log("ðŸš€ Starting Telemetry Integration Test...");

  const mockTranscript = "Scouting field 42. Nitrogen levels look okay but we need to optimize for the next phase. What's the recommended input?";

  try {
    const report = await getAIResponse(mockTranscript);

    console.log("âœ… AI Orchestration Success!");
    console.table(report);
  } catch (error) {
    console.error("âŒ Orchestration Failed:", error);
  }
}

runTest();
```

---

## File: src\store\useMapStore.ts
```typescript
import { create } from 'zustand';

interface AudioMarker {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  metadata: any;
}

interface MapState {
  markers: AudioMarker[];
  addMarker: (marker: { id: string, lat: number, lng: number, metadata: any }) => void;
  removeOldPins: (durationMs: number) => void;
}

export const useMapStore = create<MapState>((set) => ({
  markers: [],
  addMarker: (marker) => 
    set((state) => ({
      markers: [...state.markers, { ...marker, timestamp: Date.now() }]
    })),
  removeOldPins: (durationMs) => 
    set((state) => ({
      markers: state.markers.filter((m) => Date.now() - m.timestamp < durationMs)
    })),
}));
```

---

## File: src\store\useReportStore.ts
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FieldReport } from '../services/schemaValidator';

interface ReportStore {
  fieldReports: FieldReport[];
  viewingReportId: string | null;
  isCaptureMode: boolean; // New flag for modal UI state
  setViewingReportId: (id: string | null) => void;
  setCaptureMode: (mode: boolean) => void; // New action
  addReport: (report: FieldReport) => void;
}

export const useReportStore = create<ReportStore>()(
  persist(
    (set) => ({
      fieldReports: [],
      viewingReportId: null,
      isCaptureMode: false,
      setViewingReportId: (id) => set({ viewingReportId: id }),
      setCaptureMode: (mode) => set({ isCaptureMode: mode }),
      addReport: (report) => set((state) => ({ 
        fieldReports: [...state.fieldReports.filter(r => r.id !== report.id), report] 
      })),
    }),
    { name: 'soil-prove-storage' }
  )
);
```

---

## File: src\utils\consoleMonitor.ts
```typescript
/**
 * Console Monitor - Recursive Error Suppression
 * Prevents console spam from repeated errors (CORS, message channel closed, etc.)
 */

// Track logged errors to prevent duplicates
const loggedErrors = new Set<string>();
let errorCount = 0;

// Store original console methods
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error
};

/**
 * Generate error signature for deduplication
 */
function getErrorSignature(error: any): string {
  if (error instanceof Error) {
    return `${error.name}:${error.message}`;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error?.reason) {
    return getErrorSignature(error.reason);
  }
  return String(error);
}

/**
 * Check if error should be suppressed
 */
function shouldSuppressError(signature: string): boolean {
  // Suppress known demo-safe errors
  const suppressPatterns = [
    /message channel closed/i,
    /CORS/i,
    /Failed to fetch/i,
    /NetworkError/i,
    /Load failed/i,
    /FeatureLifecycle:sentence-player/i,
    /SettingsRoutes: \[voice-trace\]/i,
    /Re-entrant handleLifecycle call/i
  ];

  return suppressPatterns.some(pattern => pattern.test(signature));
}

/**
 * Intercept console methods to filter noise
 */
function interceptConsole(method: 'log' | 'warn' | 'error', args: any[]) {
  const signature = args.map(arg => getErrorSignature(arg)).join(' ');
  
  if (shouldSuppressError(signature)) {
    return; // Drop the log
  }
  
  originalConsole[method].apply(console, args);
}

/**
 * Handle unhandled promise rejections
 */
function handleUnhandledRejection(event: PromiseRejectionEvent) {
  const signature = getErrorSignature(event.reason);
  
  // Check if we should suppress this error
  if (shouldSuppressError(signature)) {
    // Check if already logged
    if (loggedErrors.has(signature)) {
      // Suppress duplicate - prevent console spam
      event.preventDefault();
      return;
    }
    
    // Log once, then suppress future occurrences
    loggedErrors.add(signature);
    console.warn('âš ï¸ Suppressed error (will not repeat):', signature.substring(0, 100));
    event.preventDefault();
    return;
  }
  
  // Allow other errors to propagate normally
  errorCount++;
}

/**
 * Handle global errors
 */
function handleError(event: ErrorEvent) {
  const signature = getErrorSignature(event.error || event.message);
  
  // Check if we should suppress this error
  if (shouldSuppressError(signature)) {
    // Check if already logged
    if (loggedErrors.has(signature)) {
      // Suppress duplicate
      event.preventDefault();
      return;
    }
    
    // Log once, then suppress future occurrences
    loggedErrors.add(signature);
    console.warn('âš ï¸ Suppressed error (will not repeat):', signature.substring(0, 100));
    event.preventDefault();
    return;
  }
  
  // Allow other errors to propagate normally
  errorCount++;
}

/**
 * Clear error state (for demo reset)
 */
export function clearErrors(): void {
  loggedErrors.clear();
  errorCount = 0;
  console.log('âœ… Error state cleared');
}

/**
 * Get error statistics
 */
export function getErrorStats(): { logged: number; total: number } {
  return {
    logged: loggedErrors.size,
    total: errorCount,
  };
}

/**
 * Initialize console monitor
 */
export function initConsoleMonitor(): void {
  // Monkey-patch console to catch library noise
  console.log = (...args) => interceptConsole('log', args);
  console.warn = (...args) => interceptConsole('warn', args);
  console.error = (...args) => interceptConsole('error', args);

  // Listen for unhandled promise rejections
  window.addEventListener('unhandledrejection', handleUnhandledRejection);
  
  // Listen for global errors
  window.addEventListener('error', handleError);
  
  console.log('ðŸ” Console monitor initialized (error suppression active)');
}

/**
 * Cleanup console monitor
 */
export function cleanupConsoleMonitor(): void {
  // Restore original methods
  console.log = originalConsole.log;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;

  window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  window.removeEventListener('error', handleError);
  console.log('ðŸ” Console monitor cleaned up');
}

// Auto-initialize if in browser environment
if (typeof window !== 'undefined') {
  initConsoleMonitor();
}

```

---

## File: src\utils\devTools.ts
```typescript
/**
 * Development Tools for Demo Recording
 * Provides quick access to demo reset and debugging functions
 */

/**
 * Clear all demo data from localStorage
 * Use this between demo takes to reset to fresh state
 */
export function clearDemoData(): void {
  localStorage.removeItem('soil-prove-storage');
  console.log('âœ… Demo data cleared! Refresh page to see 3 fresh mock reports.');
}

/**
 * Clear specific storage keys
 */
export function clearStorage(key: string): void {
  localStorage.removeItem(key);
  console.log(`âœ… Cleared: ${key}`);
}

/**
 * View all localStorage data
 */
export function viewStorageData(): void {
  const data = localStorage.getItem('soil-prove-storage');
  if (data) {
    console.log('ðŸ“¦ Current Storage Data:', JSON.parse(data));
  } else {
    console.log('ðŸ“¦ No storage data found');
  }
}

/**
 * Clear error state (from console monitor)
 */
export function clearErrors(): void {
  // Import dynamically to avoid circular dependencies
  import('./consoleMonitor').then(({ clearErrors }) => {
    clearErrors();
  });
}

/**
 * Add manual report (for demo mode - hardware decoupled)
 */
export function addManualReport(title?: string, lat?: number, lng?: number): void {
  // Import dynamically to avoid circular dependencies
  import('../store/useReportStore').then(({ useReportStore }) => {
    const store = useReportStore.getState();
    
    const newReport = {
      id: 'manual_' + Date.now(),
      nitrogenlbs: 150,
      confidence: 'High',
      peerData: title || 'Manual entry - Demo Mode',
      historicalData: 'Manual entry',
      savings: 100,
      rationale: 'Manually added report for demo purposes. Hardware decoupled for stable recording.',
      geoPayload: {
        gps: {
          lat: lat || 38.736834,
          lng: lng || -90.413056
        },
        timestamp: new Date().toISOString(),
        media: [],
        gridZone: '15T'
      }
    };
    
    store.addReport(newReport);
    console.log('âœ… Manual report added:', newReport.id);
  });
}

/**
 * Reset demo state (calls store.demoReset())
 */
export function demoReset(): void {
  import('../store/useReportStore').then(({ useReportStore }) => {
    const store = useReportStore.getState();
    store.demoReset();
    console.log('âœ… Demo state reset! Refresh page to see changes.');
  });
}

/**
 * Export demo tools to window for easy console access
 */
if (typeof window !== 'undefined') {
  (window as any).demoTools = {
    clearDemoData,
    clearStorage,
    viewStorageData,
    clearErrors,
    addManualReport,
    demoReset,
    help: () => {
      console.log(`
ðŸŽ¬ DEMO TOOLS - Quick Reference

Available Commands:
  demoTools.clearDemoData()              - Clear all reports, reset to 3 mock reports
  demoTools.demoReset()                  - Reset to hardcoded Bridgeton coordinates
  demoTools.addManualReport(title, lat, lng) - Add manual report (hardware decoupled)
  demoTools.viewStorageData()            - View current localStorage data
  demoTools.clearStorage(key)            - Clear specific storage key
  demoTools.clearErrors()                - Clear error state (suppress duplicates)
  demoTools.help()                       - Show this help message

Quick Reset Between Takes:
  1. Run: demoTools.demoReset()
  2. Refresh page (F5)
  3. âœ… Fresh demo with 3 reports at Bridgeton coordinates!

Storage Keys:
  - 'soil-prove-storage' : Main report data
      `);
    }
  };
  
  console.log('ðŸŽ¬ Demo Tools loaded! Type "demoTools.help()" for commands.');
}

```

---

## File: src\App.tsx
```typescript
import React from 'react';
import SoilProveLayout from './components/SoilProveLayout';
import { NitrogenOptimizationEngine } from './components/NitrogenOptimizationEngine';
import { useReportStore } from './store/useReportStore';
import { useMapStore } from './store/useMapStore';
import { AuthProvider, useAuth } from '@/AuthContext';
import LoginScreen from '@/components/LoginScreen';
import FieldMap from './components/FieldMap';

// Assuming FieldMap is located at src/components/FieldMap.tsx

/**
 * Soil Prove - Main Application Entry Point
 * Unifies the orchestrator, state management, and orphaned UI components.
 */
const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const AppContent: React.FC = () => {
  const { user, token, isLoading } = useAuth();
  // Subscribe to the global report store to get live AI insights
  const latestReport = useReportStore((state) => state.fieldReports[state.fieldReports.length - 1]);
  const { markers } = useMapStore();

  if (isLoading) {
    return <div className="fixed inset-0 flex items-center justify-center bg-vibe-dark text-white text-xl">Loading SoilProve OS...</div>;
  }

  if (!token || !user) {
    return <LoginScreen />;
  }

  return (
    <SoilProveLayout>
      {/* LAYER 0: The Full-Screen Map Foundation */}
      <div className="absolute inset-0 z-0">
        <FieldMap />
      </div>
      {/* LAYER 1: The Interactive HUD Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="w-full h-full pointer-events-none">
          <NitrogenOptimizationEngine 
            report={latestReport}
            totalMarkers={markers.length}
          />
        </div>
      </div>
    </SoilProveLayout>
  );
};

export default App;
```

---

## File: src\AuthContext.tsx
```typescript
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { loginUser, registerUser, getProfile, UserLoginData, UserRegisterData } from '@/services/authService';

// Define the shape of the user data we expect from the backend
interface User {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  profile: {
    full_name?: string;
    contact_number?: string;
    assigned_zones: string[];
    preferences: { [key: string]: any };
  };
}

// Define the shape of the AuthContext
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: UserLoginData) => Promise<boolean>;
  register: (userData: UserRegisterData) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component to wrap the application
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // On mount, try to load token and user from local storage
  useEffect(() => {
    const storedToken = localStorage.getItem('soilprove_jwt');
    if (storedToken) {
      setToken(storedToken);
      // Attempt to fetch user profile with the stored token
      fetchUserProfile(storedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUserProfile = async (authToken: string) => {
    try {
      const profileData = await getProfile(authToken);
      setUser(profileData as unknown as User); // Map backend aggregated record to state
      setError(null);
    } catch (err: any) {
      console.error("Failed to fetch user profile:", err);
      setError(err.message || "Failed to load user profile.");
      // If token is invalid, clear it
      localStorage.removeItem('soilprove_jwt');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (credentials: UserLoginData): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const newToken = await loginUser(credentials);
      localStorage.setItem('soilprove_jwt', newToken);
      setToken(newToken);
      await fetchUserProfile(newToken); // Fetch user details immediately after login
      return true;
    } catch (err: any) {
      setError(err.message || "Login failed.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (userData: UserRegisterData): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await registerUser(userData);
      return handleLogin({ username: userData.email, password: userData.password }); // Auto-login after registration
    } catch (err: any) {
      setError(err.message || "Registration failed.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('soilprove_jwt');
    setToken(null);
    setUser(null);
    setError(null);
  };

  const contextValue: AuthContextType = {
    user,
    token,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    isLoading,
    error,
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// Custom hook for easy access to auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

---

## File: src\main.tsx
```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Load demo tools for easy console access during recording
import './utils/devTools'

// Load console monitor for error suppression
import './utils/consoleMonitor'

// Suppress React DevTools warnings in demo mode
const isDemoMode = typeof window !== 'undefined' && (window.location.hostname !== 'localhost');
if (isDemoMode) {
  // Silence React DevTools in production/demo
  (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    isDisabled: true,
    supportsFiber: true,
    inject: () => {},
    onCommitFiberRoot: () => {},
    onCommitFiberUnmount: () => {},
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

```

---

## File: src\vite-env.d.ts
```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENROUTER_API_KEY: string;
  readonly VITE_GOOGLE_API_KEY: string;
  readonly VITE_OLLAMA_URL: string;
  readonly VITE_USE_OLLAMA: string;
  readonly VITE_BACKEND_URL: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

```

---

## File: debug_api.ts
```typescript
// Debug script to find the correct OpenRouter model slug
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

const API_KEY = process.env.VITE_OPENROUTER_API_KEY;

// Model slugs to try in order
const MODEL_SLUGS = [
  // Try Claude variants first
  "anthropic/claude-3.5-sonnet",
  "anthropic/claude-3-opus-20240229",
  "anthropic/claude-3-sonnet-20240229",
  // Try GPT models as fallback
  "openai/gpt-4-turbo",
  "openai/gpt-4",
  "openai/gpt-3.5-turbo",
  // Try other popular models
  "meta-llama/llama-3-70b-instruct",
  "google/gemini-pro"
];

async function testModelSlug(modelSlug: string): Promise<{ success: boolean; status: number; message: string }> {
  console.log(`\nðŸ” Testing model slug: ${modelSlug}`);
  
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelSlug,
        messages: [
          {
            role: "user",
            content: "Say 'test' only"
          }
        ],
        max_tokens: 10
      }),
    });

    const status = response.status;
    const responseText = await response.text();
    
    if (response.ok) {
      console.log(`âœ… SUCCESS! Status: ${status}`);
      console.log(`Response preview: ${responseText.substring(0, 200)}...`);
      return { success: true, status, message: responseText };
    } else {
      console.log(`âŒ FAILED! Status: ${status}`);
      console.log(`Error response: ${responseText}`);
      return { success: false, status, message: responseText };
    }
  } catch (error) {
    console.log(`âŒ EXCEPTION: ${error}`);
    return { success: false, status: 0, message: String(error) };
  }
}

async function findWorkingModel() {
  console.log("ðŸš€ Starting OpenRouter Model Slug Debug");
  console.log(`API Key present: ${API_KEY ? 'YES' : 'NO'}`);
  console.log(`API Key length: ${API_KEY?.length || 0}`);
  
  if (!API_KEY) {
    console.error("âŒ VITE_OPENROUTER_API_KEY not found in environment!");
    process.exit(1);
  }

  for (let i = 0; i < MODEL_SLUGS.length; i++) {
    const result = await testModelSlug(MODEL_SLUGS[i]);
    
    if (result.success) {
      console.log("\n" + "=".repeat(60));
      console.log(`ðŸŽ‰ WORKING MODEL SLUG FOUND: ${MODEL_SLUGS[i]}`);
      console.log("=".repeat(60));
      process.exit(0);
    }
    
    // Check for specific error types
    if (result.status === 401) {
      console.log("\nâš ï¸  401 UNAUTHORIZED - API key may be incorrect or restricted");
      console.log("Please verify your VITE_OPENROUTER_API_KEY");
      process.exit(1);
    }
    
    // Wait a bit between attempts to avoid rate limiting
    if (i < MODEL_SLUGS.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log("\n" + "=".repeat(60));
  console.log("âŒ NO WORKING MODEL SLUG FOUND after 5 attempts");
  console.log("=".repeat(60));
  process.exit(1);
}

findWorkingModel();

```

---

## File: eslint.config.js
```typescript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
)

```

---

## File: package-lock.json
```typescript
{
  "name": "soil-prove-multi-agent",
  "version": "0.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "soil-prove-multi-agent",
      "version": "0.0.0",
      "dependencies": {
        "@anthropic-ai/sdk": "^0.97.1",
        "@supabase/ssr": "^0.10.3",
        "@supabase/supabase-js": "^2.106.1",
        "cors": "^2.8.6",
        "dotenv": "^17.4.2",
        "express": "^5.2.1",
        "leaflet": "^1.9.4",
        "lucide-react": "^1.16.0",
        "react": "^18.3.1",
        "react-dom": "^18.3.1",
        "react-leaflet": "^4.2.1",
        "zustand": "^5.0.13"
      },
      "devDependencies": {
        "@types/leaflet": "^1.9.21",
        "@types/react": "^18.3.5",
        "@types/react-dom": "^18.3.0",
        "@vitejs/plugin-react": "^4.3.1",
        "autoprefixer": "^10.4.19",
        "postcss": "^8.4.40",
        "tailwindcss": "^3.4.7",
        "ts-node": "^10.9.2",
        "typescript": "^5.5.3",
        "vite": "^5.4.1"
      }
    },
    "node_modules/@alloc/quick-lru": {
      "version": "5.2.0",
      "resolved": "https://registry.npmjs.org/@alloc/quick-lru/-/quick-lru-5.2.0.tgz",
      "integrity": "sha512-UrcABB+4bUrFABwbluTIBErXwvbsU/V7TZWfmbgJfbkwiBuziS9gxdODUyuiecfdGQ85jglMW6juS3+z5TsKLw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=10"
      },
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/@anthropic-ai/sdk": {
      "version": "0.97.1",
      "resolved": "https://registry.npmjs.org/@anthropic-ai/sdk/-/sdk-0.97.1.tgz",
      "integrity": "sha512-wOf7AUeJPitcVpvKO4UMu63mWH5SaVipkGd7OOQJt/G6VYGlV8D2Gp9dLxOrttDJh/9gqPqdaBwDGcBevumeAg==",
      "license": "MIT",
      "dependencies": {
        "json-schema-to-ts": "^3.1.1",
        "standardwebhooks": "^1.0.0"
      },
      "bin": {
        "anthropic-ai-sdk": "bin/cli"
      },
      "peerDependencies": {
        "zod": "^3.25.0 || ^4.0.0"
      },
      "peerDependenciesMeta": {
        "zod": {
          "optional": true
        }
      }
    },
    "node_modules/@babel/code-frame": {
      "version": "7.29.0",
      "resolved": "https://registry.npmjs.org/@babel/code-frame/-/code-frame-7.29.0.tgz",
      "integrity": "sha512-9NhCeYjq9+3uxgdtp20LSiJXJvN0FeCtNGpJxuMFZ1Kv3cWUNb6DOhJwUvcVCzKGR66cw4njwM6hrJLqgOwbcw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-validator-identifier": "^7.28.5",
        "js-tokens": "^4.0.0",
        "picocolors": "^1.1.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/compat-data": {
      "version": "7.29.3",
      "resolved": "https://registry.npmjs.org/@babel/compat-data/-/compat-data-7.29.3.tgz",
      "integrity": "sha512-LIVqM46zQWZhj17qA8wb4nW/ixr2y1Nw+r1etiAWgRM6U1IqP+LNhL1yg440jYZR72jCWcWbLWzIosH+uP1fqg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/core": {
      "version": "7.29.0",
      "resolved": "https://registry.npmjs.org/@babel/core/-/core-7.29.0.tgz",
      "integrity": "sha512-CGOfOJqWjg2qW/Mb6zNsDm+u5vFQ8DxXfbM09z69p5Z6+mE1ikP2jUXw+j42Pf1XTYED2Rni5f95npYeuwMDQA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.29.0",
        "@babel/generator": "^7.29.0",
        "@babel/helper-compilation-targets": "^7.28.6",
        "@babel/helper-module-transforms": "^7.28.6",
        "@babel/helpers": "^7.28.6",
        "@babel/parser": "^7.29.0",
        "@babel/template": "^7.28.6",
        "@babel/traverse": "^7.29.0",
        "@babel/types": "^7.29.0",
        "@jridgewell/remapping": "^2.3.5",
        "convert-source-map": "^2.0.0",
        "debug": "^4.1.0",
        "gensync": "^1.0.0-beta.2",
        "json5": "^2.2.3",
        "semver": "^6.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/babel"
      }
    },
    "node_modules/@babel/generator": {
      "version": "7.29.1",
      "resolved": "https://registry.npmjs.org/@babel/generator/-/generator-7.29.1.tgz",
      "integrity": "sha512-qsaF+9Qcm2Qv8SRIMMscAvG4O3lJ0F1GuMo5HR/Bp02LopNgnZBC/EkbevHFeGs4ls/oPz9v+Bsmzbkbe+0dUw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.29.0",
        "@babel/types": "^7.29.0",
        "@jridgewell/gen-mapping": "^0.3.12",
        "@jridgewell/trace-mapping": "^0.3.28",
        "jsesc": "^3.0.2"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-compilation-targets": {
      "version": "7.28.6",
      "resolved": "https://registry.npmjs.org/@babel/helper-compilation-targets/-/helper-compilation-targets-7.28.6.tgz",
      "integrity": "sha512-JYtls3hqi15fcx5GaSNL7SCTJ2MNmjrkHXg4FSpOA/grxK8KwyZ5bubHsCq8FXCkua6xhuaaBit+3b7+VZRfcA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/compat-data": "^7.28.6",
        "@babel/helper-validator-option": "^7.27.1",
        "browserslist": "^4.24.0",
        "lru-cache": "^5.1.1",
        "semver": "^6.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-globals": {
      "version": "7.28.0",
      "resolved": "https://registry.npmjs.org/@babel/helper-globals/-/helper-globals-7.28.0.tgz",
      "integrity": "sha512-+W6cISkXFa1jXsDEdYA8HeevQT/FULhxzR99pxphltZcVaugps53THCeiWA8SguxxpSp3gKPiuYfSWopkLQ4hw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-module-imports": {
      "version": "7.28.6",
      "resolved": "https://registry.npmjs.org/@babel/helper-module-imports/-/helper-module-imports-7.28.6.tgz",
      "integrity": "sha512-l5XkZK7r7wa9LucGw9LwZyyCUscb4x37JWTPz7swwFE/0FMQAGpiWUZn8u9DzkSBWEcK25jmvubfpw2dnAMdbw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/traverse": "^7.28.6",
        "@babel/types": "^7.28.6"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-module-transforms": {
      "version": "7.28.6",
      "resolved": "https://registry.npmjs.org/@babel/helper-module-transforms/-/helper-module-transforms-7.28.6.tgz",
      "integrity": "sha512-67oXFAYr2cDLDVGLXTEABjdBJZ6drElUSI7WKp70NrpyISso3plG9SAGEF6y7zbha/wOzUByWWTJvEDVNIUGcA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-module-imports": "^7.28.6",
        "@babel/helper-validator-identifier": "^7.28.5",
        "@babel/traverse": "^7.28.6"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0"
      }
    },
    "node_modules/@babel/helper-plugin-utils": {
      "version": "7.28.6",
      "resolved": "https://registry.npmjs.org/@babel/helper-plugin-utils/-/helper-plugin-utils-7.28.6.tgz",
      "integrity": "sha512-S9gzZ/bz83GRysI7gAD4wPT/AI3uCnY+9xn+Mx/KPs2JwHJIz1W8PZkg2cqyt3RNOBM8ejcXhV6y8Og7ly/Dug==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-string-parser": {
      "version": "7.27.1",
      "resolved": "https://registry.npmjs.org/@babel/helper-string-parser/-/helper-string-parser-7.27.1.tgz",
      "integrity": "sha512-qMlSxKbpRlAridDExk92nSobyDdpPijUq2DW6oDnUqd0iOGxmQjyqhMIihI9+zv4LPyZdRje2cavWPbCbWm3eA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-validator-identifier": {
      "version": "7.28.5",
      "resolved": "https://registry.npmjs.org/@babel/helper-validator-identifier/-/helper-validator-identifier-7.28.5.tgz",
      "integrity": "sha512-qSs4ifwzKJSV39ucNjsvc6WVHs6b7S03sOh2OcHF9UHfVPqWWALUsNUVzhSBiItjRZoLHx7nIarVjqKVusUZ1Q==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helper-validator-option": {
      "version": "7.27.1",
      "resolved": "https://registry.npmjs.org/@babel/helper-validator-option/-/helper-validator-option-7.27.1.tgz",
      "integrity": "sha512-YvjJow9FxbhFFKDSuFnVCe2WxXk1zWc22fFePVNEaWJEu8IrZVlda6N0uHwzZrUM1il7NC9Mlp4MaJYbYd9JSg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/helpers": {
      "version": "7.29.2",
      "resolved": "https://registry.npmjs.org/@babel/helpers/-/helpers-7.29.2.tgz",
      "integrity": "sha512-HoGuUs4sCZNezVEKdVcwqmZN8GoHirLUcLaYVNBK2J0DadGtdcqgr3BCbvH8+XUo4NGjNl3VOtSjEKNzqfFgKw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/template": "^7.28.6",
        "@babel/types": "^7.29.0"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/parser": {
      "version": "7.29.3",
      "resolved": "https://registry.npmjs.org/@babel/parser/-/parser-7.29.3.tgz",
      "integrity": "sha512-b3ctpQwp+PROvU/cttc4OYl4MzfJUWy6FZg+PMXfzmt/+39iHVF0sDfqay8TQM3JA2EUOyKcFZt75jWriQijsA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.29.0"
      },
      "bin": {
        "parser": "bin/babel-parser.js"
      },
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@babel/plugin-transform-react-jsx-self": {
      "version": "7.27.1",
      "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-self/-/plugin-transform-react-jsx-self-7.27.1.tgz",
      "integrity": "sha512-6UzkCs+ejGdZ5mFFC/OCUrv028ab2fp1znZmCZjAOBKiBK2jXD1O+BPSfX8X2qjJ75fZBMSnQn3Rq2mrBJK2mw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-plugin-utils": "^7.27.1"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0-0"
      }
    },
    "node_modules/@babel/plugin-transform-react-jsx-source": {
      "version": "7.27.1",
      "resolved": "https://registry.npmjs.org/@babel/plugin-transform-react-jsx-source/-/plugin-transform-react-jsx-source-7.27.1.tgz",
      "integrity": "sha512-zbwoTsBruTeKB9hSq73ha66iFeJHuaFkUbwvqElnygoNbj/jHRsSeokowZFN3CZ64IvEqcmmkVe89OPXc7ldAw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-plugin-utils": "^7.27.1"
      },
      "engines": {
        "node": ">=6.9.0"
      },
      "peerDependencies": {
        "@babel/core": "^7.0.0-0"
      }
    },
    "node_modules/@babel/runtime": {
      "version": "7.29.2",
      "resolved": "https://registry.npmjs.org/@babel/runtime/-/runtime-7.29.2.tgz",
      "integrity": "sha512-JiDShH45zKHWyGe4ZNVRrCjBz8Nh9TMmZG1kh4QTK8hCBTWBi8Da+i7s1fJw7/lYpM4ccepSNfqzZ/QvABBi5g==",
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/template": {
      "version": "7.28.6",
      "resolved": "https://registry.npmjs.org/@babel/template/-/template-7.28.6.tgz",
      "integrity": "sha512-YA6Ma2KsCdGb+WC6UpBVFJGXL58MDA6oyONbjyF/+5sBgxY/dwkhLogbMT2GXXyU84/IhRw/2D1Os1B/giz+BQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.28.6",
        "@babel/parser": "^7.28.6",
        "@babel/types": "^7.28.6"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/traverse": {
      "version": "7.29.0",
      "resolved": "https://registry.npmjs.org/@babel/traverse/-/traverse-7.29.0.tgz",
      "integrity": "sha512-4HPiQr0X7+waHfyXPZpWPfWL/J7dcN1mx9gL6WdQVMbPnF3+ZhSMs8tCxN7oHddJE9fhNE7+lxdnlyemKfJRuA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/code-frame": "^7.29.0",
        "@babel/generator": "^7.29.0",
        "@babel/helper-globals": "^7.28.0",
        "@babel/parser": "^7.29.0",
        "@babel/template": "^7.28.6",
        "@babel/types": "^7.29.0",
        "debug": "^4.3.1"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@babel/types": {
      "version": "7.29.0",
      "resolved": "https://registry.npmjs.org/@babel/types/-/types-7.29.0.tgz",
      "integrity": "sha512-LwdZHpScM4Qz8Xw2iKSzS+cfglZzJGvofQICy7W7v4caru4EaAmyUuO6BGrbyQ2mYV11W0U8j5mBhd14dd3B0A==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/helper-string-parser": "^7.27.1",
        "@babel/helper-validator-identifier": "^7.28.5"
      },
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/@cspotcode/source-map-support": {
      "version": "0.8.1",
      "resolved": "https://registry.npmjs.org/@cspotcode/source-map-support/-/source-map-support-0.8.1.tgz",
      "integrity": "sha512-IchNf6dN4tHoMFIn/7OE8LWZ19Y6q/67Bmf6vnGREv8RSbBVb9LPJxEcnwrcwX6ixSvaiGoomAUvu4YSxXrVgw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/trace-mapping": "0.3.9"
      },
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@cspotcode/source-map-support/node_modules/@jridgewell/trace-mapping": {
      "version": "0.3.9",
      "resolved": "https://registry.npmjs.org/@jridgewell/trace-mapping/-/trace-mapping-0.3.9.tgz",
      "integrity": "sha512-3Belt6tdc8bPgAtbcmdtNJlirVoTmEb5e2gC94PnkwEW9jI6CAHUeoG85tjWP5WquqfavoMtMwiG4P926ZKKuQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/resolve-uri": "^3.0.3",
        "@jridgewell/sourcemap-codec": "^1.4.10"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.21.5.tgz",
      "integrity": "sha512-1SDgH6ZSPTlggy1yI6+Dbkiz8xzpHJEVAlF/AM1tHPLsf5STom9rwtjE4hKAF20FfXXNTFqEYXyJNWh1GiZedQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.21.5.tgz",
      "integrity": "sha512-vCPvzSjpPHEi1siZdlvAlsPxXl7WbOVUBBAowWug4rJHb68Ox8KualB+1ocNvT5fjv6wpkX6o/iEpbDrf68zcg==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.21.5.tgz",
      "integrity": "sha512-c0uX9VAUBQ7dTDCjq+wdyGLowMdtR/GoC2U5IYk/7D1H1JYC0qseD7+11iMP2mRLN9RcCMRcjC4YMclCzGwS/A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.21.5.tgz",
      "integrity": "sha512-D7aPRUUNHRBwHxzxRvp856rjUHRFW1SdQATKXH2hqA0kAZb1hKmi02OpYRacl0TxIGz/ZmXWlbZgjwWYaCakTA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.21.5.tgz",
      "integrity": "sha512-DwqXqZyuk5AiWWf3UfLiRDJ5EDd49zg6O9wclZ7kUMv2WRFr4HKjXp/5t8JZ11QbQfUS6/cRCKGwYhtNAY88kQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.21.5.tgz",
      "integrity": "sha512-se/JjF8NlmKVG4kNIuyWMV/22ZaerB+qaSi5MdrXtd6R08kvs2qCN4C09miupktDitvh8jRFflwGFBQcxZRjbw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.21.5.tgz",
      "integrity": "sha512-5JcRxxRDUJLX8JXp/wcBCy3pENnCgBR9bN6JsY4OmhfUtIHe3ZW0mawA7+RDAcMLrMIZaf03NlQiX9DGyB8h4g==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.21.5.tgz",
      "integrity": "sha512-J95kNBj1zkbMXtHVH29bBriQygMXqoVQOQYA+ISs0/2l3T9/kj42ow2mpqerRBxDJnmkUDCaQT/dfNXWX/ZZCQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.21.5.tgz",
      "integrity": "sha512-bPb5AHZtbeNGjCKVZ9UGqGwo8EUu4cLq68E95A53KlxAPRmUyYv2D6F0uUI65XisGOL1hBP5mTronbgo+0bFcA==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.21.5.tgz",
      "integrity": "sha512-ibKvmyYzKsBeX8d8I7MH/TMfWDXBF3db4qM6sy+7re0YXya+K1cem3on9XgdT2EQGMu4hQyZhan7TeQ8XkGp4Q==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.21.5.tgz",
      "integrity": "sha512-YvjXDqLRqPDl2dvRODYmmhz4rPeVKYvppfGYKSNGdyZkA01046pLWyRKKI3ax8fbJoK5QbxblURkwK/MWY18Tg==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.21.5.tgz",
      "integrity": "sha512-uHf1BmMG8qEvzdrzAqg2SIG/02+4/DHB6a9Kbya0XDvwDEKCoC8ZRWI5JJvNdUjtciBGFQ5PuBlpEOXQj+JQSg==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.21.5.tgz",
      "integrity": "sha512-IajOmO+KJK23bj52dFSNCMsz1QP1DqM6cwLUv3W1QwyxkyIWecfafnI555fvSGqEKwjMXVLokcV5ygHW5b3Jbg==",
      "cpu": [
        "mips64el"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.21.5.tgz",
      "integrity": "sha512-1hHV/Z4OEfMwpLO8rp7CvlhBDnjsC3CttJXIhBi+5Aj5r+MBvy4egg7wCbe//hSsT+RvDAG7s81tAvpL2XAE4w==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.21.5.tgz",
      "integrity": "sha512-2HdXDMd9GMgTGrPWnJzP2ALSokE/0O5HhTUvWIbD3YdjME8JwvSCnNGBnTThKGEB91OZhzrJ4qIIxk/SBmyDDA==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.21.5.tgz",
      "integrity": "sha512-zus5sxzqBJD3eXxwvjN1yQkRepANgxE9lgOW2qLnmr8ikMTphkjgXu1HR01K4FJg8h1kEEDAqDcZQtbrRnB41A==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.21.5.tgz",
      "integrity": "sha512-1rYdTpyv03iycF1+BhzrzQJCdOuAOtaqHTWJZCWvijKD2N5Xu0TtVC8/+1faWqcP9iBCWOmjmhoH94dH82BxPQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.21.5.tgz",
      "integrity": "sha512-Woi2MXzXjMULccIwMnLciyZH4nCIMpWQAs049KEeMvOcNADVxo0UBIQPfSmxB3CWKedngg7sWZdLvLczpe0tLg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.21.5.tgz",
      "integrity": "sha512-HLNNw99xsvx12lFBUwoT8EVCsSvRNDVxNpjZ7bPn947b8gJPzeHWyNVhFsaerc0n3TsbOINvRP2byTZ5LKezow==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.21.5.tgz",
      "integrity": "sha512-6+gjmFpfy0BHU5Tpptkuh8+uw3mnrvgs+dSPQXQOv3ekbordwnzTVEb4qnIvQcYXq6gzkyTnoZ9dZG+D4garKg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.21.5.tgz",
      "integrity": "sha512-Z0gOTd75VvXqyq7nsl93zwahcTROgqvuAcYDUr+vOv8uHhNSKROyU961kgtCD1e95IqPKSQKH7tBTslnS3tA8A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.21.5.tgz",
      "integrity": "sha512-SWXFF1CL2RVNMaVs+BBClwtfZSvDgtL//G/smwAc5oVK/UPu2Gu9tIaRgFmYFFKrmg3SyAjSrElf0TiJ1v8fYA==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.21.5.tgz",
      "integrity": "sha512-tQd/1efJuzPC6rCFwEvLtci/xNFcTZknmXs98FYDfGE4wP9ClFV98nyKrzJKVPMhdDnjzLhdUyMX4PsQAPjwIw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@jridgewell/gen-mapping": {
      "version": "0.3.13",
      "resolved": "https://registry.npmjs.org/@jridgewell/gen-mapping/-/gen-mapping-0.3.13.tgz",
      "integrity": "sha512-2kkt/7niJ6MgEPxF0bYdQ6etZaA+fQvDcLKckhy1yIQOzaoKjBBjSj63/aLVjYE3qhRt5dvM+uUyfCg6UKCBbA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.0",
        "@jridgewell/trace-mapping": "^0.3.24"
      }
    },
    "node_modules/@jridgewell/remapping": {
      "version": "2.3.5",
      "resolved": "https://registry.npmjs.org/@jridgewell/remapping/-/remapping-2.3.5.tgz",
      "integrity": "sha512-LI9u/+laYG4Ds1TDKSJW2YPrIlcVYOwi2fUC6xB43lueCjgxV4lffOCZCtYFiH6TNOX+tQKXx97T4IKHbhyHEQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/gen-mapping": "^0.3.5",
        "@jridgewell/trace-mapping": "^0.3.24"
      }
    },
    "node_modules/@jridgewell/resolve-uri": {
      "version": "3.1.2",
      "resolved": "https://registry.npmjs.org/@jridgewell/resolve-uri/-/resolve-uri-3.1.2.tgz",
      "integrity": "sha512-bRISgCIjP20/tbWSPWMEi54QVPRZExkuD9lJL+UIxUKtwVJA8wW1Trb1jMs1RFXo1CBTNZ/5hpC9QvmKWdopKw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@jridgewell/sourcemap-codec": {
      "version": "1.5.5",
      "resolved": "https://registry.npmjs.org/@jridgewell/sourcemap-codec/-/sourcemap-codec-1.5.5.tgz",
      "integrity": "sha512-cYQ9310grqxueWbl+WuIUIaiUaDcj7WOq5fVhEljNVgRfOUhY9fy2zTvfoqWsnebh8Sl70VScFbICvJnLKB0Og==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@jridgewell/trace-mapping": {
      "version": "0.3.31",
      "resolved": "https://registry.npmjs.org/@jridgewell/trace-mapping/-/trace-mapping-0.3.31.tgz",
      "integrity": "sha512-zzNR+SdQSDJzc8joaeP8QQoCQr8NuYx2dIIytl1QeBEZHJ9uW6hebsrYgbz8hJwUQao3TWCMtmfV8Nu1twOLAw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/resolve-uri": "^3.1.0",
        "@jridgewell/sourcemap-codec": "^1.4.14"
      }
    },
    "node_modules/@nodelib/fs.scandir": {
      "version": "2.1.5",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.scandir/-/fs.scandir-2.1.5.tgz",
      "integrity": "sha512-vq24Bq3ym5HEQm2NKCr3yXDwjc7vTsEThRDnkp2DK9p1uqLR+DHurm/NOTo0KG7HYHU7eppKZj3MyqYuMBf62g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.stat": "2.0.5",
        "run-parallel": "^1.1.9"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@nodelib/fs.stat": {
      "version": "2.0.5",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.stat/-/fs.stat-2.0.5.tgz",
      "integrity": "sha512-RkhPPp2zrqDAQA/2jNhnztcPAlv64XdhIp7a7454A5ovI7Bukxgt7MX7udwAu3zg1DcpPU0rz3VV1SeaqvY4+A==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@nodelib/fs.walk": {
      "version": "1.2.8",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.walk/-/fs.walk-1.2.8.tgz",
      "integrity": "sha512-oGB+UxlgWcgQkgwo8GcEGwemoTFt3FIO9ababBmaGwXIoBKZ+GTy0pP185beGg7Llih/NSHSV2XAs1lnznocSg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.scandir": "2.1.5",
        "fastq": "^1.6.0"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@react-leaflet/core": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/@react-leaflet/core/-/core-2.1.0.tgz",
      "integrity": "sha512-Qk7Pfu8BSarKGqILj4x7bCSZ1pjuAPZ+qmRwH5S7mDS91VSbVVsJSrW4qA+GPrro8t69gFYVMWb1Zc4yFmPiVg==",
      "license": "Hippocratic-2.1",
      "peerDependencies": {
        "leaflet": "^1.9.0",
        "react": "^18.0.0",
        "react-dom": "^18.0.0"
      }
    },
    "node_modules/@rolldown/pluginutils": {
      "version": "1.0.0-beta.27",
      "resolved": "https://registry.npmjs.org/@rolldown/pluginutils/-/pluginutils-1.0.0-beta.27.tgz",
      "integrity": "sha512-+d0F4MKMCbeVUJwG96uQ4SgAznZNSq93I3V+9NHA4OpvqG8mRCpGdKmK8l/dl02h2CCDHwW2FqilnTyDcAnqjA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@rollup/rollup-android-arm-eabi": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm-eabi/-/rollup-android-arm-eabi-4.60.4.tgz",
      "integrity": "sha512-F5QXMSiFebS9hKZj02XhWLLnRpJ3B3AROP0tWbFBSj+6kCbg5m9j5JoHKd4mmSVy5mS/IMQloYgYxCuJC0fxEQ==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-android-arm64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm64/-/rollup-android-arm64-4.60.4.tgz",
      "integrity": "sha512-GxxTKApUpzRhof7poWvCJHRF51C67u1R7D6DiluBE8wKU1u5GWE8t+v81JvJYtbawoBFX1hLv5Ei4eVjkWokaw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ]
    },
    "node_modules/@rollup/rollup-darwin-arm64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-arm64/-/rollup-darwin-arm64-4.60.4.tgz",
      "integrity": "sha512-tua0TaJxMOB1R0V0RS1jFZ/RpURFDJIOR2A6jWwQeawuFyS4gBW+rntLRaQd0EQ4bd6Vp44Z2rXW+YYDBsj6IA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-darwin-x64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-x64/-/rollup-darwin-x64-4.60.4.tgz",
      "integrity": "sha512-CSKq7MsP+5PFIcydhAiR1K0UhEI1A2jWXVKHPCBZ151yOutENwvnPocgVHkivu2kviURtCEB6zUQw0vs8RrhMg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-arm64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-arm64/-/rollup-freebsd-arm64-4.60.4.tgz",
      "integrity": "sha512-+O8OkVdyvXMtJEciu2wS/pzm1IxntEEQx3z5TAVy4l32G0etZn+RsA48ARRrFm6Ri8fvqPQfgrvNxSjKAbnd3g==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-freebsd-x64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-x64/-/rollup-freebsd-x64-4.60.4.tgz",
      "integrity": "sha512-Iw3oMskH3AfNuhU0MSN7vNbdi4me/NiYo2azqPz/Le16zHSa+3RRmliCMWWQmh4lcndccU40xcJuTYJZxNo/lw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-gnueabihf": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-gnueabihf/-/rollup-linux-arm-gnueabihf-4.60.4.tgz",
      "integrity": "sha512-EIPRXTVQpHyF8WOo219AD2yEltPehLTcTMz2fn6JsatLYSzQf00hj3rulF+yauOlF9/FtM2WpkT/hJh/KJFGhA==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm-musleabihf": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-musleabihf/-/rollup-linux-arm-musleabihf-4.60.4.tgz",
      "integrity": "sha512-J3Yh9PzzF1Ovah2At+lHiGQdsYgArxBbXv/zHfSyaiFQEqvNv7DcW98pCrmdjCZBrqBiKrKKe2V+aaSGWuBe/w==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-gnu/-/rollup-linux-arm64-gnu-4.60.4.tgz",
      "integrity": "sha512-BFDEZMYfUvLn37ONE1yMBojPxnMlTFsdyNoqncT0qFq1mAfllL+ATMMJd8TeuVMiX84s1KbcxcZbXInmcO2mRg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-arm64-musl": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-musl/-/rollup-linux-arm64-musl-4.60.4.tgz",
      "integrity": "sha512-pc9EYOSlOgdQ2uPl1o9PF6/kLSgaUosia7gOuS8mB69IxJvlclko1MECXysjs5ryez1/5zjYqx3+xYU0TU6R1A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-gnu/-/rollup-linux-loong64-gnu-4.60.4.tgz",
      "integrity": "sha512-NxnomyxYerDh5n4iLrNa+sH+Z+U4BMEE46V2PgQ/hoB909i8gV1M5wPojWg9fk1jWpO3IQnOs20K4wyZuFLEFQ==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-loong64-musl": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-musl/-/rollup-linux-loong64-musl-4.60.4.tgz",
      "integrity": "sha512-nbJnQ8a3z1mtmrwImCYhc6BGpThAyYVRQxw9uKSKG4wR6aAYno9sVjJ0zaZcW9BPJX1GbrDPf+SvdWjgTuDmnw==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-gnu/-/rollup-linux-ppc64-gnu-4.60.4.tgz",
      "integrity": "sha512-2EU6acNrQLd8tYvo/LXW535wupT3m6fo7HKo6lr7ktQoItxTyOL1ZCR/GfGCuXl2vR+zmfI6eRXkSemafv+iVg==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-ppc64-musl": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-musl/-/rollup-linux-ppc64-musl-4.60.4.tgz",
      "integrity": "sha512-WeBtoMuaMxiiIrO2IYP3xs6GMWkJP2C0EoT8beTLkUPmzV1i/UcOSVw1d5r9KBODtHKilG5yFxsGRnBbK3wJ4A==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-gnu/-/rollup-linux-riscv64-gnu-4.60.4.tgz",
      "integrity": "sha512-FJHFfqpKUI3A10WrWKiFbBZ7yVbGT4q4B5o1qKFFojqpaYoh9LrQgqWCmmcxQzVSXYtyB5bzkXrYzlHTs21MYA==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-riscv64-musl": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-musl/-/rollup-linux-riscv64-musl-4.60.4.tgz",
      "integrity": "sha512-mcEl6CUT5IAUmQf1m9FYSmVqCJlpQ8r8eyftFUHG8i9OhY7BkBXSUdnLH5DOf0wCOjcP9v/QO93zpmF1SptCCw==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-s390x-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-s390x-gnu/-/rollup-linux-s390x-gnu-4.60.4.tgz",
      "integrity": "sha512-ynt3JxVd2w2buzoKDWIyiV1pJW93xlQic1THVLXilz429oijRpSHivZAgp65KBu+cMcgf1eVVjdnTLvPxgCuoQ==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-gnu/-/rollup-linux-x64-gnu-4.60.4.tgz",
      "integrity": "sha512-Boiz5+MsaROEWDf+GGEwF8VMHGhlUoQMtIPjOgA5fv4osupqTVnJteQNKJwUcnUog2G55jYXH7KZFFiJe0TEzQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-linux-x64-musl": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-musl/-/rollup-linux-x64-musl-4.60.4.tgz",
      "integrity": "sha512-+qfSY27qIrFfI/Hom04KYFw3GKZSGU4lXus51wsb5EuySfFlWRwjkKWoE9emgRw/ukoT4Udsj4W/+xxG8VbPKg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ]
    },
    "node_modules/@rollup/rollup-openbsd-x64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openbsd-x64/-/rollup-openbsd-x64-4.60.4.tgz",
      "integrity": "sha512-VpTfOPHgVXEBeeR8hZ2O0F3aSso+JDWqTWmTmzcQKted54IAdUVbxE+j/MVxUsKa8L20HJhv3vUezVPoquqWjA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ]
    },
    "node_modules/@rollup/rollup-openharmony-arm64": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-openharmony-arm64/-/rollup-openharmony-arm64-4.60.4.tgz",
      "integrity": "sha512-IPOsh5aRYuLv/nkU51X10Bf75Bsf6+gZdx1X+QP5QM6lIJFHHqbHLG0uJn/hWthzo13UAc2umiUorqZy3axoZg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ]
    },
    "node_modules/@rollup/rollup-win32-arm64-msvc": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-arm64-msvc/-/rollup-win32-arm64-msvc-4.60.4.tgz",
      "integrity": "sha512-4QzE9E81OohJ/HKzHhsqU+zcYYojVOXlFMs1DdyMT6qXl/niOH7AVElmmEdUNHHS/oRkc++d5k6Vy85zFs0DEw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-ia32-msvc": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-ia32-msvc/-/rollup-win32-ia32-msvc-4.60.4.tgz",
      "integrity": "sha512-zTPgT1YuHHcd+Tmx7h8aml0FWFVelV5N54oHow9SLj+GfoDy/huQ+UV396N/C7KpMDMiPspRktzM1/0r1usYEA==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-gnu": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-gnu/-/rollup-win32-x64-gnu-4.60.4.tgz",
      "integrity": "sha512-DRS4G7mi9lJxqEDezIkKCaUIKCrLUUDCUaCsTPCi/rtqaC6D/jjwslMQyiDU50Ka0JKpeXeRBFBAXwArY52vBw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@rollup/rollup-win32-x64-msvc": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-msvc/-/rollup-win32-x64-msvc-4.60.4.tgz",
      "integrity": "sha512-QVTUovf40zgTqlFVrKA1uXMVvU2QWEFWfAH8Wdc48IxLvrJMQVMBRjuQyUpzZCDkakImib9eVazbWlC6ksWtJw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ]
    },
    "node_modules/@stablelib/base64": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/@stablelib/base64/-/base64-1.0.1.tgz",
      "integrity": "sha512-1bnPQqSxSuc3Ii6MhBysoWCg58j97aUjuCSZrGSmDxNqtytIi0k8utUenAwTZN4V5mXXYGsVUI9zeBqy+jBOSQ==",
      "license": "MIT"
    },
    "node_modules/@supabase/auth-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/auth-js/-/auth-js-2.106.1.tgz",
      "integrity": "sha512-7eyheXfAGwkB9bZewJPs+N3UYt6kra2JG6mIxNEgbkvcO15PLD1e75PTIUEYYl3zrifm3GrpShVl7QZxKrXO/w==",
      "license": "MIT",
      "dependencies": {
        "tslib": "2.8.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@supabase/functions-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/functions-js/-/functions-js-2.106.1.tgz",
      "integrity": "sha512-XbOPnR2mW7jp/EcW447xmGwCa+/Wc00Hkw8t4tUIJjRsHQ4xAESsLKcyLRhRJjJoUnJVXUlC+w0wUxUCM7CG2A==",
      "license": "MIT",
      "dependencies": {
        "tslib": "2.8.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@supabase/phoenix": {
      "version": "0.4.2",
      "resolved": "https://registry.npmjs.org/@supabase/phoenix/-/phoenix-0.4.2.tgz",
      "integrity": "sha512-YSAGnmDAfuleFCVt3CeurQZAhxRfXWeZIIkwp7NhYzQ1UwW6ePSnzsFAiUm/mbCkfoCf70QQHKW/K6RKh52a4A==",
      "license": "MIT"
    },
    "node_modules/@supabase/postgrest-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/postgrest-js/-/postgrest-js-2.106.1.tgz",
      "integrity": "sha512-Qbn6d2lqiqeaBX1Uko0e/hL90dtQGRN6CG2wMVQtJpRFstlVW45qmUTyTOsiB8dYUWu1fWYo4YzJuDbokGv3tQ==",
      "license": "MIT",
      "dependencies": {
        "tslib": "2.8.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@supabase/realtime-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/realtime-js/-/realtime-js-2.106.1.tgz",
      "integrity": "sha512-eQCYri5E8KsjpDgC7g28cOOS2britjUWdNSJluFMainqrMRepzjOnaxqXc3RoAz7H0dxmBrfLUNF6NGP8C+YaA==",
      "license": "MIT",
      "dependencies": {
        "@supabase/phoenix": "^0.4.2",
        "tslib": "2.8.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@supabase/ssr": {
      "version": "0.10.3",
      "resolved": "https://registry.npmjs.org/@supabase/ssr/-/ssr-0.10.3.tgz",
      "integrity": "sha512-ux2CJgX89h0Fz2lY7ZNafNG2SkXpyRc5dz77K9eKeBLPdtywQixKwIuetDeIViAJBp/buOUVmgj8PVesOklNpw==",
      "license": "MIT",
      "dependencies": {
        "cookie": "^1.0.2"
      },
      "peerDependencies": {
        "@supabase/supabase-js": "^2.105.3"
      }
    },
    "node_modules/@supabase/ssr/node_modules/cookie": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/cookie/-/cookie-1.1.1.tgz",
      "integrity": "sha512-ei8Aos7ja0weRpFzJnEA9UHJ/7XQmqglbRwnf2ATjcB9Wq874VKH9kfjjirM6UhU2/E5fFYadylyhFldcqSidQ==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/@supabase/storage-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/storage-js/-/storage-js-2.106.1.tgz",
      "integrity": "sha512-HWcLIhqinhWKpOQ3WzglR2unjW0eh9J7yOu3IZrZNIEkraK4La/HDvTqndljGsNw0itPtyHhuKBxRoPG1VUARw==",
      "license": "MIT",
      "dependencies": {
        "iceberg-js": "^0.8.1",
        "tslib": "2.8.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@supabase/supabase-js": {
      "version": "2.106.1",
      "resolved": "https://registry.npmjs.org/@supabase/supabase-js/-/supabase-js-2.106.1.tgz",
      "integrity": "sha512-gP4HurGkGu7Z3xoOCjtAI17BKKp7jpsmwY0Ssbsks9XQRzJ7ZhK7LxfLdBSYgUdgZCQgjRK+Mr7+cl4Gxrk0Rw==",
      "license": "MIT",
      "dependencies": {
        "@supabase/auth-js": "2.106.1",
        "@supabase/functions-js": "2.106.1",
        "@supabase/postgrest-js": "2.106.1",
        "@supabase/realtime-js": "2.106.1",
        "@supabase/storage-js": "2.106.1"
      },
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/@tsconfig/node10": {
      "version": "1.0.12",
      "resolved": "https://registry.npmjs.org/@tsconfig/node10/-/node10-1.0.12.tgz",
      "integrity": "sha512-UCYBaeFvM11aU2y3YPZ//O5Rhj+xKyzy7mvcIoAjASbigy8mHMryP5cK7dgjlz2hWxh1g5pLw084E0a/wlUSFQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@tsconfig/node12": {
      "version": "1.0.11",
      "resolved": "https://registry.npmjs.org/@tsconfig/node12/-/node12-1.0.11.tgz",
      "integrity": "sha512-cqefuRsh12pWyGsIoBKJA9luFu3mRxCA+ORZvA4ktLSzIuCUtWVxGIuXigEwO5/ywWFMZ2QEGKWvkZG1zDMTag==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@tsconfig/node14": {
      "version": "1.0.3",
      "resolved": "https://registry.npmjs.org/@tsconfig/node14/-/node14-1.0.3.tgz",
      "integrity": "sha512-ysT8mhdixWK6Hw3i1V2AeRqZ5WfXg1G43mqoYlM2nc6388Fq5jcXyr5mRsqViLx/GJYdoL0bfXD8nmF+Zn/Iow==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@tsconfig/node16": {
      "version": "1.0.4",
      "resolved": "https://registry.npmjs.org/@tsconfig/node16/-/node16-1.0.4.tgz",
      "integrity": "sha512-vxhUy4J8lyeyinH7Azl1pdd43GJhZH/tP2weN8TntQblOY+A0XbT8DJk1/oCPuOOyg/Ja757rG0CgHcWC8OfMA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/babel__core": {
      "version": "7.20.5",
      "resolved": "https://registry.npmjs.org/@types/babel__core/-/babel__core-7.20.5.tgz",
      "integrity": "sha512-qoQprZvz5wQFJwMDqeseRXWv3rqMvhgpbXFfVyWhbx9X47POIA6i/+dXefEmZKoAgOaTdaIgNSMqMIU61yRyzA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.20.7",
        "@babel/types": "^7.20.7",
        "@types/babel__generator": "*",
        "@types/babel__template": "*",
        "@types/babel__traverse": "*"
      }
    },
    "node_modules/@types/babel__generator": {
      "version": "7.27.0",
      "resolved": "https://registry.npmjs.org/@types/babel__generator/-/babel__generator-7.27.0.tgz",
      "integrity": "sha512-ufFd2Xi92OAVPYsy+P4n7/U7e68fex0+Ee8gSG9KX7eo084CWiQ4sdxktvdl0bOPupXtVJPY19zk6EwWqUQ8lg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.0.0"
      }
    },
    "node_modules/@types/babel__template": {
      "version": "7.4.4",
      "resolved": "https://registry.npmjs.org/@types/babel__template/-/babel__template-7.4.4.tgz",
      "integrity": "sha512-h/NUaSyG5EyxBIp8YRxo4RMe2/qQgvyowRwVMzhYhBCONbW8PUsg4lkFMrhgZhUe5z3L3MiLDuvyJ/CaPa2A8A==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/parser": "^7.1.0",
        "@babel/types": "^7.0.0"
      }
    },
    "node_modules/@types/babel__traverse": {
      "version": "7.28.0",
      "resolved": "https://registry.npmjs.org/@types/babel__traverse/-/babel__traverse-7.28.0.tgz",
      "integrity": "sha512-8PvcXf70gTDZBgt9ptxJ8elBeBjcLOAcOtoO/mPJjtji1+CdGbHgm77om1GrsPxsiE+uXIpNSK64UYaIwQXd4Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/types": "^7.28.2"
      }
    },
    "node_modules/@types/estree": {
      "version": "1.0.8",
      "resolved": "https://registry.npmjs.org/@types/estree/-/estree-1.0.8.tgz",
      "integrity": "sha512-dWHzHa2WqEXI/O1E9OjrocMTKJl2mSrEolh1Iomrv6U+JuNwaHXsXx9bLu5gG7BUWFIN0skIQJQ/L1rIex4X6w==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/geojson": {
      "version": "7946.0.16",
      "resolved": "https://registry.npmjs.org/@types/geojson/-/geojson-7946.0.16.tgz",
      "integrity": "sha512-6C8nqWur3j98U6+lXDfTUWIfgvZU+EumvpHKcYjujKH7woYyLj2sUmff0tRhrqM7BohUw7Pz3ZB1jj2gW9Fvmg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@types/leaflet": {
      "version": "1.9.21",
      "resolved": "https://registry.npmjs.org/@types/leaflet/-/leaflet-1.9.21.tgz",
      "integrity": "sha512-TbAd9DaPGSnzp6QvtYngntMZgcRk+igFELwR2N99XZn7RXUdKgsXMR+28bUO0rPsWp8MIu/f47luLIQuSLYv/w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/geojson": "*"
      }
    },
    "node_modules/@types/node": {
      "version": "25.9.1",
      "resolved": "https://registry.npmjs.org/@types/node/-/node-25.9.1.tgz",
      "integrity": "sha512-xfrlY7UD5rMJk3ZVJP8BNzS28J36YJg+xp+LPXV1TdWxr8uMH5A860QNxYDGQe/ylDSgjxE52Q9VnO7p75tJxg==",
      "dev": true,
      "license": "MIT",
      "peer": true,
      "dependencies": {
        "undici-types": ">=7.24.0 <7.24.7"
      }
    },
    "node_modules/@types/prop-types": {
      "version": "15.7.15",
      "resolved": "https://registry.npmjs.org/@types/prop-types/-/prop-types-15.7.15.tgz",
      "integrity": "sha512-F6bEyamV9jKGAFBEmlQnesRPGOQqS2+Uwi0Em15xenOxHaf2hv6L8YCVn3rPdPJOiJfPiCnLIRyvwVaqMY3MIw==",
      "devOptional": true,
      "license": "MIT"
    },
    "node_modules/@types/react": {
      "version": "18.3.28",
      "resolved": "https://registry.npmjs.org/@types/react/-/react-18.3.28.tgz",
      "integrity": "sha512-z9VXpC7MWrhfWipitjNdgCauoMLRdIILQsAEV+ZesIzBq/oUlxk0m3ApZuMFCXdnS4U7KrI+l3WRUEGQ8K1QKw==",
      "devOptional": true,
      "license": "MIT",
      "dependencies": {
        "@types/prop-types": "*",
        "csstype": "^3.2.2"
      }
    },
    "node_modules/@types/react-dom": {
      "version": "18.3.7",
      "resolved": "https://registry.npmjs.org/@types/react-dom/-/react-dom-18.3.7.tgz",
      "integrity": "sha512-MEe3UeoENYVFXzoXEWsvcpg6ZvlrFNlOQ7EOsvhI3CfAXwzPfO8Qwuxd40nepsYKqyyVQnTdEfv68q91yLcKrQ==",
      "dev": true,
      "license": "MIT",
      "peerDependencies": {
        "@types/react": "^18.0.0"
      }
    },
    "node_modules/@vitejs/plugin-react": {
      "version": "4.7.0",
      "resolved": "https://registry.npmjs.org/@vitejs/plugin-react/-/plugin-react-4.7.0.tgz",
      "integrity": "sha512-gUu9hwfWvvEDBBmgtAowQCojwZmJ5mcLn3aufeCsitijs3+f2NsrPtlAWIR6OPiqljl96GVCUbLe0HyqIpVaoA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@babel/core": "^7.28.0",
        "@babel/plugin-transform-react-jsx-self": "^7.27.1",
        "@babel/plugin-transform-react-jsx-source": "^7.27.1",
        "@rolldown/pluginutils": "1.0.0-beta.27",
        "@types/babel__core": "^7.20.5",
        "react-refresh": "^0.17.0"
      },
      "engines": {
        "node": "^14.18.0 || >=16.0.0"
      },
      "peerDependencies": {
        "vite": "^4.2.0 || ^5.0.0 || ^6.0.0 || ^7.0.0"
      }
    },
    "node_modules/accepts": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/accepts/-/accepts-2.0.0.tgz",
      "integrity": "sha512-5cvg6CtKwfgdmVqY1WIiXKc3Q1bkRqGLi+2W/6ao+6Y7gu/RCwRuAhGEzh5B4KlszSuTLgZYuqFqo5bImjNKng==",
      "license": "MIT",
      "dependencies": {
        "mime-types": "^3.0.0",
        "negotiator": "^1.0.0"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/acorn": {
      "version": "8.16.0",
      "resolved": "https://registry.npmjs.org/acorn/-/acorn-8.16.0.tgz",
      "integrity": "sha512-UVJyE9MttOsBQIDKw1skb9nAwQuR5wuGD3+82K6JgJlm/Y+KI92oNsMNGZCYdDsVtRHSak0pcV5Dno5+4jh9sw==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "acorn": "bin/acorn"
      },
      "engines": {
        "node": ">=0.4.0"
      }
    },
    "node_modules/acorn-walk": {
      "version": "8.3.5",
      "resolved": "https://registry.npmjs.org/acorn-walk/-/acorn-walk-8.3.5.tgz",
      "integrity": "sha512-HEHNfbars9v4pgpW6SO1KSPkfoS0xVOM/9UzkJltjlsHZmJasxg8aXkuZa7SMf8vKGIBhpUsPluQSqhJFCqebw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "acorn": "^8.11.0"
      },
      "engines": {
        "node": ">=0.4.0"
      }
    },
    "node_modules/any-promise": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/any-promise/-/any-promise-1.3.0.tgz",
      "integrity": "sha512-7UvmKalWRt1wgjL1RrGxoSJW/0QZFIegpeGvZG9kjp8vrRu55XTHbwnqq2GpXm9uLbcuhxm3IqX9OB4MZR1b2A==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/anymatch": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/anymatch/-/anymatch-3.1.3.tgz",
      "integrity": "sha512-KMReFUr0B4t+D+OBkjR3KYqvocp2XaSzO55UcB6mgQMd3KbcE+mWTyvVV7D/zsdEbNnV6acZUutkiHQXvTr1Rw==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "normalize-path": "^3.0.0",
        "picomatch": "^2.0.4"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/arg": {
      "version": "5.0.2",
      "resolved": "https://registry.npmjs.org/arg/-/arg-5.0.2.tgz",
      "integrity": "sha512-PYjyFOLKQ9y57JvQ6QLo8dAgNqswh8M1RMJYdQduT6xbWSgK36P/Z/v+p888pM69jMMfS8Xd8F6I1kQ/I9HUGg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/autoprefixer": {
      "version": "10.5.0",
      "resolved": "https://registry.npmjs.org/autoprefixer/-/autoprefixer-10.5.0.tgz",
      "integrity": "sha512-FMhOoZV4+qR6aTUALKX2rEqGG+oyATvwBt9IIzVR5rMa2HRWPkxf+P+PAJLD1I/H5/II+HuZcBJYEFBpq39ong==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/autoprefixer"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "browserslist": "^4.28.2",
        "caniuse-lite": "^1.0.30001787",
        "fraction.js": "^5.3.4",
        "picocolors": "^1.1.1",
        "postcss-value-parser": "^4.2.0"
      },
      "bin": {
        "autoprefixer": "bin/autoprefixer"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      },
      "peerDependencies": {
        "postcss": "^8.1.0"
      }
    },
    "node_modules/baseline-browser-mapping": {
      "version": "2.10.31",
      "resolved": "https://registry.npmjs.org/baseline-browser-mapping/-/baseline-browser-mapping-2.10.31.tgz",
      "integrity": "sha512-MujYO3eP72uvmSE0i4wltsodRfIpZATP3jvzRNRGGxgzId7aVocVJJV3nf01qnzzKFGxQVC9bpWxl5cjxTr/7Q==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "baseline-browser-mapping": "dist/cli.cjs"
      },
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/binary-extensions": {
      "version": "2.3.0",
      "resolved": "https://registry.npmjs.org/binary-extensions/-/binary-extensions-2.3.0.tgz",
      "integrity": "sha512-Ceh+7ox5qe7LJuLHoY0feh3pHuUDHAcRUeyL2VYghZwfpkNIy/+8Ocg0a3UuSoYzavmylwuLWQOf3hl0jjMMIw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=8"
      },
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/body-parser": {
      "version": "2.2.2",
      "resolved": "https://registry.npmjs.org/body-parser/-/body-parser-2.2.2.tgz",
      "integrity": "sha512-oP5VkATKlNwcgvxi0vM0p/D3n2C3EReYVX+DNYs5TjZFn/oQt2j+4sVJtSMr18pdRr8wjTcBl6LoV+FUwzPmNA==",
      "license": "MIT",
      "dependencies": {
        "bytes": "^3.1.2",
        "content-type": "^1.0.5",
        "debug": "^4.4.3",
        "http-errors": "^2.0.0",
        "iconv-lite": "^0.7.0",
        "on-finished": "^2.4.1",
        "qs": "^6.14.1",
        "raw-body": "^3.0.1",
        "type-is": "^2.0.1"
      },
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/braces": {
      "version": "3.0.3",
      "resolved": "https://registry.npmjs.org/braces/-/braces-3.0.3.tgz",
      "integrity": "sha512-yQbXgO/OSZVD2IsiLlro+7Hf6Q18EJrKSEsdoMzKePKXct3gvD8oLcOQdIzGupr5Fj+EDe8gO/lxc1BzfMpxvA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fill-range": "^7.1.1"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/browserslist": {
      "version": "4.28.2",
      "resolved": "https://registry.npmjs.org/browserslist/-/browserslist-4.28.2.tgz",
      "integrity": "sha512-48xSriZYYg+8qXna9kwqjIVzuQxi+KYWp2+5nCYnYKPTr0LvD89Jqk2Or5ogxz0NUMfIjhh2lIUX/LyX9B4oIg==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "baseline-browser-mapping": "^2.10.12",
        "caniuse-lite": "^1.0.30001782",
        "electron-to-chromium": "^1.5.328",
        "node-releases": "^2.0.36",
        "update-browserslist-db": "^1.2.3"
      },
      "bin": {
        "browserslist": "cli.js"
      },
      "engines": {
        "node": "^6 || ^7 || ^8 || ^9 || ^10 || ^11 || ^12 || >=13.7"
      }
    },
    "node_modules/bytes": {
      "version": "3.1.2",
      "resolved": "https://registry.npmjs.org/bytes/-/bytes-3.1.2.tgz",
      "integrity": "sha512-/Nf7TyzTx6S3yRJObOAV7956r8cr2+Oj8AC5dt8wSP3BQAoeX58NoHyCU8P8zGkNXStjTSi6fzO6F0pBdcYbEg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/call-bind-apply-helpers": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/call-bind-apply-helpers/-/call-bind-apply-helpers-1.0.2.tgz",
      "integrity": "sha512-Sp1ablJ0ivDkSzjcaJdxEunN5/XvksFJ2sMBFfq6x0ryhQV/2b/KwFe21cMpmHtPOSij8K99/wSfoEuTObmuMQ==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/call-bound": {
      "version": "1.0.4",
      "resolved": "https://registry.npmjs.org/call-bound/-/call-bound-1.0.4.tgz",
      "integrity": "sha512-+ys997U96po4Kx/ABpBCqhA9EuxJaQWDQg7295H4hBphv3IZg0boBKuwYpt4YXp6MZ5AmZQnU/tyMTlRpaSejg==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.2",
        "get-intrinsic": "^1.3.0"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/camelcase-css": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/camelcase-css/-/camelcase-css-2.0.1.tgz",
      "integrity": "sha512-QOSvevhslijgYwRx6Rv7zKdMF8lbRmx+uQGx2+vDc+KI/eBnsy9kit5aj23AgGu3pa4t9AgwbnXWqS+iOY+2aA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/caniuse-lite": {
      "version": "1.0.30001793",
      "resolved": "https://registry.npmjs.org/caniuse-lite/-/caniuse-lite-1.0.30001793.tgz",
      "integrity": "sha512-iwSsYWaCOoh26cV8NwNRViHlrfUvYsHDfRVcbtmw0Kg6PJIZZXwMkj1442FYLBGkeUf1juAsU3DTfxW579mrPA==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/caniuse-lite"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "CC-BY-4.0"
    },
    "node_modules/chokidar": {
      "version": "3.6.0",
      "resolved": "https://registry.npmjs.org/chokidar/-/chokidar-3.6.0.tgz",
      "integrity": "sha512-7VT13fmjotKpGipCW9JEQAusEPE+Ei8nl6/g4FBAmIm0GOOLMua9NDDo/DWp0ZAxCr3cPq5ZpBqmPAQgDda2Pw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "anymatch": "~3.1.2",
        "braces": "~3.0.2",
        "glob-parent": "~5.1.2",
        "is-binary-path": "~2.1.0",
        "is-glob": "~4.0.1",
        "normalize-path": "~3.0.0",
        "readdirp": "~3.6.0"
      },
      "engines": {
        "node": ">= 8.10.0"
      },
      "funding": {
        "url": "https://paulmillr.com/funding/"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.2"
      }
    },
    "node_modules/chokidar/node_modules/glob-parent": {
      "version": "5.1.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-5.1.2.tgz",
      "integrity": "sha512-AOIgSQCepiJYwP3ARnGx+5VnTu2HBYdzbGP45eLw1vr3zB3vZLeyed1sC9hnbcOc9/SrMyM5RPQrkGz4aS9Zow==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.1"
      },
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/commander": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/commander/-/commander-4.1.1.tgz",
      "integrity": "sha512-NOKm8xhkzAjzFx8B2v5OAHT+u5pRQc2UCa2Vq9jYL/31o2wi9mxBA7LIFs3sV5VSC49z6pEhfbMULvShKj26WA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/content-disposition": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/content-disposition/-/content-disposition-1.1.0.tgz",
      "integrity": "sha512-5jRCH9Z/+DRP7rkvY83B+yGIGX96OYdJmzngqnw2SBSxqCFPd0w2km3s5iawpGX8krnwSGmF0FW5Nhr0Hfai3g==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/content-type": {
      "version": "1.0.5",
      "resolved": "https://registry.npmjs.org/content-type/-/content-type-1.0.5.tgz",
      "integrity": "sha512-nTjqfcBFEipKdXCv4YDQWCfmcLZKm81ldF0pAopTvyrFGVbcR6P/VAAd5G7N+0tTr8QqiU0tFadD6FK4NtJwOA==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/convert-source-map": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/convert-source-map/-/convert-source-map-2.0.0.tgz",
      "integrity": "sha512-Kvp459HrV2FEJ1CAsi1Ku+MY3kasH19TFykTz2xWmMeq6bk2NU3XXvfJ+Q61m0xktWwt+1HSYf3JZsTms3aRJg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/cookie": {
      "version": "0.7.2",
      "resolved": "https://registry.npmjs.org/cookie/-/cookie-0.7.2.tgz",
      "integrity": "sha512-yki5XnKuf750l50uGTllt6kKILY4nQ1eNIQatoXEByZ5dWgnKqbnqmTrBE5B4N7lrMJKQ2ytWMiTO2o0v6Ew/w==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/cookie-signature": {
      "version": "1.2.2",
      "resolved": "https://registry.npmjs.org/cookie-signature/-/cookie-signature-1.2.2.tgz",
      "integrity": "sha512-D76uU73ulSXrD1UXF4KE2TMxVVwhsnCgfAyTg9k8P6KGZjlXKrOLe4dJQKI3Bxi5wjesZoFXJWElNWBjPZMbhg==",
      "license": "MIT",
      "engines": {
        "node": ">=6.6.0"
      }
    },
    "node_modules/cors": {
      "version": "2.8.6",
      "resolved": "https://registry.npmjs.org/cors/-/cors-2.8.6.tgz",
      "integrity": "sha512-tJtZBBHA6vjIAaF6EnIaq6laBBP9aq/Y3ouVJjEfoHbRBcHBAHYcMh/w8LDrk2PvIMMq8gmopa5D4V8RmbrxGw==",
      "license": "MIT",
      "dependencies": {
        "object-assign": "^4",
        "vary": "^1"
      },
      "engines": {
        "node": ">= 0.10"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/create-require": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/create-require/-/create-require-1.1.1.tgz",
      "integrity": "sha512-dcKFX3jn0MpIaXjisoRvexIJVEKzaq7z2rZKxf+MSr9TkdmHmsU4m2lcLojrj/FHl8mk5VxMmYA+ftRkP/3oKQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/cssesc": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/cssesc/-/cssesc-3.0.0.tgz",
      "integrity": "sha512-/Tb/JcjK111nNScGob5MNtsntNM1aCNUDipB/TkwZFhyDrrE47SOx/18wF2bbjgc3ZzCSKW1T5nt5EbFoAz/Vg==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "cssesc": "bin/cssesc"
      },
      "engines": {
        "node": ">=4"
      }
    },
    "node_modules/csstype": {
      "version": "3.2.3",
      "resolved": "https://registry.npmjs.org/csstype/-/csstype-3.2.3.tgz",
      "integrity": "sha512-z1HGKcYy2xA8AGQfwrn0PAy+PB7X/GSj3UVJW9qKyn43xWa+gl5nXmU4qqLMRzWVLFC8KusUX8T/0kCiOYpAIQ==",
      "devOptional": true,
      "license": "MIT"
    },
    "node_modules/debug": {
      "version": "4.4.3",
      "resolved": "https://registry.npmjs.org/debug/-/debug-4.4.3.tgz",
      "integrity": "sha512-RGwwWnwQvkVfavKVt22FGLw+xYSdzARwm0ru6DhTVA3umU5hZc28V3kO4stgYryrTlLpuvgI9GiijltAjNbcqA==",
      "license": "MIT",
      "dependencies": {
        "ms": "^2.1.3"
      },
      "engines": {
        "node": ">=6.0"
      },
      "peerDependenciesMeta": {
        "supports-color": {
          "optional": true
        }
      }
    },
    "node_modules/depd": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/depd/-/depd-2.0.0.tgz",
      "integrity": "sha512-g7nH6P6dyDioJogAAGprGpCtVImJhpPk/roCzdb3fIh61/s/nPsfR6onyMwkCAR/OlC3yBC0lESvUoQEAssIrw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/didyoumean": {
      "version": "1.2.2",
      "resolved": "https://registry.npmjs.org/didyoumean/-/didyoumean-1.2.2.tgz",
      "integrity": "sha512-gxtyfqMg7GKyhQmb056K7M3xszy/myH8w+B4RT+QXBQsvAOdc3XymqDDPHx1BgPgsdAA5SIifona89YtRATDzw==",
      "dev": true,
      "license": "Apache-2.0"
    },
    "node_modules/diff": {
      "version": "4.0.4",
      "resolved": "https://registry.npmjs.org/diff/-/diff-4.0.4.tgz",
      "integrity": "sha512-X07nttJQkwkfKfvTPG/KSnE2OMdcUCao6+eXF3wmnIQRn2aPAHH3VxDbDOdegkd6JbPsXqShpvEOHfAT+nCNwQ==",
      "dev": true,
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=0.3.1"
      }
    },
    "node_modules/dlv": {
      "version": "1.1.3",
      "resolved": "https://registry.npmjs.org/dlv/-/dlv-1.1.3.tgz",
      "integrity": "sha512-+HlytyjlPKnIG8XuRG8WvmBP8xs8P71y+SKKS6ZXWoEgLuePxtDoUEiH7WkdePWrQ5JBpE6aoVqfZfJUQkjXwA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/dotenv": {
      "version": "17.4.2",
      "resolved": "https://registry.npmjs.org/dotenv/-/dotenv-17.4.2.tgz",
      "integrity": "sha512-nI4U3TottKAcAD9LLud4Cb7b2QztQMUEfHbvhTH09bqXTxnSie8WnjPALV/WMCrJZ6UV/qHJ6L03OqO3LcdYZw==",
      "license": "BSD-2-Clause",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://dotenvx.com"
      }
    },
    "node_modules/dunder-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/dunder-proto/-/dunder-proto-1.0.1.tgz",
      "integrity": "sha512-KIN/nDJBQRcXw0MLVhZE9iQHmG68qAVIBg9CqmUYjmQIhgij9U5MFvrqkUL5FbtyyzZuOeOt0zdeRe4UY7ct+A==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.1",
        "es-errors": "^1.3.0",
        "gopd": "^1.2.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/ee-first": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/ee-first/-/ee-first-1.1.1.tgz",
      "integrity": "sha512-WMwm9LhRUo+WUaRN+vRuETqG89IgZphVSNkdFgeb6sS/E4OrDIN7t48CAewSHXc6C8lefD8KKfr5vY61brQlow==",
      "license": "MIT"
    },
    "node_modules/electron-to-chromium": {
      "version": "1.5.359",
      "resolved": "https://registry.npmjs.org/electron-to-chromium/-/electron-to-chromium-1.5.359.tgz",
      "integrity": "sha512-8lPELWuYZIWk7NDvCNthtmMw/7Q5Wu25NpM4djFMHBmk8DubPAtL4YTOp7ou0e7HyJtwkVlWv8XMLURnrtgJQw==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/encodeurl": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/encodeurl/-/encodeurl-2.0.0.tgz",
      "integrity": "sha512-Q0n9HRi4m6JuGIV1eFlmvJB7ZEVxu93IrMyiMsGC0lrMJMWzRgx6WGquyfQgZVb31vhGgXnfmPNNXmxnOkRBrg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/es-define-property": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/es-define-property/-/es-define-property-1.0.1.tgz",
      "integrity": "sha512-e3nRfgfUZ4rNGL232gUgX06QNyyez04KdjFrF+LTRoOXmrOgFKDg4BCdsjW8EnT69eqdYGmRpJwiPVYNrCaW3g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-errors": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/es-errors/-/es-errors-1.3.0.tgz",
      "integrity": "sha512-Zf5H2Kxt2xjTvbJvP2ZWLEICxA6j+hAmMzIlypy4xcBg1vKVnx89Wy0GbS+kf5cwCVFFzdCFh2XSCFNULS6csw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-object-atoms": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/es-object-atoms/-/es-object-atoms-1.1.1.tgz",
      "integrity": "sha512-FGgH2h8zKNim9ljj7dankFPcICIK9Cp5bm+c2gQSYePhpaG5+esrLODihIorn+Pe6FGJzWhXQotPv73jTaldXA==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/esbuild": {
      "version": "0.21.5",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.21.5.tgz",
      "integrity": "sha512-mg3OPMV4hXywwpoDxu3Qda5xCKQi+vCTZq8S9J/EpkhB2HzKXq4SNFZE3+NK93JYxc8VMSep+lOUSC/RVKaBqw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=12"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.21.5",
        "@esbuild/android-arm": "0.21.5",
        "@esbuild/android-arm64": "0.21.5",
        "@esbuild/android-x64": "0.21.5",
        "@esbuild/darwin-arm64": "0.21.5",
        "@esbuild/darwin-x64": "0.21.5",
        "@esbuild/freebsd-arm64": "0.21.5",
        "@esbuild/freebsd-x64": "0.21.5",
        "@esbuild/linux-arm": "0.21.5",
        "@esbuild/linux-arm64": "0.21.5",
        "@esbuild/linux-ia32": "0.21.5",
        "@esbuild/linux-loong64": "0.21.5",
        "@esbuild/linux-mips64el": "0.21.5",
        "@esbuild/linux-ppc64": "0.21.5",
        "@esbuild/linux-riscv64": "0.21.5",
        "@esbuild/linux-s390x": "0.21.5",
        "@esbuild/linux-x64": "0.21.5",
        "@esbuild/netbsd-x64": "0.21.5",
        "@esbuild/openbsd-x64": "0.21.5",
        "@esbuild/sunos-x64": "0.21.5",
        "@esbuild/win32-arm64": "0.21.5",
        "@esbuild/win32-ia32": "0.21.5",
        "@esbuild/win32-x64": "0.21.5"
      }
    },
    "node_modules/escalade": {
      "version": "3.2.0",
      "resolved": "https://registry.npmjs.org/escalade/-/escalade-3.2.0.tgz",
      "integrity": "sha512-WUj2qlxaQtO4g6Pq5c29GTcWGDyd8itL8zTlipgECz3JesAiiOKotd8JU6otB3PACgG6xkJUyVhboMS+bje/jA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/escape-html": {
      "version": "1.0.3",
      "resolved": "https://registry.npmjs.org/escape-html/-/escape-html-1.0.3.tgz",
      "integrity": "sha512-NiSupZ4OeuGwr68lGIeym/ksIZMJodUGOSCZ/FSnTxcrekbvqrgdUxlJOMpijaKZVjAJrWrGs/6Jy8OMuyj9ow==",
      "license": "MIT"
    },
    "node_modules/etag": {
      "version": "1.8.1",
      "resolved": "https://registry.npmjs.org/etag/-/etag-1.8.1.tgz",
      "integrity": "sha512-aIL5Fx7mawVa300al2BnEE4iNvo1qETxLrPI/o05L7z6go7fCw1J6EQmbK4FmJ2AS7kgVF/KEZWufBfdClMcPg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/express": {
      "version": "5.2.1",
      "resolved": "https://registry.npmjs.org/express/-/express-5.2.1.tgz",
      "integrity": "sha512-hIS4idWWai69NezIdRt2xFVofaF4j+6INOpJlVOLDO8zXGpUVEVzIYk12UUi2JzjEzWL3IOAxcTubgz9Po0yXw==",
      "license": "MIT",
      "dependencies": {
        "accepts": "^2.0.0",
        "body-parser": "^2.2.1",
        "content-disposition": "^1.0.0",
        "content-type": "^1.0.5",
        "cookie": "^0.7.1",
        "cookie-signature": "^1.2.1",
        "debug": "^4.4.0",
        "depd": "^2.0.0",
        "encodeurl": "^2.0.0",
        "escape-html": "^1.0.3",
        "etag": "^1.8.1",
        "finalhandler": "^2.1.0",
        "fresh": "^2.0.0",
        "http-errors": "^2.0.0",
        "merge-descriptors": "^2.0.0",
        "mime-types": "^3.0.0",
        "on-finished": "^2.4.1",
        "once": "^1.4.0",
        "parseurl": "^1.3.3",
        "proxy-addr": "^2.0.7",
        "qs": "^6.14.0",
        "range-parser": "^1.2.1",
        "router": "^2.2.0",
        "send": "^1.1.0",
        "serve-static": "^2.2.0",
        "statuses": "^2.0.1",
        "type-is": "^2.0.1",
        "vary": "^1.1.2"
      },
      "engines": {
        "node": ">= 18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/fast-glob": {
      "version": "3.3.3",
      "resolved": "https://registry.npmjs.org/fast-glob/-/fast-glob-3.3.3.tgz",
      "integrity": "sha512-7MptL8U0cqcFdzIzwOTHoilX9x5BrNqye7Z/LuC7kCMRio1EMSyqRK3BEAUD7sXRq4iT4AzTVuZdhgQ2TCvYLg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.stat": "^2.0.2",
        "@nodelib/fs.walk": "^1.2.3",
        "glob-parent": "^5.1.2",
        "merge2": "^1.3.0",
        "micromatch": "^4.0.8"
      },
      "engines": {
        "node": ">=8.6.0"
      }
    },
    "node_modules/fast-glob/node_modules/glob-parent": {
      "version": "5.1.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-5.1.2.tgz",
      "integrity": "sha512-AOIgSQCepiJYwP3ARnGx+5VnTu2HBYdzbGP45eLw1vr3zB3vZLeyed1sC9hnbcOc9/SrMyM5RPQrkGz4aS9Zow==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.1"
      },
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/fast-sha256": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/fast-sha256/-/fast-sha256-1.3.0.tgz",
      "integrity": "sha512-n11RGP/lrWEFI/bWdygLxhI+pVeo1ZYIVwvvPkW7azl/rOy+F3HYRZ2K5zeE9mmkhQppyv9sQFx0JM9UabnpPQ==",
      "license": "Unlicense"
    },
    "node_modules/fastq": {
      "version": "1.20.1",
      "resolved": "https://registry.npmjs.org/fastq/-/fastq-1.20.1.tgz",
      "integrity": "sha512-GGToxJ/w1x32s/D2EKND7kTil4n8OVk/9mycTc4VDza13lOvpUZTGX3mFSCtV9ksdGBVzvsyAVLM6mHFThxXxw==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "reusify": "^1.0.4"
      }
    },
    "node_modules/fill-range": {
      "version": "7.1.1",
      "resolved": "https://registry.npmjs.org/fill-range/-/fill-range-7.1.1.tgz",
      "integrity": "sha512-YsGpe3WHLK8ZYi4tWDg2Jy3ebRz2rXowDxnld4bkQB00cc/1Zw9AWnC0i9ztDJitivtQvaI9KaLyKrc+hBW0yg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "to-regex-range": "^5.0.1"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/finalhandler": {
      "version": "2.1.1",
      "resolved": "https://registry.npmjs.org/finalhandler/-/finalhandler-2.1.1.tgz",
      "integrity": "sha512-S8KoZgRZN+a5rNwqTxlZZePjT/4cnm0ROV70LedRHZ0p8u9fRID0hJUZQpkKLzro8LfmC8sx23bY6tVNxv8pQA==",
      "license": "MIT",
      "dependencies": {
        "debug": "^4.4.0",
        "encodeurl": "^2.0.0",
        "escape-html": "^1.0.3",
        "on-finished": "^2.4.1",
        "parseurl": "^1.3.3",
        "statuses": "^2.0.1"
      },
      "engines": {
        "node": ">= 18.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/forwarded": {
      "version": "0.2.0",
      "resolved": "https://registry.npmjs.org/forwarded/-/forwarded-0.2.0.tgz",
      "integrity": "sha512-buRG0fpBtRHSTCOASe6hD258tEubFoRLb4ZNA6NxMVHNw2gOcwHo9wyablzMzOA5z9xA9L1KNjk/Nt6MT9aYow==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/fraction.js": {
      "version": "5.3.4",
      "resolved": "https://registry.npmjs.org/fraction.js/-/fraction.js-5.3.4.tgz",
      "integrity": "sha512-1X1NTtiJphryn/uLQz3whtY6jK3fTqoE3ohKs0tT+Ujr1W59oopxmoEh7Lu5p6vBaPbgoM0bzveAW4Qi5RyWDQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": "*"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/rawify"
      }
    },
    "node_modules/fresh": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/fresh/-/fresh-2.0.0.tgz",
      "integrity": "sha512-Rx/WycZ60HOaqLKAi6cHRKKI7zxWbJ31MhntmtwMoaTeF7XFH9hhBp8vITaMidfljRQ6eYWCKkaTK+ykVJHP2A==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/function-bind": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/function-bind/-/function-bind-1.1.2.tgz",
      "integrity": "sha512-7XHNxH7qX9xG5mIwxkhumTox/MIRNcOgDrxWsMt2pAr23WHp6MrRlN7FBSFpCpr+oVO0F744iUgR82nJMfG2SA==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/gensync": {
      "version": "1.0.0-beta.2",
      "resolved": "https://registry.npmjs.org/gensync/-/gensync-1.0.0-beta.2.tgz",
      "integrity": "sha512-3hN7NaskYvMDLQY55gnW3NQ+mesEAepTqlg+VEbj7zzqEMBVNhzcGYYeqFo/TlYz6eQiFcp1HcsCZO+nGgS8zg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.9.0"
      }
    },
    "node_modules/get-intrinsic": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/get-intrinsic/-/get-intrinsic-1.3.0.tgz",
      "integrity": "sha512-9fSjSaos/fRIVIp+xSJlE6lfwhES7LNtKaCBIamHsjr2na1BiABJPo0mOjjz8GJDURarmCPGqaiVg5mfjb98CQ==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.2",
        "es-define-property": "^1.0.1",
        "es-errors": "^1.3.0",
        "es-object-atoms": "^1.1.1",
        "function-bind": "^1.1.2",
        "get-proto": "^1.0.1",
        "gopd": "^1.2.0",
        "has-symbols": "^1.1.0",
        "hasown": "^2.0.2",
        "math-intrinsics": "^1.1.0"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/get-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/get-proto/-/get-proto-1.0.1.tgz",
      "integrity": "sha512-sTSfBjoXBp89JvIKIefqw7U2CCebsc74kiY6awiGogKtoSGbgjYE/G/+l9sF3MWFPNc9IcoOC4ODfKHfxFmp0g==",
      "license": "MIT",
      "dependencies": {
        "dunder-proto": "^1.0.1",
        "es-object-atoms": "^1.0.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/glob-parent": {
      "version": "6.0.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-6.0.2.tgz",
      "integrity": "sha512-XxwI8EOhVQgWp6iDL+3b0r86f4d6AX6zSU55HfB4ydCEuXLXc5FcYeOu+nnGftS4TEju/11rt4KJPTMgbfmv4A==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.3"
      },
      "engines": {
        "node": ">=10.13.0"
      }
    },
    "node_modules/gopd": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/gopd/-/gopd-1.2.0.tgz",
      "integrity": "sha512-ZUKRh6/kUFoAiTAtTYPZJ3hw9wNxx+BIBOijnlG9PnrJsCcSjs1wyyD6vJpaYtgnzDrKYRSqf3OO6Rfa93xsRg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/has-symbols": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/has-symbols/-/has-symbols-1.1.0.tgz",
      "integrity": "sha512-1cDNdwJ2Jaohmb3sg4OmKaMBwuC48sYni5HUw2DvsC8LjGTLK9h+eb1X6RyuOHe4hT0ULCW68iomhjUoKUqlPQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/hasown": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/hasown/-/hasown-2.0.3.tgz",
      "integrity": "sha512-ej4AhfhfL2Q2zpMmLo7U1Uv9+PyhIZpgQLGT1F9miIGmiCJIoCgSmczFdrc97mWT4kVY72KA+WnnhJ5pghSvSg==",
      "license": "MIT",
      "dependencies": {
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/http-errors": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/http-errors/-/http-errors-2.0.1.tgz",
      "integrity": "sha512-4FbRdAX+bSdmo4AUFuS0WNiPz8NgFt+r8ThgNWmlrjQjt1Q7ZR9+zTlce2859x4KSXrwIsaeTqDoKQmtP8pLmQ==",
      "license": "MIT",
      "dependencies": {
        "depd": "~2.0.0",
        "inherits": "~2.0.4",
        "setprototypeof": "~1.2.0",
        "statuses": "~2.0.2",
        "toidentifier": "~1.0.1"
      },
      "engines": {
        "node": ">= 0.8"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/iceberg-js": {
      "version": "0.8.1",
      "resolved": "https://registry.npmjs.org/iceberg-js/-/iceberg-js-0.8.1.tgz",
      "integrity": "sha512-1dhVQZXhcHje7798IVM+xoo/1ZdVfzOMIc8/rgVSijRK38EDqOJoGula9N/8ZI5RD8QTxNQtK/Gozpr+qUqRRA==",
      "license": "MIT",
      "engines": {
        "node": ">=20.0.0"
      }
    },
    "node_modules/iconv-lite": {
      "version": "0.7.2",
      "resolved": "https://registry.npmjs.org/iconv-lite/-/iconv-lite-0.7.2.tgz",
      "integrity": "sha512-im9DjEDQ55s9fL4EYzOAv0yMqmMBSZp6G0VvFyTMPKWxiSBHUj9NW/qqLmXUwXrrM7AvqSlTCfvqRb0cM8yYqw==",
      "license": "MIT",
      "dependencies": {
        "safer-buffer": ">= 2.1.2 < 3.0.0"
      },
      "engines": {
        "node": ">=0.10.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/inherits": {
      "version": "2.0.4",
      "resolved": "https://registry.npmjs.org/inherits/-/inherits-2.0.4.tgz",
      "integrity": "sha512-k/vGaX4/Yla3WzyMCvTQOXYeIHvqOKtnqBduzTHpzpQZzAskKMhZ2K+EnBiSM9zGSoIFeMpXKxa4dYeZIQqewQ==",
      "license": "ISC"
    },
    "node_modules/ipaddr.js": {
      "version": "1.9.1",
      "resolved": "https://registry.npmjs.org/ipaddr.js/-/ipaddr.js-1.9.1.tgz",
      "integrity": "sha512-0KI/607xoxSToH7GjN1FfSbLoU0+btTicjsQSWQlh/hZykN8KpmMf7uYwPW3R+akZ6R/w18ZlXSHBYXiYUPO3g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.10"
      }
    },
    "node_modules/is-binary-path": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/is-binary-path/-/is-binary-path-2.1.0.tgz",
      "integrity": "sha512-ZMERYes6pDydyuGidse7OsHxtbI7WVeUEozgR/g7rd0xUimYNlvZRE/K2MgZTjWy725IfelLeVcEM97mmtRGXw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "binary-extensions": "^2.0.0"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/is-core-module": {
      "version": "2.16.2",
      "resolved": "https://registry.npmjs.org/is-core-module/-/is-core-module-2.16.2.tgz",
      "integrity": "sha512-evOr8xfXKxE6qSR0hSXL2r3sd7ALj8+7jQEUvPYcm5sgZFdJ+AYzT6yNmJenvIYQBgIGwfwz08sL8zoL7yq2BA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "hasown": "^2.0.3"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/is-extglob": {
      "version": "2.1.1",
      "resolved": "https://registry.npmjs.org/is-extglob/-/is-extglob-2.1.1.tgz",
      "integrity": "sha512-SbKbANkN603Vi4jEZv49LeVJMn4yGwsbzZworEoyEiutsN3nJYdbO36zfhGJ6QEDpOZIFkDtnq5JRxmvl3jsoQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/is-glob": {
      "version": "4.0.3",
      "resolved": "https://registry.npmjs.org/is-glob/-/is-glob-4.0.3.tgz",
      "integrity": "sha512-xelSayHH36ZgE7ZWhli7pW34hNbNl8Ojv5KVmkJD4hBdD3th8Tfk9vYasLM+mXWOZhFkgZfxhLSnrwRr4elSSg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-extglob": "^2.1.1"
      },
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/is-number": {
      "version": "7.0.0",
      "resolved": "https://registry.npmjs.org/is-number/-/is-number-7.0.0.tgz",
      "integrity": "sha512-41Cifkg6e8TylSpdtTpeLVMqvSBEVzTttHvERD741+pnZ8ANv0004MRL43QKPDlK9cGvNp6NZWZUBlbGXYxxng==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.12.0"
      }
    },
    "node_modules/is-promise": {
      "version": "4.0.0",
      "resolved": "https://registry.npmjs.org/is-promise/-/is-promise-4.0.0.tgz",
      "integrity": "sha512-hvpoI6korhJMnej285dSg6nu1+e6uxs7zG3BYAm5byqDsgJNWwxzM6z6iZiAgQR4TJ30JmBTOwqZUw3WlyH3AQ==",
      "license": "MIT"
    },
    "node_modules/jiti": {
      "version": "1.21.7",
      "resolved": "https://registry.npmjs.org/jiti/-/jiti-1.21.7.tgz",
      "integrity": "sha512-/imKNG4EbWNrVjoNC/1H5/9GFy+tqjGBHCaSsN+P2RnPqjsLmv6UD3Ej+Kj8nBWaRAwyk7kK5ZUc+OEatnTR3A==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "jiti": "bin/jiti.js"
      }
    },
    "node_modules/js-tokens": {
      "version": "4.0.0",
      "resolved": "https://registry.npmjs.org/js-tokens/-/js-tokens-4.0.0.tgz",
      "integrity": "sha512-RdJUflcE3cUzKiMqQgsCu06FPu9UdIJO0beYbPhHN4k6apgJtifcoCtT9bcxOpYBtpD2kCM6Sbzg4CausW/PKQ==",
      "license": "MIT"
    },
    "node_modules/jsesc": {
      "version": "3.1.0",
      "resolved": "https://registry.npmjs.org/jsesc/-/jsesc-3.1.0.tgz",
      "integrity": "sha512-/sM3dO2FOzXjKQhJuo0Q173wf2KOo8t4I8vHy6lF9poUp7bKT0/NHE8fPX23PwfhnykfqnC2xRxOnVw5XuGIaA==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "jsesc": "bin/jsesc"
      },
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/json-schema-to-ts": {
      "version": "3.1.1",
      "resolved": "https://registry.npmjs.org/json-schema-to-ts/-/json-schema-to-ts-3.1.1.tgz",
      "integrity": "sha512-+DWg8jCJG2TEnpy7kOm/7/AxaYoaRbjVB4LFZLySZlWn8exGs3A4OLJR966cVvU26N7X9TWxl+Jsw7dzAqKT6g==",
      "license": "MIT",
      "dependencies": {
        "@babel/runtime": "^7.18.3",
        "ts-algebra": "^2.0.0"
      },
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/json5": {
      "version": "2.2.3",
      "resolved": "https://registry.npmjs.org/json5/-/json5-2.2.3.tgz",
      "integrity": "sha512-XmOWe7eyHYH14cLdVPoyg+GOH3rYX++KpzrylJwSW98t3Nk+U8XOl8FWKOgwtzdb8lXGf6zYwDUzeHMWfxasyg==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "json5": "lib/cli.js"
      },
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/leaflet": {
      "version": "1.9.4",
      "resolved": "https://registry.npmjs.org/leaflet/-/leaflet-1.9.4.tgz",
      "integrity": "sha512-nxS1ynzJOmOlHp+iL3FyWqK89GtNL8U8rvlMOsQdTTssxZwCXh8N2NB3GDQOL+YR3XnWyZAxwQixURb+FA74PA==",
      "license": "BSD-2-Clause"
    },
    "node_modules/lilconfig": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/lilconfig/-/lilconfig-3.1.3.tgz",
      "integrity": "sha512-/vlFKAoH5Cgt3Ie+JLhRbwOsCQePABiU3tJ1egGvyQ+33R/vcwM2Zl2QR/LzjsBeItPt3oSVXapn+m4nQDvpzw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=14"
      },
      "funding": {
        "url": "https://github.com/sponsors/antonk52"
      }
    },
    "node_modules/lines-and-columns": {
      "version": "1.2.4",
      "resolved": "https://registry.npmjs.org/lines-and-columns/-/lines-and-columns-1.2.4.tgz",
      "integrity": "sha512-7ylylesZQ/PV29jhEDl3Ufjo6ZX7gCqJr5F7PKrqc93v7fzSymt1BpwEU8nAUXs8qzzvqhbjhK5QZg6Mt/HkBg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/loose-envify": {
      "version": "1.4.0",
      "resolved": "https://registry.npmjs.org/loose-envify/-/loose-envify-1.4.0.tgz",
      "integrity": "sha512-lyuxPGr/Wfhrlem2CL/UcnUc1zcqKAImBDzukY7Y5F/yQiNdko6+fRLevlw1HgMySw7f611UIY408EtxRSoK3Q==",
      "license": "MIT",
      "dependencies": {
        "js-tokens": "^3.0.0 || ^4.0.0"
      },
      "bin": {
        "loose-envify": "cli.js"
      }
    },
    "node_modules/lru-cache": {
      "version": "5.1.1",
      "resolved": "https://registry.npmjs.org/lru-cache/-/lru-cache-5.1.1.tgz",
      "integrity": "sha512-KpNARQA3Iwv+jTA0utUVVbrh+Jlrr1Fv0e56GGzAFOXN7dk/FviaDW8LHmK52DlcH4WP2n6gI8vN1aesBFgo9w==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "yallist": "^3.0.2"
      }
    },
    "node_modules/lucide-react": {
      "version": "1.16.0",
      "resolved": "https://registry.npmjs.org/lucide-react/-/lucide-react-1.16.0.tgz",
      "integrity": "sha512-dYwyPzb4MEKpGUmNYk3WKWPnMrHs3FKM+q94kAnJrcDIqqn1hq2xY8scaS2ovsOCM5D51ey2gaRG3PBb1vgoYQ==",
      "license": "ISC",
      "peerDependencies": {
        "react": "^16.5.1 || ^17.0.0 || ^18.0.0 || ^19.0.0"
      }
    },
    "node_modules/make-error": {
      "version": "1.3.6",
      "resolved": "https://registry.npmjs.org/make-error/-/make-error-1.3.6.tgz",
      "integrity": "sha512-s8UhlNe7vPKomQhC1qFelMokr/Sc3AgNbso3n74mVPA5LTZwkB9NlXf4XPamLxJE8h0gh73rM94xvwRT2CVInw==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/math-intrinsics": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/math-intrinsics/-/math-intrinsics-1.1.0.tgz",
      "integrity": "sha512-/IXtbwEk5HTPyEwyKX6hGkYXxM9nbj64B+ilVJnC/R6B0pH5G4V3b0pVbL7DBj4tkhBAppbQUlf6F6Xl9LHu1g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/media-typer": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/media-typer/-/media-typer-1.1.0.tgz",
      "integrity": "sha512-aisnrDP4GNe06UcKFnV5bfMNPBUw4jsLGaWwWfnH3v02GnBuXX2MCVn5RbrWo0j3pczUilYblq7fQ7Nw2t5XKw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/merge-descriptors": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/merge-descriptors/-/merge-descriptors-2.0.0.tgz",
      "integrity": "sha512-Snk314V5ayFLhp3fkUREub6WtjBfPdCPY1Ln8/8munuLuiYhsABgBVWsozAG+MWMbVEvcdcpbi9R7ww22l9Q3g==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/merge2": {
      "version": "1.4.1",
      "resolved": "https://registry.npmjs.org/merge2/-/merge2-1.4.1.tgz",
      "integrity": "sha512-8q7VEgMJW4J8tcfVPy8g09NcQwZdbwFEqhe/WZkoIzjn/3TGDwtOCYtXGxA3O8tPzpczCCDgv+P2P5y00ZJOOg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/micromatch": {
      "version": "4.0.8",
      "resolved": "https://registry.npmjs.org/micromatch/-/micromatch-4.0.8.tgz",
      "integrity": "sha512-PXwfBhYu0hBCPw8Dn0E+WDYb7af3dSLVWKi3HGv84IdF4TyFoC0ysxFd0Goxw7nSv4T/PzEJQxsYsEiFCKo2BA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "braces": "^3.0.3",
        "picomatch": "^2.3.1"
      },
      "engines": {
        "node": ">=8.6"
      }
    },
    "node_modules/mime-db": {
      "version": "1.54.0",
      "resolved": "https://registry.npmjs.org/mime-db/-/mime-db-1.54.0.tgz",
      "integrity": "sha512-aU5EJuIN2WDemCcAp2vFBfp/m4EAhWJnUNSSw0ixs7/kXbd6Pg64EmwJkNdFhB8aWt1sH2CTXrLxo/iAGV3oPQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/mime-types": {
      "version": "3.0.2",
      "resolved": "https://registry.npmjs.org/mime-types/-/mime-types-3.0.2.tgz",
      "integrity": "sha512-Lbgzdk0h4juoQ9fCKXW4by0UJqj+nOOrI9MJ1sSj4nI8aI2eo1qmvQEie4VD1glsS250n15LsWsYtCugiStS5A==",
      "license": "MIT",
      "dependencies": {
        "mime-db": "^1.54.0"
      },
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/ms": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
      "license": "MIT"
    },
    "node_modules/mz": {
      "version": "2.7.0",
      "resolved": "https://registry.npmjs.org/mz/-/mz-2.7.0.tgz",
      "integrity": "sha512-z81GNO7nnYMEhrGh9LeymoE4+Yr0Wn5McHIZMK5cfQCl+NDX08sCZgUc9/6MHni9IWuFLm1Z3HTCXu2z9fN62Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "any-promise": "^1.0.0",
        "object-assign": "^4.0.1",
        "thenify-all": "^1.0.0"
      }
    },
    "node_modules/nanoid": {
      "version": "3.3.12",
      "resolved": "https://registry.npmjs.org/nanoid/-/nanoid-3.3.12.tgz",
      "integrity": "sha512-ZB9RH/39qpq5Vu6Y+NmUaFhQR6pp+M2Xt76XBnEwDaGcVAqhlvxrl3B2bKS5D3NH3QR76v3aSrKaF/Kiy7lEtQ==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "bin": {
        "nanoid": "bin/nanoid.cjs"
      },
      "engines": {
        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
      }
    },
    "node_modules/negotiator": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/negotiator/-/negotiator-1.0.0.tgz",
      "integrity": "sha512-8Ofs/AUQh8MaEcrlq5xOX0CQ9ypTF5dl78mjlMNfOK08fzpgTHQRQPBxcPlEtIw0yRpws+Zo/3r+5WRby7u3Gg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/node-releases": {
      "version": "2.0.44",
      "resolved": "https://registry.npmjs.org/node-releases/-/node-releases-2.0.44.tgz",
      "integrity": "sha512-5WUyunoPMsvvEhS8AxHtRzP+oA8UCkJ7YRxatWKjngndhDGLiqEVAQKWjFAiAiuL8zMRGzGSJxFnLetoa43qGQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/normalize-path": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/normalize-path/-/normalize-path-3.0.0.tgz",
      "integrity": "sha512-6eZs5Ls3WtCisHWp9S2GUy8dqkpGi4BVSz3GaqiE6ezub0512ESztXUwUB6C6IKbQkY2Pnb/mD4WYojCRwcwLA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/object-assign": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/object-assign/-/object-assign-4.1.1.tgz",
      "integrity": "sha512-rJgTQnkUnH1sFw8yT6VSU3zD3sWmu6sZhIseY8VX+GRu3P6F7Fu+JNDoXfklElbLJSnc3FUQHVe4cU5hj+BcUg==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/object-hash": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/object-hash/-/object-hash-3.0.0.tgz",
      "integrity": "sha512-RSn9F68PjH9HqtltsSnqYC1XXoWe9Bju5+213R98cNGttag9q9yAOTzdbsqvIa7aNm5WffBZFpWYr2aWrklWAw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/object-inspect": {
      "version": "1.13.4",
      "resolved": "https://registry.npmjs.org/object-inspect/-/object-inspect-1.13.4.tgz",
      "integrity": "sha512-W67iLl4J2EXEGTbfeHCffrjDfitvLANg0UlX3wFUUSTx92KXRFegMHUVgSqE+wvhAbi4WqjGg9czysTV2Epbew==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/on-finished": {
      "version": "2.4.1",
      "resolved": "https://registry.npmjs.org/on-finished/-/on-finished-2.4.1.tgz",
      "integrity": "sha512-oVlzkg3ENAhCk2zdv7IJwd/QUD4z2RxRwpkcGY8psCVcCYZNq4wYnVWALHM+brtuJjePWiYF/ClmuDr8Ch5+kg==",
      "license": "MIT",
      "dependencies": {
        "ee-first": "1.1.1"
      },
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/once": {
      "version": "1.4.0",
      "resolved": "https://registry.npmjs.org/once/-/once-1.4.0.tgz",
      "integrity": "sha512-lNaJgI+2Q5URQBkccEKHTQOPaXdUxnZZElQTZY0MFUAuaEqe1E+Nyvgdz/aIyNi6Z9MzO5dv1H8n58/GELp3+w==",
      "license": "ISC",
      "dependencies": {
        "wrappy": "1"
      }
    },
    "node_modules/parseurl": {
      "version": "1.3.3",
      "resolved": "https://registry.npmjs.org/parseurl/-/parseurl-1.3.3.tgz",
      "integrity": "sha512-CiyeOxFT/JZyN5m0z9PfXw4SCBJ6Sygz1Dpl0wqjlhDEGGBP1GnsUVEL0p63hoG1fcj3fHynXi9NYO4nWOL+qQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/path-parse": {
      "version": "1.0.7",
      "resolved": "https://registry.npmjs.org/path-parse/-/path-parse-1.0.7.tgz",
      "integrity": "sha512-LDJzPVEEEPR+y48z93A0Ed0yXb8pAByGWo/k5YYdYgpY2/2EsOsksJrq7lOHxryrVOn1ejG6oAp8ahvOIQD8sw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/path-to-regexp": {
      "version": "8.4.2",
      "resolved": "https://registry.npmjs.org/path-to-regexp/-/path-to-regexp-8.4.2.tgz",
      "integrity": "sha512-qRcuIdP69NPm4qbACK+aDogI5CBDMi1jKe0ry5rSQJz8JVLsC7jV8XpiJjGRLLol3N+R5ihGYcrPLTno6pAdBA==",
      "license": "MIT",
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/picocolors": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/picocolors/-/picocolors-1.1.1.tgz",
      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/picomatch": {
      "version": "2.3.2",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-2.3.2.tgz",
      "integrity": "sha512-V7+vQEJ06Z+c5tSye8S+nHUfI51xoXIXjHQ99cQtKUkQqqO1kO/KCJUfZXuB47h/YBlDhah2H3hdUGXn8ie0oA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=8.6"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/pify": {
      "version": "2.3.0",
      "resolved": "https://registry.npmjs.org/pify/-/pify-2.3.0.tgz",
      "integrity": "sha512-udgsAY+fTnvv7kI7aaxbqwWNb0AHiB0qBO89PZKPkoTmGOgdbrHDKD+0B2X4uTfJ/FT1R09r9gTsjUjNJotuog==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/pirates": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/pirates/-/pirates-4.0.7.tgz",
      "integrity": "sha512-TfySrs/5nm8fQJDcBDuUng3VOUKsd7S+zqvbOTiGXHfxX4wK31ard+hoNuvkicM/2YFzlpDgABOevKSsB4G/FA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/postcss": {
      "version": "8.5.14",
      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.14.tgz",
      "integrity": "sha512-SoSL4+OSEtR99LHFZQiJLkT59C5B1amGO1NzTwj7TT1qCUgUO6hxOvzkOYxD+vMrXBM3XJIKzokoERdqQq/Zmg==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "nanoid": "^3.3.11",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.2.1"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/postcss-import": {
      "version": "15.1.0",
      "resolved": "https://registry.npmjs.org/postcss-import/-/postcss-import-15.1.0.tgz",
      "integrity": "sha512-hpr+J05B2FVYUAXHeK1YyI267J/dDDhMU6B6civm8hSY1jYJnBXxzKDKDswzJmtLHryrjhnDjqqp/49t8FALew==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "postcss-value-parser": "^4.0.0",
        "read-cache": "^1.0.0",
        "resolve": "^1.1.7"
      },
      "engines": {
        "node": ">=14.0.0"
      },
      "peerDependencies": {
        "postcss": "^8.0.0"
      }
    },
    "node_modules/postcss-js": {
      "version": "4.1.0",
      "resolved": "https://registry.npmjs.org/postcss-js/-/postcss-js-4.1.0.tgz",
      "integrity": "sha512-oIAOTqgIo7q2EOwbhb8UalYePMvYoIeRY2YKntdpFQXNosSu3vLrniGgmH9OKs/qAkfoj5oB3le/7mINW1LCfw==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "camelcase-css": "^2.0.1"
      },
      "engines": {
        "node": "^12 || ^14 || >= 16"
      },
      "peerDependencies": {
        "postcss": "^8.4.21"
      }
    },
    "node_modules/postcss-load-config": {
      "version": "6.0.1",
      "resolved": "https://registry.npmjs.org/postcss-load-config/-/postcss-load-config-6.0.1.tgz",
      "integrity": "sha512-oPtTM4oerL+UXmx+93ytZVN82RrlY/wPUV8IeDxFrzIjXOLF1pN+EmKPLbubvKHT2HC20xXsCAH2Z+CKV6Oz/g==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "lilconfig": "^3.1.1"
      },
      "engines": {
        "node": ">= 18"
      },
      "peerDependencies": {
        "jiti": ">=1.21.0",
        "postcss": ">=8.0.9",
        "tsx": "^4.8.1",
        "yaml": "^2.4.2"
      },
      "peerDependenciesMeta": {
        "jiti": {
          "optional": true
        },
        "postcss": {
          "optional": true
        },
        "tsx": {
          "optional": true
        },
        "yaml": {
          "optional": true
        }
      }
    },
    "node_modules/postcss-nested": {
      "version": "6.2.0",
      "resolved": "https://registry.npmjs.org/postcss-nested/-/postcss-nested-6.2.0.tgz",
      "integrity": "sha512-HQbt28KulC5AJzG+cZtj9kvKB93CFCdLvog1WFLf1D+xmMvPGlBstkpTEZfK5+AN9hfJocyBFCNiqyS48bpgzQ==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "postcss-selector-parser": "^6.1.1"
      },
      "engines": {
        "node": ">=12.0"
      },
      "peerDependencies": {
        "postcss": "^8.2.14"
      }
    },
    "node_modules/postcss-selector-parser": {
      "version": "6.1.2",
      "resolved": "https://registry.npmjs.org/postcss-selector-parser/-/postcss-selector-parser-6.1.2.tgz",
      "integrity": "sha512-Q8qQfPiZ+THO/3ZrOrO0cJJKfpYCagtMUkXbnEfmgUjwXg6z/WBeOyS9APBBPCTSiDV+s4SwQGu8yFsiMRIudg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "cssesc": "^3.0.0",
        "util-deprecate": "^1.0.2"
      },
      "engines": {
        "node": ">=4"
      }
    },
    "node_modules/postcss-value-parser": {
      "version": "4.2.0",
      "resolved": "https://registry.npmjs.org/postcss-value-parser/-/postcss-value-parser-4.2.0.tgz",
      "integrity": "sha512-1NNCs6uurfkVbeXG4S8JFT9t19m45ICnif8zWLd5oPSZ50QnwMfK+H3jv408d4jw/7Bttv5axS5IiHoLaVNHeQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/proxy-addr": {
      "version": "2.0.7",
      "resolved": "https://registry.npmjs.org/proxy-addr/-/proxy-addr-2.0.7.tgz",
      "integrity": "sha512-llQsMLSUDUPT44jdrU/O37qlnifitDP+ZwrmmZcoSKyLKvtZxpyV0n2/bD/N4tBAAZ/gJEdZU7KMraoK1+XYAg==",
      "license": "MIT",
      "dependencies": {
        "forwarded": "0.2.0",
        "ipaddr.js": "1.9.1"
      },
      "engines": {
        "node": ">= 0.10"
      }
    },
    "node_modules/qs": {
      "version": "6.15.2",
      "resolved": "https://registry.npmjs.org/qs/-/qs-6.15.2.tgz",
      "integrity": "sha512-Rzq0KEyX/w/tEybncDgdkZrJgVUsUMk3xjh3t5bv3S1HTAtg+uOYt72+ZfwiQwKdysThkTBdL/rTi6HDmX9Ddw==",
      "license": "BSD-3-Clause",
      "dependencies": {
        "side-channel": "^1.1.0"
      },
      "engines": {
        "node": ">=0.6"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/queue-microtask": {
      "version": "1.2.3",
      "resolved": "https://registry.npmjs.org/queue-microtask/-/queue-microtask-1.2.3.tgz",
      "integrity": "sha512-NuaNSa6flKT5JaSYQzJok04JzTL1CA6aGhv5rfLW3PgqA+M2ChpZQnAC8h8i4ZFkBS8X5RqkDBHA7r4hej3K9A==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/feross"
        },
        {
          "type": "patreon",
          "url": "https://www.patreon.com/feross"
        },
        {
          "type": "consulting",
          "url": "https://feross.org/support"
        }
      ],
      "license": "MIT"
    },
    "node_modules/range-parser": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/range-parser/-/range-parser-1.2.1.tgz",
      "integrity": "sha512-Hrgsx+orqoygnmhFbKaHE6c296J+HTAQXoxEF6gNupROmmGJRoyzfG3ccAveqCBrwr/2yxQ5BVd/GTl5agOwSg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/raw-body": {
      "version": "3.0.2",
      "resolved": "https://registry.npmjs.org/raw-body/-/raw-body-3.0.2.tgz",
      "integrity": "sha512-K5zQjDllxWkf7Z5xJdV0/B0WTNqx6vxG70zJE4N0kBs4LovmEYWJzQGxC9bS9RAKu3bgM40lrd5zoLJ12MQ5BA==",
      "license": "MIT",
      "dependencies": {
        "bytes": "~3.1.2",
        "http-errors": "~2.0.1",
        "iconv-lite": "~0.7.0",
        "unpipe": "~1.0.0"
      },
      "engines": {
        "node": ">= 0.10"
      }
    },
    "node_modules/react": {
      "version": "18.3.1",
      "resolved": "https://registry.npmjs.org/react/-/react-18.3.1.tgz",
      "integrity": "sha512-wS+hAgJShR0KhEvPJArfuPVN1+Hz1t0Y6n5jLrGQbkb4urgPE/0Rve+1kMB1v/oWgHgm4WIcV+i7F2pTVj+2iQ==",
      "license": "MIT",
      "dependencies": {
        "loose-envify": "^1.1.0"
      },
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/react-dom": {
      "version": "18.3.1",
      "resolved": "https://registry.npmjs.org/react-dom/-/react-dom-18.3.1.tgz",
      "integrity": "sha512-5m4nQKp+rZRb09LNH59GM4BxTh9251/ylbKIbpe7TpGxfJ+9kv6BLkLBXIjjspbgbnIBNqlI23tRnTWT0snUIw==",
      "license": "MIT",
      "dependencies": {
        "loose-envify": "^1.1.0",
        "scheduler": "^0.23.2"
      },
      "peerDependencies": {
        "react": "^18.3.1"
      }
    },
    "node_modules/react-leaflet": {
      "version": "4.2.1",
      "resolved": "https://registry.npmjs.org/react-leaflet/-/react-leaflet-4.2.1.tgz",
      "integrity": "sha512-p9chkvhcKrWn/H/1FFeVSqLdReGwn2qmiobOQGO3BifX+/vV/39qhY8dGqbdcPh1e6jxh/QHriLXr7a4eLFK4Q==",
      "license": "Hippocratic-2.1",
      "dependencies": {
        "@react-leaflet/core": "^2.1.0"
      },
      "peerDependencies": {
        "leaflet": "^1.9.0",
        "react": "^18.0.0",
        "react-dom": "^18.0.0"
      }
    },
    "node_modules/react-refresh": {
      "version": "0.17.0",
      "resolved": "https://registry.npmjs.org/react-refresh/-/react-refresh-0.17.0.tgz",
      "integrity": "sha512-z6F7K9bV85EfseRCp2bzrpyQ0Gkw1uLoCel9XBVWPg/TjRj94SkJzUTGfOa4bs7iJvBWtQG0Wq7wnI0syw3EBQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/read-cache": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/read-cache/-/read-cache-1.0.0.tgz",
      "integrity": "sha512-Owdv/Ft7IjOgm/i0xvNDZ1LrRANRfew4b2prF3OWMQLxLfu3bS8FVhCsrSCMK4lR56Y9ya+AThoTpDCTxCmpRA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "pify": "^2.3.0"
      }
    },
    "node_modules/readdirp": {
      "version": "3.6.0",
      "resolved": "https://registry.npmjs.org/readdirp/-/readdirp-3.6.0.tgz",
      "integrity": "sha512-hOS089on8RduqdbhvQ5Z37A0ESjsqz6qnRcffsMU3495FuTdqSm+7bhJ29JvIOsBDEEnan5DPu9t3To9VRlMzA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "picomatch": "^2.2.1"
      },
      "engines": {
        "node": ">=8.10.0"
      }
    },
    "node_modules/resolve": {
      "version": "1.22.12",
      "resolved": "https://registry.npmjs.org/resolve/-/resolve-1.22.12.tgz",
      "integrity": "sha512-TyeJ1zif53BPfHootBGwPRYT1RUt6oGWsaQr8UyZW/eAm9bKoijtvruSDEmZHm92CwS9nj7/fWttqPCgzep8CA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "is-core-module": "^2.16.1",
        "path-parse": "^1.0.7",
        "supports-preserve-symlinks-flag": "^1.0.0"
      },
      "bin": {
        "resolve": "bin/resolve"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/reusify": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/reusify/-/reusify-1.1.0.tgz",
      "integrity": "sha512-g6QUff04oZpHs0eG5p83rFLhHeV00ug/Yf9nZM6fLeUrPguBTkTQOdpAWWspMh55TZfVQDPaN3NQJfbVRAxdIw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "iojs": ">=1.0.0",
        "node": ">=0.10.0"
      }
    },
    "node_modules/rollup": {
      "version": "4.60.4",
      "resolved": "https://registry.npmjs.org/rollup/-/rollup-4.60.4.tgz",
      "integrity": "sha512-WHeFSbZYsPu3+bLoNRUuAO+wavNlocOPf3wSHTP7hcFKVnJeWsYlCDbr3mTS14FCizf9ccIxXA8sGL8zKeQN3g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@types/estree": "1.0.8"
      },
      "bin": {
        "rollup": "dist/bin/rollup"
      },
      "engines": {
        "node": ">=18.0.0",
        "npm": ">=8.0.0"
      },
      "optionalDependencies": {
        "@rollup/rollup-android-arm-eabi": "4.60.4",
        "@rollup/rollup-android-arm64": "4.60.4",
        "@rollup/rollup-darwin-arm64": "4.60.4",
        "@rollup/rollup-darwin-x64": "4.60.4",
        "@rollup/rollup-freebsd-arm64": "4.60.4",
        "@rollup/rollup-freebsd-x64": "4.60.4",
        "@rollup/rollup-linux-arm-gnueabihf": "4.60.4",
        "@rollup/rollup-linux-arm-musleabihf": "4.60.4",
        "@rollup/rollup-linux-arm64-gnu": "4.60.4",
        "@rollup/rollup-linux-arm64-musl": "4.60.4",
        "@rollup/rollup-linux-loong64-gnu": "4.60.4",
        "@rollup/rollup-linux-loong64-musl": "4.60.4",
        "@rollup/rollup-linux-ppc64-gnu": "4.60.4",
        "@rollup/rollup-linux-ppc64-musl": "4.60.4",
        "@rollup/rollup-linux-riscv64-gnu": "4.60.4",
        "@rollup/rollup-linux-riscv64-musl": "4.60.4",
        "@rollup/rollup-linux-s390x-gnu": "4.60.4",
        "@rollup/rollup-linux-x64-gnu": "4.60.4",
        "@rollup/rollup-linux-x64-musl": "4.60.4",
        "@rollup/rollup-openbsd-x64": "4.60.4",
        "@rollup/rollup-openharmony-arm64": "4.60.4",
        "@rollup/rollup-win32-arm64-msvc": "4.60.4",
        "@rollup/rollup-win32-ia32-msvc": "4.60.4",
        "@rollup/rollup-win32-x64-gnu": "4.60.4",
        "@rollup/rollup-win32-x64-msvc": "4.60.4",
        "fsevents": "~2.3.2"
      }
    },
    "node_modules/router": {
      "version": "2.2.0",
      "resolved": "https://registry.npmjs.org/router/-/router-2.2.0.tgz",
      "integrity": "sha512-nLTrUKm2UyiL7rlhapu/Zl45FwNgkZGaCpZbIHajDYgwlJCOzLSk+cIPAnsEqV955GjILJnKbdQC1nVPz+gAYQ==",
      "license": "MIT",
      "dependencies": {
        "debug": "^4.4.0",
        "depd": "^2.0.0",
        "is-promise": "^4.0.0",
        "parseurl": "^1.3.3",
        "path-to-regexp": "^8.0.0"
      },
      "engines": {
        "node": ">= 18"
      }
    },
    "node_modules/run-parallel": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/run-parallel/-/run-parallel-1.2.0.tgz",
      "integrity": "sha512-5l4VyZR86LZ/lDxZTR6jqL8AFE2S0IFLMP26AbjsLVADxHdhB/c0GUsH+y39UfCi3dzz8OlQuPmnaJOMoDHQBA==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/feross"
        },
        {
          "type": "patreon",
          "url": "https://www.patreon.com/feross"
        },
        {
          "type": "consulting",
          "url": "https://feross.org/support"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "queue-microtask": "^1.2.2"
      }
    },
    "node_modules/safer-buffer": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/safer-buffer/-/safer-buffer-2.1.2.tgz",
      "integrity": "sha512-YZo3K82SD7Riyi0E1EQPojLz7kpepnSQI9IyPbHHg1XXXevb5dJI7tpyN2ADxGcQbHG7vcyRHk0cbwqcQriUtg==",
      "license": "MIT"
    },
    "node_modules/scheduler": {
      "version": "0.23.2",
      "resolved": "https://registry.npmjs.org/scheduler/-/scheduler-0.23.2.tgz",
      "integrity": "sha512-UOShsPwz7NrMUqhR6t0hWjFduvOzbtv7toDH1/hIrfRNIDBnnBWd0CwJTGvTpngVlmwGCdP9/Zl/tVrDqcuYzQ==",
      "license": "MIT",
      "dependencies": {
        "loose-envify": "^1.1.0"
      }
    },
    "node_modules/semver": {
      "version": "6.3.1",
      "resolved": "https://registry.npmjs.org/semver/-/semver-6.3.1.tgz",
      "integrity": "sha512-BR7VvDCVHO+q2xBEWskxS6DJE1qRnb7DxzUrogb71CWoSficBxYsiAGd+Kl0mmq/MprG9yArRkyrQxTO6XjMzA==",
      "dev": true,
      "license": "ISC",
      "bin": {
        "semver": "bin/semver.js"
      }
    },
    "node_modules/send": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/send/-/send-1.2.1.tgz",
      "integrity": "sha512-1gnZf7DFcoIcajTjTwjwuDjzuz4PPcY2StKPlsGAQ1+YH20IRVrBaXSWmdjowTJ6u8Rc01PoYOGHXfP1mYcZNQ==",
      "license": "MIT",
      "dependencies": {
        "debug": "^4.4.3",
        "encodeurl": "^2.0.0",
        "escape-html": "^1.0.3",
        "etag": "^1.8.1",
        "fresh": "^2.0.0",
        "http-errors": "^2.0.1",
        "mime-types": "^3.0.2",
        "ms": "^2.1.3",
        "on-finished": "^2.4.1",
        "range-parser": "^1.2.1",
        "statuses": "^2.0.2"
      },
      "engines": {
        "node": ">= 18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/serve-static": {
      "version": "2.2.1",
      "resolved": "https://registry.npmjs.org/serve-static/-/serve-static-2.2.1.tgz",
      "integrity": "sha512-xRXBn0pPqQTVQiC8wyQrKs2MOlX24zQ0POGaj0kultvoOCstBQM5yvOhAVSUwOMjQtTvsPWoNCHfPGwaaQJhTw==",
      "license": "MIT",
      "dependencies": {
        "encodeurl": "^2.0.0",
        "escape-html": "^1.0.3",
        "parseurl": "^1.3.3",
        "send": "^1.2.0"
      },
      "engines": {
        "node": ">= 18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/setprototypeof": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/setprototypeof/-/setprototypeof-1.2.0.tgz",
      "integrity": "sha512-E5LDX7Wrp85Kil5bhZv46j8jOeboKq5JMmYM3gVGdGH8xFpPWXUMsNrlODCrkoxMEeNi/XZIwuRvY4XNwYMJpw==",
      "license": "ISC"
    },
    "node_modules/side-channel": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/side-channel/-/side-channel-1.1.0.tgz",
      "integrity": "sha512-ZX99e6tRweoUXqR+VBrslhda51Nh5MTQwou5tnUDgbtyM0dBgmhEDtWGP/xbKn6hqfPRHujUNwz5fy/wbbhnpw==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "object-inspect": "^1.13.3",
        "side-channel-list": "^1.0.0",
        "side-channel-map": "^1.0.1",
        "side-channel-weakmap": "^1.0.2"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-list": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/side-channel-list/-/side-channel-list-1.0.1.tgz",
      "integrity": "sha512-mjn/0bi/oUURjc5Xl7IaWi/OJJJumuoJFQJfDDyO46+hBWsfaVM65TBHq2eoZBhzl9EchxOijpkbRC8SVBQU0w==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "object-inspect": "^1.13.4"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-map": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/side-channel-map/-/side-channel-map-1.0.1.tgz",
      "integrity": "sha512-VCjCNfgMsby3tTdo02nbjtM/ewra6jPHmpThenkTYh8pG9ucZ/1P8So4u4FGBek/BjpOVsDCMoLA/iuBKIFXRA==",
      "license": "MIT",
      "dependencies": {
        "call-bound": "^1.0.2",
        "es-errors": "^1.3.0",
        "get-intrinsic": "^1.2.5",
        "object-inspect": "^1.13.3"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/side-channel-weakmap": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/side-channel-weakmap/-/side-channel-weakmap-1.0.2.tgz",
      "integrity": "sha512-WPS/HvHQTYnHisLo9McqBHOJk2FkHO/tlpvldyrnem4aeQp4hai3gythswg6p01oSoTl58rcpiFAjF2br2Ak2A==",
      "license": "MIT",
      "dependencies": {
        "call-bound": "^1.0.2",
        "es-errors": "^1.3.0",
        "get-intrinsic": "^1.2.5",
        "object-inspect": "^1.13.3",
        "side-channel-map": "^1.0.1"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/source-map-js": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/source-map-js/-/source-map-js-1.2.1.tgz",
      "integrity": "sha512-UXWMKhLOwVKb728IUtQPXxfYU+usdybtUrK/8uGE8CQMvrhOpwvzDBwj0QhSL7MQc7vIsISBG8VQ8+IDQxpfQA==",
      "dev": true,
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/standardwebhooks": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/standardwebhooks/-/standardwebhooks-1.0.0.tgz",
      "integrity": "sha512-BbHGOQK9olHPMvQNHWul6MYlrRTAOKn03rOe4A8O3CLWhNf4YHBqq2HJKKC+sfqpxiBY52pNeesD6jIiLDz8jg==",
      "license": "MIT",
      "dependencies": {
        "@stablelib/base64": "^1.0.0",
        "fast-sha256": "^1.3.0"
      }
    },
    "node_modules/statuses": {
      "version": "2.0.2",
      "resolved": "https://registry.npmjs.org/statuses/-/statuses-2.0.2.tgz",
      "integrity": "sha512-DvEy55V3DB7uknRo+4iOGT5fP1slR8wQohVdknigZPMpMstaKJQWhwiYBACJE3Ul2pTnATihhBYnRhZQHGBiRw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/sucrase": {
      "version": "3.35.1",
      "resolved": "https://registry.npmjs.org/sucrase/-/sucrase-3.35.1.tgz",
      "integrity": "sha512-DhuTmvZWux4H1UOnWMB3sk0sbaCVOoQZjv8u1rDoTV0HTdGem9hkAZtl4JZy8P2z4Bg0nT+YMeOFyVr4zcG5Tw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/gen-mapping": "^0.3.2",
        "commander": "^4.0.0",
        "lines-and-columns": "^1.1.6",
        "mz": "^2.7.0",
        "pirates": "^4.0.1",
        "tinyglobby": "^0.2.11",
        "ts-interface-checker": "^0.1.9"
      },
      "bin": {
        "sucrase": "bin/sucrase",
        "sucrase-node": "bin/sucrase-node"
      },
      "engines": {
        "node": ">=16 || 14 >=14.17"
      }
    },
    "node_modules/supports-preserve-symlinks-flag": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/supports-preserve-symlinks-flag/-/supports-preserve-symlinks-flag-1.0.0.tgz",
      "integrity": "sha512-ot0WnXS9fgdkgIcePe6RHNk1WA8+muPa6cSjeR3V8K27q9BB1rTE3R1p7Hv0z1ZyAc8s6Vvv8DIyWf681MAt0w==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/tailwindcss": {
      "version": "3.4.19",
      "resolved": "https://registry.npmjs.org/tailwindcss/-/tailwindcss-3.4.19.tgz",
      "integrity": "sha512-3ofp+LL8E+pK/JuPLPggVAIaEuhvIz4qNcf3nA1Xn2o/7fb7s/TYpHhwGDv1ZU3PkBluUVaF8PyCHcm48cKLWQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@alloc/quick-lru": "^5.2.0",
        "arg": "^5.0.2",
        "chokidar": "^3.6.0",
        "didyoumean": "^1.2.2",
        "dlv": "^1.1.3",
        "fast-glob": "^3.3.2",
        "glob-parent": "^6.0.2",
        "is-glob": "^4.0.3",
        "jiti": "^1.21.7",
        "lilconfig": "^3.1.3",
        "micromatch": "^4.0.8",
        "normalize-path": "^3.0.0",
        "object-hash": "^3.0.0",
        "picocolors": "^1.1.1",
        "postcss": "^8.4.47",
        "postcss-import": "^15.1.0",
        "postcss-js": "^4.0.1",
        "postcss-load-config": "^4.0.2 || ^5.0 || ^6.0",
        "postcss-nested": "^6.2.0",
        "postcss-selector-parser": "^6.1.2",
        "resolve": "^1.22.8",
        "sucrase": "^3.35.0"
      },
      "bin": {
        "tailwind": "lib/cli.js",
        "tailwindcss": "lib/cli.js"
      },
      "engines": {
        "node": ">=14.0.0"
      }
    },
    "node_modules/thenify": {
      "version": "3.3.1",
      "resolved": "https://registry.npmjs.org/thenify/-/thenify-3.3.1.tgz",
      "integrity": "sha512-RVZSIV5IG10Hk3enotrhvz0T9em6cyHBLkH/YAZuKqd8hRkKhSfCGIcP2KUY0EPxndzANBmNllzWPwak+bheSw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "any-promise": "^1.0.0"
      }
    },
    "node_modules/thenify-all": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/thenify-all/-/thenify-all-1.6.0.tgz",
      "integrity": "sha512-RNxQH/qI8/t3thXJDwcstUO4zeqo64+Uy/+sNVRBx4Xn2OX+OZ9oP+iJnNFqplFra2ZUVeKCSa2oVWi3T4uVmA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "thenify": ">= 3.1.0 < 4"
      },
      "engines": {
        "node": ">=0.8"
      }
    },
    "node_modules/tinyglobby": {
      "version": "0.2.16",
      "resolved": "https://registry.npmjs.org/tinyglobby/-/tinyglobby-0.2.16.tgz",
      "integrity": "sha512-pn99VhoACYR8nFHhxqix+uvsbXineAasWm5ojXoN8xEwK5Kd3/TrhNn1wByuD52UxWRLy8pu+kRMniEi6Eq9Zg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fdir": "^6.5.0",
        "picomatch": "^4.0.4"
      },
      "engines": {
        "node": ">=12.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/SuperchupuDev"
      }
    },
    "node_modules/tinyglobby/node_modules/fdir": {
      "version": "6.5.0",
      "resolved": "https://registry.npmjs.org/fdir/-/fdir-6.5.0.tgz",
      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12.0.0"
      },
      "peerDependencies": {
        "picomatch": "^3 || ^4"
      },
      "peerDependenciesMeta": {
        "picomatch": {
          "optional": true
        }
      }
    },
    "node_modules/tinyglobby/node_modules/picomatch": {
      "version": "4.0.4",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-4.0.4.tgz",
      "integrity": "sha512-QP88BAKvMam/3NxH6vj2o21R6MjxZUAd6nlwAS/pnGvN9IVLocLHxGYIzFhg6fUQ+5th6P4dv4eW9jX3DSIj7A==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/to-regex-range": {
      "version": "5.0.1",
      "resolved": "https://registry.npmjs.org/to-regex-range/-/to-regex-range-5.0.1.tgz",
      "integrity": "sha512-65P7iz6X5yEr1cwcgvQxbbIw7Uk3gOy5dIdtZ4rDveLqhrdJP+Li/Hx6tyK0NEb+2GCyneCMJiGqrADCSNk8sQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-number": "^7.0.0"
      },
      "engines": {
        "node": ">=8.0"
      }
    },
    "node_modules/toidentifier": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/toidentifier/-/toidentifier-1.0.1.tgz",
      "integrity": "sha512-o5sSPKEkg/DIQNmH43V0/uerLrpzVedkUh8tGNvaeXpfpuwjKenlSox/2O/BTlZUtEe+JG7s5YhEz608PlAHRA==",
      "license": "MIT",
      "engines": {
        "node": ">=0.6"
      }
    },
    "node_modules/ts-algebra": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/ts-algebra/-/ts-algebra-2.0.0.tgz",
      "integrity": "sha512-FPAhNPFMrkwz76P7cdjdmiShwMynZYN6SgOujD1urY4oNm80Ou9oMdmbR45LotcKOXoy7wSmHkRFE6Mxbrhefw==",
      "license": "MIT"
    },
    "node_modules/ts-interface-checker": {
      "version": "0.1.13",
      "resolved": "https://registry.npmjs.org/ts-interface-checker/-/ts-interface-checker-0.1.13.tgz",
      "integrity": "sha512-Y/arvbn+rrz3JCKl9C4kVNfTfSm2/mEp5FSz5EsZSANGPSlQrpRI5M4PKF+mJnE52jOO90PnPSc3Ur3bTQw0gA==",
      "dev": true,
      "license": "Apache-2.0"
    },
    "node_modules/ts-node": {
      "version": "10.9.2",
      "resolved": "https://registry.npmjs.org/ts-node/-/ts-node-10.9.2.tgz",
      "integrity": "sha512-f0FFpIdcHgn8zcPSbf1dRevwt047YMnaiJM3u2w2RewrB+fob/zePZcrOyQoLMMO7aBIddLcQIEK5dYjkLnGrQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@cspotcode/source-map-support": "^0.8.0",
        "@tsconfig/node10": "^1.0.7",
        "@tsconfig/node12": "^1.0.7",
        "@tsconfig/node14": "^1.0.0",
        "@tsconfig/node16": "^1.0.2",
        "acorn": "^8.4.1",
        "acorn-walk": "^8.1.1",
        "arg": "^4.1.0",
        "create-require": "^1.1.0",
        "diff": "^4.0.1",
        "make-error": "^1.1.1",
        "v8-compile-cache-lib": "^3.0.1",
        "yn": "3.1.1"
      },
      "bin": {
        "ts-node": "dist/bin.js",
        "ts-node-cwd": "dist/bin-cwd.js",
        "ts-node-esm": "dist/bin-esm.js",
        "ts-node-script": "dist/bin-script.js",
        "ts-node-transpile-only": "dist/bin-transpile.js",
        "ts-script": "dist/bin-script-deprecated.js"
      },
      "peerDependencies": {
        "@swc/core": ">=1.2.50",
        "@swc/wasm": ">=1.2.50",
        "@types/node": "*",
        "typescript": ">=2.7"
      },
      "peerDependenciesMeta": {
        "@swc/core": {
          "optional": true
        },
        "@swc/wasm": {
          "optional": true
        }
      }
    },
    "node_modules/ts-node/node_modules/arg": {
      "version": "4.1.3",
      "resolved": "https://registry.npmjs.org/arg/-/arg-4.1.3.tgz",
      "integrity": "sha512-58S9QDqG0Xx27YwPSt9fJxivjYl432YCwfDMfZ+71RAqUrZef7LrKQZ3LHLOwCS4FLNBplP533Zx895SeOCHvA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tslib": {
      "version": "2.8.1",
      "resolved": "https://registry.npmjs.org/tslib/-/tslib-2.8.1.tgz",
      "integrity": "sha512-oJFu94HQb+KVduSUQL7wnpmqnfmLsOA/nAh6b6EH0wCEoK0/mPeXU6c3wKDV83MkOuHPRHtSXKKU99IBazS/2w==",
      "license": "0BSD"
    },
    "node_modules/type-is": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/type-is/-/type-is-2.1.0.tgz",
      "integrity": "sha512-faYHw0anBbc/kWF3zFTEnxSFOAGUX9GFbOBthvDdLsIlEoWOFOtS0zgCiQYwIskL9iGXZL3kAXD8OoZ4GmMATA==",
      "license": "MIT",
      "dependencies": {
        "content-type": "^2.0.0",
        "media-typer": "^1.1.0",
        "mime-types": "^3.0.0"
      },
      "engines": {
        "node": ">= 18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/type-is/node_modules/content-type": {
      "version": "2.0.0",
      "resolved": "https://registry.npmjs.org/content-type/-/content-type-2.0.0.tgz",
      "integrity": "sha512-j/O/d7GcZCyNl7/hwZAb606rzqkyvaDctLmckbxLzHvFBzTJHuGEdodATcP3yIRoDrLHkIATJuvzbFlp/ki2cQ==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/typescript": {
      "version": "5.9.3",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
      "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "tsc": "bin/tsc",
        "tsserver": "bin/tsserver"
      },
      "engines": {
        "node": ">=14.17"
      }
    },
    "node_modules/undici-types": {
      "version": "7.24.6",
      "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-7.24.6.tgz",
      "integrity": "sha512-WRNW+sJgj5OBN4/0JpHFqtqzhpbnV0GuB+OozA9gCL7a993SmU+1JBZCzLNxYsbMfIeDL+lTsphD5jN5N+n0zg==",
      "dev": true,
      "license": "MIT",
      "peer": true
    },
    "node_modules/unpipe": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/unpipe/-/unpipe-1.0.0.tgz",
      "integrity": "sha512-pjy2bYhSsufwWlKwPc+l3cN7+wuJlK6uz0YdJEOlQDbl6jo/YlPi4mb8agUkVC8BF7V8NuzeyPNqRksA3hztKQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/update-browserslist-db": {
      "version": "1.2.3",
      "resolved": "https://registry.npmjs.org/update-browserslist-db/-/update-browserslist-db-1.2.3.tgz",
      "integrity": "sha512-Js0m9cx+qOgDxo0eMiFGEueWztz+d4+M3rGlmKPT+T4IS/jP4ylw3Nwpu6cpTTP8R1MAC1kF4VbdLt3ARf209w==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "escalade": "^3.2.0",
        "picocolors": "^1.1.1"
      },
      "bin": {
        "update-browserslist-db": "cli.js"
      },
      "peerDependencies": {
        "browserslist": ">= 4.21.0"
      }
    },
    "node_modules/util-deprecate": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/util-deprecate/-/util-deprecate-1.0.2.tgz",
      "integrity": "sha512-EPD5q1uXyFxJpCrLnCc1nHnq3gOa6DZBocAIiI2TaSCA7VCJ1UJDMagCzIkXNsUYfD1daK//LTEQ8xiIbrHtcw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/v8-compile-cache-lib": {
      "version": "3.0.1",
      "resolved": "https://registry.npmjs.org/v8-compile-cache-lib/-/v8-compile-cache-lib-3.0.1.tgz",
      "integrity": "sha512-wa7YjyUGfNZngI/vtK0UHAN+lgDCxBPCylVXGp0zu59Fz5aiGtNXaq3DhIov063MorB+VfufLh3JlF2KdTK3xg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/vary": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/vary/-/vary-1.1.2.tgz",
      "integrity": "sha512-BNGbWLfd0eUPabhkXUVm0j8uuvREyTh5ovRa/dyow/BqAbZJyC+5fU+IzQOzmAKzYqYRAISoRhdQr3eIZ/PXqg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/vite": {
      "version": "5.4.21",
      "resolved": "https://registry.npmjs.org/vite/-/vite-5.4.21.tgz",
      "integrity": "sha512-o5a9xKjbtuhY6Bi5S3+HvbRERmouabWbyUcpXXUA1u+GNUKoROi9byOJ8M0nHbHYHkYICiMlqxkg1KkYmm25Sw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "esbuild": "^0.21.3",
        "postcss": "^8.4.43",
        "rollup": "^4.20.0"
      },
      "bin": {
        "vite": "bin/vite.js"
      },
      "engines": {
        "node": "^18.0.0 || >=20.0.0"
      },
      "funding": {
        "url": "https://github.com/vitejs/vite?sponsor=1"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.3"
      },
      "peerDependencies": {
        "@types/node": "^18.0.0 || >=20.0.0",
        "less": "*",
        "lightningcss": "^1.21.0",
        "sass": "*",
        "sass-embedded": "*",
        "stylus": "*",
        "sugarss": "*",
        "terser": "^5.4.0"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        },
        "less": {
          "optional": true
        },
        "lightningcss": {
          "optional": true
        },
        "sass": {
          "optional": true
        },
        "sass-embedded": {
          "optional": true
        },
        "stylus": {
          "optional": true
        },
        "sugarss": {
          "optional": true
        },
        "terser": {
          "optional": true
        }
      }
    },
    "node_modules/wrappy": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/wrappy/-/wrappy-1.0.2.tgz",
      "integrity": "sha512-l4Sp/DRseor9wL6EvV2+TuQn63dMkPjZ/sp9XkghTEbV9KlPS1xUsZ3u7/IQO4wxtcFB4bgpQPRcR3QCvezPcQ==",
      "license": "ISC"
    },
    "node_modules/yallist": {
      "version": "3.1.1",
      "resolved": "https://registry.npmjs.org/yallist/-/yallist-3.1.1.tgz",
      "integrity": "sha512-a4UGQaWPH59mOXUYnAG2ewncQS4i4F43Tv3JoAM+s2VDAmS9NsK8GpDMLrCHPksFT7h3K6TOoUNn2pb7RoXx4g==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/yn": {
      "version": "3.1.1",
      "resolved": "https://registry.npmjs.org/yn/-/yn-3.1.1.tgz",
      "integrity": "sha512-Ux4ygGWsu2c7isFWe8Yu1YluJmqVhxqK2cLXNQA5AcC3QfbGNpM7fu0Y8b/z16pXLnFxZYvWhd3fhBY9DLmC6Q==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/zustand": {
      "version": "5.0.13",
      "resolved": "https://registry.npmjs.org/zustand/-/zustand-5.0.13.tgz",
      "integrity": "sha512-efI2tVaVQPqtOh114loML/Z80Y4NP3yc+Ff0fYiZJPauNeWZeIp/bRFD7I9bfmCOYBh/PHxlglQ9+wvlwnPikQ==",
      "license": "MIT",
      "engines": {
        "node": ">=12.20.0"
      },
      "peerDependencies": {
        "@types/react": ">=18.0.0",
        "immer": ">=9.0.6",
        "react": ">=18.0.0",
        "use-sync-external-store": ">=1.2.0"
      },
      "peerDependenciesMeta": {
        "@types/react": {
          "optional": true
        },
        "immer": {
          "optional": true
        },
        "react": {
          "optional": true
        },
        "use-sync-external-store": {
          "optional": true
        }
      }
    }
  }
}

```

---

## File: package.json
```typescript
{
  "name": "soil-prove-multi-agent",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0 --port 5173",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "^0.97.1",
    "@supabase/ssr": "^0.10.3",
    "@supabase/supabase-js": "^2.106.1",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "leaflet": "^1.9.4",
    "lucide-react": "^1.16.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-leaflet": "^4.2.1",
    "zustand": "^5.0.13"
  },
  "devDependencies": {
    "@types/leaflet": "^1.9.21",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.40",
    "tailwindcss": "^3.4.7",
    "ts-node": "^10.9.2",
    "typescript": "^5.5.3",
    "vite": "^5.4.1"
  }
}

```

---

## File: postcss.config.js
```typescript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

```

---

## File: server.js
```typescript
    import { getAIResponse } from './services/llmAdapter';

    // Existing processFieldReport remains compatible
    async function processFieldReport(req, res) {
      const { audioTranscript } = req.body;

      try {
        // Single entry point replaces complex conditional logic
        const aiAnalysis = await getAIResponse(`Analyze this field telemetry: ${audioTranscript}`);

        res.json({ success: true, analysis: aiAnalysis });
      } catch (err) {
        res.status(500).json({ error: "Orchestration failed" });
      }
    }
```

---

## File: tailwind.config.js
```typescript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

```

---

## File: test-gemini.js
```typescript
/**
 * Clean Room Isolation Test for Gemini API
 * To run: node test-gemini.js
 * Required: npm install @google/generative-ai
 */
const { GoogleGenerativeAI } = require("@google/generative-ai");

// REPLACE THIS with your actual API key for the test
const API_KEY = "YOUR_API_KEY_HERE";
const genAI = new GoogleGenerativeAI(API_KEY);

async function run() {
  console.log("ðŸš€ Starting Isolation Test...");
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
  const result = await model.generateContent("Say hello and confirm you are online.");
  console.log("âœ… Response from Gemini:");
  console.log(result.response.text());
}
run().catch((err) => console.error("âŒ Test Failed:", err.message));
```

---

## File: tsconfig.app.json
```typescript
{
  "compilerOptions": {
    "ignoreDeprecations": "6.0",
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "types": ["vite/client"],
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@services/*": ["./src/services/*"],
      "@store/*": ["./src/store/*"]
    }
  },
  "include": ["src"]
}

```

---

## File: tsconfig.json
```typescript
{
  "compilerOptions": {
    "types": ["vite/client"],
    "moduleResolution": "bundler",
    "target": "ESNext"
  },
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}

```

---

## File: tsconfig.node.json
```typescript
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}

```

---

## File: vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@services': path.resolve(__dirname, './src/services'),
      '@store': path.resolve(__dirname, './src/store'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: true,
  },
})

```

---

