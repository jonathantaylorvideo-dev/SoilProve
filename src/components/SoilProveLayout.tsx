import React, { useState } from 'react';
import { FieldReport } from '../services/schemaValidator';
import ReportModal from './ReportModal';
import MediaCapture from './MediaCapture';
import { useReportStore } from '../store/useReportStore';

interface SoilProveLayoutProps {
  children?: React.ReactNode;
}

const SoilProveLayout: React.FC<SoilProveLayoutProps> = ({ children }) => {
  const [viewingReport, setViewingReport] = useState<FieldReport | null>(null);
  const [showFieldLogList, setShowFieldLogList] = useState(false);
  const { fieldReports } = useReportStore();
  const [showMediaCapture, setShowMediaCapture] = useState(false);
  const [errorMessage] = useState<string | null>(null);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0D3A3B]">

      {/* --- LAYER: Children Content (Dashboard/Engine) --- */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="w-full h-full pointer-events-auto overflow-auto">
          {children}
        </div>
      </div>

      {/* Error Message Toast */}
      {errorMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl border-2 border-red-400">
          <p className="font-bold text-sm">{errorMessage}</p>
        </div>
      )}

      {/* TASK 2: Field Log List with Interactivity */}
      {showFieldLogList && fieldReports.length > 0 && (
        <div className="absolute top-24 left-6 z-50 bg-[#0D3A3B]/95 backdrop-blur-md rounded-xl shadow-2xl border border-white/10 p-4 w-80">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-white font-bold text-sm">📋 Field Reports</h3>
            <button
              onClick={() => setShowFieldLogList(false)}
              className="text-white hover:text-red-400 font-bold"
            >
              ✕
            </button>
          </div>
          <div className="overflow-y-auto max-h-[400px] space-y-2">
            {fieldReports.map((report, index) => (
              <button
                key={index}
                onClick={() => {
                  setViewingReport(report);
                  setShowFieldLogList(false);
                }}
                className="w-full text-left bg-[#1F5A5B]/60 hover:bg-[#1F5A5B] p-3 rounded-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#CCFF00] font-bold text-sm">Report #{index + 1}</p>
                    <p className="text-white/70 text-xs">{report.nitrogenlbs} lbs N | ${report.savings}</p>
                  </div>
                  <span className="text-[#CCFF00]">→</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Viewing Report Modal */}
      {viewingReport && (
        <>
          <div
            className="absolute inset-0 z-40 bg-black/40 backdrop-blur-sm transition-all"
            onClick={() => setViewingReport(null)}
          />
          <ReportModal report={viewingReport} onClose={() => setViewingReport(null)} />
        </>
      )}

      {/* --- LAYER 5: Media Capture Modal --- */}
      {showMediaCapture && (
        <MediaCapture
          onMediaCaptured={() => {
            // Note: Media capture is now orchestrated via App.tsx 
            // to ensure a single, integrated AI pipeline flow.
          }}
          onClose={() => setShowMediaCapture(false)}
        />
      )}

    </div>
  );
};

export default SoilProveLayout;
