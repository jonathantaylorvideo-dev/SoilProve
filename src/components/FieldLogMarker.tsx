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
