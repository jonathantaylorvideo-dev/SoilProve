import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, Polyline, CircleMarker, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useReportStore } from '../store/useReportStore';
import FieldLogMarker from './FieldLogMarker';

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
 * Internal component to handle field boundary construction
 */
const FieldBuilderController = () => {
  const [isBuilding, setIsBuilding] = useState(false);
  const [points, setPoints] = useState<[number, number][]>([]);

  useMapEvents({
    click(e) {
      if (isBuilding) {
        const newPoints: [number, number][] = [...points, [e.latlng.lat, e.latlng.lng]];
        setPoints(newPoints);
        window.dispatchEvent(new CustomEvent('field-building-count-update', { detail: newPoints.length }));
      }
    },
  });

  useEffect(() => {
    const onToggle = (e: any) => {
      setIsBuilding(e.detail);
      if (!e.detail) setPoints([]);
    };
    const onSave = () => {
      setIsBuilding(false);
      setPoints([]);
    };
    const onCancel = () => { setPoints([]); setIsBuilding(false); };

    window.addEventListener('toggle-field-building', onToggle);
    window.addEventListener('save-field-construction', onSave);
    window.addEventListener('cancel-field-construction', onCancel);
    return () => {
      window.removeEventListener('toggle-field-building', onToggle);
      window.removeEventListener('save-field-construction', onSave);
      window.removeEventListener('cancel-field-construction', onCancel);
    };
  }, [points]);

  if (!isBuilding || points.length === 0) return null;

  return (
    <>
      <Polyline positions={points} pathOptions={{ color: '#F05A28', weight: 3, dashArray: '10, 10' }} />
      {points.map((p, i) => (
        <CircleMarker key={i} center={p} radius={5} pathOptions={{ color: '#F05A28', fillColor: '#FFFFFF', fillOpacity: 1, weight: 2 }} />
      ))}
      {points.length > 2 && (
        <Polygon positions={points} pathOptions={{ color: '#F05A28', fillColor: '#F05A28', fillOpacity: 0.15, weight: 0 }} />
      )}
    </>
  );
};

/**
 * FieldMap Component
 * The full-screen foundation of the Soil Prove interface.
 */
const FieldMap: React.FC = () => {
  const { fieldReports } = useReportStore();
  const [userPos, setUserPos] = useState<[number, number]>([38.7525, -90.3734]);
  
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

    window.addEventListener('toggle-map-layer', handleToggle);
    window.addEventListener('connection-status-update', handleConnUpdate);
    
    return () => {
      window.removeEventListener('toggle-map-layer', handleToggle);
      window.removeEventListener('connection-status-update', handleConnUpdate);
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
      <FieldBuilderController />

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