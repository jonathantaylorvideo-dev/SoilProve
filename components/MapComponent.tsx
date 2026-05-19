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