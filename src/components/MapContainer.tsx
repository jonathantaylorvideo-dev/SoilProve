import React, { FC } from 'react';
import { SpatialCoordinate } from '../types/spatial';
import { TelemetryMatrixPoint } from '../types/telemetry';

interface MapContainerProps {
  readonly center: SpatialCoordinate;
  readonly zoom: number;
  readonly telemetryPoints: readonly TelemetryMatrixPoint[];
  readonly onPointSelect: (point: TelemetryMatrixPoint) => void;
}

export const MapContainer: FC<MapContainerProps> = ({
  center,
  zoom,
  telemetryPoints,
  onPointSelect,
}) => {
  return (
    <div className="soilprove-map-container" data-testid="map-container" data-zoom={zoom}>
      <div className="map-viewport" style={{ '--map-center-lat': center.lat, '--map-center-lng': center.lng } as React.CSSProperties}>
        {telemetryPoints.map((point) => (
          <button
            key={point.id}
            type="button"
            className="telemetry-marker"
            onClick={() => onPointSelect(point)}
            aria-label={`Select point ${point.id}`}
          >
            {point.moistureLevel}%
          </button>
        ))}
      </div>
    </div>
  );
};