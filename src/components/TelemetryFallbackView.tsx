import { FC } from 'react';

interface TelemetryFallbackViewProps {
  readonly error: Error;
  readonly onRetry: () => void;
}

export const TelemetryFallbackView: FC<TelemetryFallbackViewProps> = ({ error, onRetry }) => {
  return (
    <div className="telemetry-fallback-container" role="alert">
      <div className="fallback-card">
        <h3>Telemetry Stream Interruption</h3>
        <p>SoilProve OS encountered an anomaly loading spatial telemetry or synchronizing local storage.</p>
        <pre className="error-diagnostic">{error.message}</pre>
        <button type="button" className="retry-action-btn" onClick={onRetry}>
          Retry Connection & Re-sync
        </button>
      </div>
    </div>
  );
};
