import React from 'react';
import SpatialDashboard from './components/SpatialDashboard';
import { MainCaptureButton } from './components/MainCaptureButton';
import { useReportStore } from './store/useReportStore';

function App() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      <SpatialDashboard />
      <MainCaptureButton 
        onCaptureSuccess={(fullReport) => {
          // Trigger the state and force modal open
          useReportStore.getState().setViewingReportId(fullReport.id);
          localStorage.setItem('pending_capture_mode', 'true');
        }} 
      />
    </div>
  );
}
export default App;