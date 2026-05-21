import React from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useReportStore } from '../store/useReportStore';
import ReportModal from './ReportModal';

export default function SpatialDashboard() {
  const { fieldReports, viewingReportId, setViewingReportId } = useReportStore();

  const createPin = (type: string) => new Icon({
    iconUrl: `/pins/pin-${type}.png`,
    iconSize: [48, 48], // Fixed aspect ratio
    iconAnchor: [24, 48],
  });

  return (
    <div className="w-full h-screen flex relative overflow-hidden">
      <div className="w-80 h-full bg-[#0D3A3B] border-r border-white/10 z-[500] shadow-xl overflow-y-auto">
        <h2 className="text-white p-4 font-bold border-b border-white/10 text-lg">Active Reports</h2>
        {fieldReports.map((r) => (
          <div key={r.id} onClick={() => setViewingReportId(r.id)} className="p-4 border-b border-white/5 cursor-pointer hover:bg-white/10 text-white transition-colors">
            <h3 className="font-bold">Report {r.id}</h3>
            <p className="text-xs text-[#CCFF00]">N: {r.nitrogenlbs} lbs | ${r.savings}</p>
          </div>
        ))}
      </div>

      <div className="flex-1 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[400]">
           <div className="w-16 h-16 border-2 border-white/50 rounded-full animate-pulse" />
        </div>
        <MapContainer center={[38.737, -90.413]} zoom={15} className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {fieldReports.map(r => (
            <Marker key={r.id} position={[r.geoPayload.gps.lat, r.geoPayload.gps.lng]} icon={createPin('general')} />
          ))}
        </MapContainer>
      </div>

      {viewingReportId && (
        <ReportModal 
          report={fieldReports.find(r => r.id === viewingReportId)} 
          onClose={() => setViewingReportId(null)} 
        />
      )}
    </div>
  );
}