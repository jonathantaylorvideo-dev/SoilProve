import { FC, useState } from 'react';
import { AuthProvider } from './auth/AuthProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TelemetryFallbackView } from './components/TelemetryFallbackView';
import { SyncStatusBanner } from './components/SyncStatusBanner';
import { MapContainer } from './components/MapContainer';

export const AppContent: FC = () => {
  const [isOnline] = useState<boolean>(true);
  const [pendingCount] = useState<number>(0);

  return (
    <div className="soilprove-app-shell">
      <SyncStatusBanner
        isOnline={isOnline}
        pendingSyncCount={pendingCount}
        lastSyncedAt={new Date().toLocaleTimeString()}
      />
      <main className="dashboard-content">
        <ErrorBoundary
          fallback={(error, reset) => (
            <TelemetryFallbackView error={error} onRetry={reset} />
          )}
        >
          <MapContainer
            center={{ lat: 38.7998, lng: -90.4125, elevation: 150 }}
            zoom={14}
            telemetryPoints={[]}
            onPointSelect={() => {}}
          />
        </ErrorBoundary>
      </main>
    </div>
  );
};

export const App: FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
