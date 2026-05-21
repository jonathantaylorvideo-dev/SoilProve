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
          // 1. Force the capture UI state
          useReportStore.getState().setCaptureMode(true);
          // 2. Set viewing ID to open the modal
          useReportStore.getState().setViewingReportId(fullReport.id);
        }} 
      />
    </div>
  );
}
export default App;