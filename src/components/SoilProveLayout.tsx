import React, { useState } from 'react';
import { getAIResponse, AIResponse } from '../services/llmAdapter';
import { FieldReport, validateFieldReport, MediaItem } from '../services/schemaValidator';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import FloatingCommandDock from './FloatingCommandDock';
import ReportModal from './ReportModal';
import MediaCapture from './MediaCapture';
import FieldLogMarker from './FieldLogMarker';
import { useReportStore } from '../store/useReportStore';
import { runChaosTest, logTestResult, AVAILABLE_TESTS, ChaosTestType, getTestMetadata } from '../services/chaosTest';

const SoilProveLayout: React.FC = () => {
  const [reportData, setReportData] = useState<FieldReport | null>(null);
  const [viewingReport, setViewingReport] = useState<FieldReport | null>(null);
  const [showFieldLogList, setShowFieldLogList] = useState(false);
  const { fieldReports, addReport } = useReportStore();
  const [showChaosMenu, setShowChaosMenu] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [showMediaCapture, setShowMediaCapture] = useState(false);
  const [capturedMedia, setCapturedMedia] = useState<MediaItem[]>([]);
  const [showFieldLog, setShowFieldLog] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isDevelopment = import.meta.env.DEV;

  const handleTranscription = async (text: string, confidence: number) => {
    const response: AIResponse = await getAIResponse(text, confidence);
    
    if (response.success && response.data) {
      setReportData(response.data);
      addReport(response.data);
      setErrorMessage(null);
    } else {
      setErrorMessage(response.message || 'An error occurred');
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleChaosTest = async (testType: ChaosTestType) => {
    setTestResult(null);
    
    const testId = `T${String(AVAILABLE_TESTS.indexOf(testType) + 1).padStart(3, '0')}`;
    const metadata = getTestMetadata(testType);
    
    try {
      // Run the chaos test
      const rawResponse = await runChaosTest(testType);
      
      // Try to validate it (this should fail for most chaos tests)
      const validatedData = validateFieldReport(rawResponse);
      
      // If we get here, validation passed (unexpected for most tests)
      setTestResult(`✅ Test ${testType}: Validation passed (unexpected)`);
      
      await logTestResult({
        testId,
        testType,
        timestamp: new Date().toISOString(),
        passed: false, // This is actually a failure if validation passes on bad data
        errorMessage: 'Validation should have failed but passed',
        severity: 'HIGH'
      });
      
    } catch (error: any) {
      // Expected behavior - validation should catch the error
      const errorMessage = error.message || String(error);
      setTestResult(`✅ Test ${testType}: Correctly caught error - ${errorMessage}`);
      
      await logTestResult({
        testId,
        testType,
        timestamp: new Date().toISOString(),
        passed: true, // Test passed because error was caught
        errorMessage: errorMessage,
        severity: metadata.severity as any
      });
      
      console.log(`✅ Chaos test ${testType} passed: Error was properly caught`);
    }
    
    setShowChaosMenu(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0D3A3B]">

      {/* --- LAYER 0: Map --- */}
      <div className="absolute inset-0 z-0">
        <MapContainer center={[38.7525, -90.3734]} zoom={13} zoomControl={false} className="w-full h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {/* Field Log Markers */}
          {showFieldLog && fieldReports.map((report, index) => (
            <FieldLogMarker key={index} report={report} index={index} />
          ))}
        </MapContainer>
      </div>

      {/* --- LAYER 1: Header --- */}
      <div className="absolute top-6 left-6 z-50 flex items-center gap-4">
        <h1 className="text-white font-bold font-mono text-2xl flex items-center gap-2">
          <span className="text-[#CCFF00]">🚜</span> SoilProve
        </h1>
        
        {/* Field Capture Button */}
        <button
          onClick={() => setShowMediaCapture(true)}
          className="bg-[#CCFF00] hover:bg-[#B8E600] text-black px-4 py-2 rounded-lg font-bold text-sm shadow-lg transition-all flex items-center gap-2"
          title="Capture field media (photo, video, audio)"
        >
          📸 Field Capture
          {capturedMedia.length > 0 && (
            <span className="bg-black text-[#CCFF00] px-2 py-0.5 rounded-full text-xs">
              {capturedMedia.length}
            </span>
          )}
        </button>

        {/* Field Log Toggle - Opens list */}
        <button
          onClick={() => setShowFieldLogList(!showFieldLogList)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg transition-all flex items-center gap-2"
          title="View field report list"
        >
          📋 Reports
          {fieldReports.length > 0 && (
            <span className="bg-white text-blue-600 px-2 py-0.5 rounded-full text-xs">
              {fieldReports.length}
            </span>
          )}
        </button>

        {/* Map Markers Toggle */}
        <button
          onClick={() => setShowFieldLog(!showFieldLog)}
          className={`px-4 py-2 rounded-lg font-bold text-sm shadow-lg transition-all flex items-center gap-2 ${
            showFieldLog
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-white'
          }`}
          title="Toggle field report markers on map"
        >
          📍 Markers
        </button>
      </div>

      {/* --- LAYER 2: Report Modal — only renders when AI result is ready --- */}
      {reportData !== null && (
        <>
          <div
            className="absolute inset-0 z-40 bg-black/40 backdrop-blur-sm transition-all"
            onClick={() => setReportData(null)}
          />
          <ReportModal report={reportData} onClose={() => setReportData(null)} />
        </>
      )}

      {/* --- LAYER 3: Command Dock --- */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
        <FloatingCommandDock 
          onTranscription={handleTranscription}
          onError={(msg) => setErrorMessage(msg)}
        />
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

      {/* --- LAYER 4: Chaos Testing (Development Only) --- */}
      {isDevelopment && (
        <div className="absolute top-6 right-6 z-50">
          <button
            onClick={() => setShowChaosMenu(!showChaosMenu)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-mono text-sm font-bold shadow-lg transition-all"
            title="Run Chaos Tests (Dev Only)"
          >
            🔥 Chaos Test
          </button>

          {/* Chaos Test Menu */}
          {showChaosMenu && (
            <div className="absolute top-12 right-0 bg-gray-900 border-2 border-red-500 rounded-lg p-4 shadow-2xl min-w-[300px]">
              <h3 className="text-white font-bold mb-3 text-sm">Select Chaos Test:</h3>
              <div className="space-y-2">
                {AVAILABLE_TESTS.map((testType) => {
                  const metadata = getTestMetadata(testType);
                  return (
                    <button
                      key={testType}
                      onClick={() => handleChaosTest(testType)}
                      className="w-full text-left bg-gray-800 hover:bg-gray-700 text-white px-3 py-2 rounded text-xs transition-all"
                    >
                      <div className="font-bold">{testType}</div>
                      <div className="text-gray-400 text-[10px]">{metadata.description}</div>
                      <div className="text-yellow-400 text-[10px]">Severity: {metadata.severity}</div>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setShowChaosMenu(false)}
                className="w-full mt-3 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}

      {/* Test Result Notification */}
      {testResult && (
        <div className="absolute top-20 right-6 z-50 bg-green-900 border-2 border-green-500 text-white px-4 py-3 rounded-lg shadow-lg max-w-md">
          <div className="flex justify-between items-start">
            <p className="text-sm font-mono">{testResult}</p>
            <button
              onClick={() => setTestResult(null)}
              className="ml-4 text-green-300 hover:text-white font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* --- LAYER 5: Media Capture Modal --- */}
      {showMediaCapture && (
        <MediaCapture
          onMediaCaptured={(media) => {
            setCapturedMedia(media);
          }}
          onClose={() => setShowMediaCapture(false)}
        />
      )}

    </div>
  );
};

export default SoilProveLayout;
