import React from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useReportStore } from '../store/useReportStore';
import ReportModal from './ReportModal';

export default function SpatialDashboard() {
  const { fieldReports, viewingReportId, setViewingReportId } = useReportStore();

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
      <div className="w-80 h-full bg-[#0D3A3B] border-r border-white/10 z-[500] shadow-xl overflow-y-auto">
        <h2 className="text-white p-4 font-bold border-b border-white/10 text-lg">Active Reports</h2>
        {fieldReports.map((r, index) => {
          const displayId = typeof r.id === 'object' ? JSON.stringify(r.id) : String(r.id);
          return (
            <div 
              key={getKey(r.id, 'report', index)} 
              onClick={() => setViewingReportId(r.id)} 
              className="p-4 border-b border-white/5 cursor-pointer hover:bg-white/10 text-white transition-colors"
            >
              <h3 className="font-bold">Report {displayId}</h3>
              <p className="text-xs text-[#CCFF00]">N: {r.nitrogenlbs ?? 0} lbs | ${r.savings ?? 0}</p>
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
            r.geoPayload?.gps?.lat !== undefined && r.geoPayload?.gps?.lng !== undefined ? (
              <Marker 
                key={getKey(r.id, 'marker', index)} 
                position={[r.geoPayload.gps.lat, r.geoPayload.gps.lng]} 
              />
            ) : null
          ))}
        </MapContainer>

        {/* Modal - Render only if report exists */}
        {viewingReportId && fieldReports.find(r => r.id === viewingReportId) && (
          <ReportModal 
            report={fieldReports.find(r => r.id === viewingReportId)} 
            onClose={() => setViewingReportId(null)} 
          />
        )}
      </div>
    </div>
  );
}