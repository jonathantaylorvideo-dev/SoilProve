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