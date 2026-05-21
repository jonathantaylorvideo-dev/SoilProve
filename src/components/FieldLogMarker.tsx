import React, { useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { FieldReport } from '../services/schemaValidator';

interface FieldLogMarkerProps {
  report: FieldReport;
  index: number;
}

// Create custom marker icon
const createCustomIcon = (index: number) => {
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
        <path fill="#CCFF00" stroke="#000" stroke-width="2" d="M16 0C7.2 0 0 7.2 0 16c0 8.8 16 26 16 26s16-17.2 16-26C32 7.2 24.8 0 16 0z"/>
        <circle cx="16" cy="16" r="8" fill="#000"/>
        <text x="16" y="20" font-size="10" font-weight="bold" fill="#CCFF00" text-anchor="middle">${index + 1}</text>
      </svg>
    `)}`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42]
  });
};

const FieldLogMarker: React.FC<FieldLogMarkerProps> = ({ report, index }) => {
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  // TASK 1: Defensive UI Rendering - Null-check guard (silent for demo)
  if (!report?.geoPayload?.gps?.lat || !report?.geoPayload?.gps?.lng) {
    return null; // Prevent rendering if GPS data is missing
  }

  const handleAudioPlay = (url: string) => {
    if (playingAudio === url) {
      setPlayingAudio(null);
    } else {
      setPlayingAudio(url);
    }
  };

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

  const position: [number, number] = [
    report.geoPayload.gps.lat,
    report.geoPayload.gps.lng
  ];

  return (
    <Marker position={position} icon={createCustomIcon(index)}>
      <Popup maxWidth={400} className="field-log-popup">
        <div className="bg-gray-900 text-white p-4 rounded-lg min-w-[350px]">
          {/* Header */}
          <div className="border-b border-gray-700 pb-3 mb-3">
            <h3 className="text-[#CCFF00] font-bold text-lg flex items-center gap-2">
              🚜 Field Report #{index + 1}
            </h3>
            <p className="text-gray-400 text-xs mt-1">
              📍 {report.geoPayload.gridZone} | ⏰ {formatTimestamp(report.geoPayload.timestamp)}
            </p>
            <p className="text-gray-400 text-xs">
              GPS: {report.geoPayload.gps.lat.toFixed(6)}, {report.geoPayload.gps.lng.toFixed(6)}
            </p>
          </div>

          {/* Analysis Data */}
          <div className="space-y-2 mb-3">
            <div className="bg-gray-800 p-2 rounded">
              <p className="text-gray-400 text-xs">Nitrogen (lbs/acre)</p>
              <p className="text-white font-bold text-lg">{report.nitrogenlbs} lbs</p>
            </div>

            <div className="bg-gray-800 p-2 rounded">
              <p className="text-gray-400 text-xs">Confidence Level</p>
              <p className="text-[#CCFF00] font-bold">{report.confidence}</p>
            </div>

            <div className="bg-gray-800 p-2 rounded">
              <p className="text-gray-400 text-xs">Cost Savings</p>
              <p className="text-green-400 font-bold text-lg">${report.savings}</p>
            </div>

            <div className="bg-gray-800 p-2 rounded">
              <p className="text-gray-400 text-xs">Peer Data</p>
              <p className="text-white text-sm">{report.peerData}</p>
            </div>

            <div className="bg-gray-800 p-2 rounded">
              <p className="text-gray-400 text-xs">Historical Data</p>
              <p className="text-white text-sm">{report.historicalData}</p>
            </div>
          </div>

          {/* Media Section */}
          {report.geoPayload.media.length > 0 && (
            <div className="border-t border-gray-700 pt-3">
              <h4 className="text-white font-bold text-sm mb-2">📎 Attached Media ({report.geoPayload.media.length})</h4>
              <div className="space-y-2">
                {report.geoPayload.media.map((item, idx) => (
                  <div key={idx} className="bg-gray-800 p-2 rounded">
                    {/* Image Thumbnail */}
                    {item.type === 'image' && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">📷 Photo {idx + 1}</p>
                        <img
                          src={item.url}
                          alt={`Field photo ${idx + 1}`}
                          className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => window.open(item.url, '_blank')}
                        />
                      </div>
                    )}

                    {/* Video Player */}
                    {item.type === 'video' && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">🎥 Video {idx + 1}</p>
                        <video
                          src={item.playbackUrl || item.url}
                          controls
                          className="w-full h-32 rounded bg-black"
                        />
                      </div>
                    )}

                    {/* Audio Player */}
                    {item.type === 'audio' && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">🎤 Audio Note {idx + 1}</p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAudioPlay(item.url)}
                            className="bg-[#CCFF00] hover:bg-[#B8E600] text-black px-4 py-2 rounded font-bold text-sm transition-all flex items-center gap-2"
                          >
                            {playingAudio === item.url ? '⏸️ Pause' : '▶️ Play'}
                          </button>
                          {playingAudio === item.url && (
                            <audio
                              src={item.playbackUrl || item.url}
                              autoPlay
                              onEnded={() => setPlayingAudio(null)}
                              className="hidden"
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-gray-700 pt-3 mt-3">
            <p className="text-gray-500 text-xs text-center">
              Click marker to view details | Drag map to explore
            </p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default FieldLogMarker;
