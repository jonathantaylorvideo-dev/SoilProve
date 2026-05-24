import React from 'react';
import SoilProveLayout from './components/SoilProveLayout';
import { NitrogenOptimizationEngine } from './components/NitrogenOptimizationEngine';
import { useReportStore } from './store/useReportStore';
import { useMapStore } from './store/useMapStore';
import FieldMap from './components/FieldMap';

// Assuming FieldMap is located at src/components/FieldMap.tsx

/**
 * Soil Prove - Main Application Entry Point
 * Unifies the orchestrator, state management, and orphaned UI components.
 */
const App: React.FC = () => {
  // Subscribe to the global report store to get live AI insights
  const latestReport = useReportStore((state) => state.fieldReports[state.fieldReports.length - 1]);
  const { markers } = useMapStore();

  return (
    <SoilProveLayout>
      {/* LAYER 0: The Full-Screen Map Foundation */}
      <div className="absolute inset-0 z-0">
        <FieldMap />
      </div>

      {/* LAYER 1: The Interactive HUD Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="w-full h-full pointer-events-none">
          <NitrogenOptimizationEngine 
            report={latestReport}
            totalMarkers={markers.length}
          />
        </div>
      </div>
    </SoilProveLayout>
  );
};

export default App;