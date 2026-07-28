import { useState } from 'react';
import { executeFieldOrchestration } from '../services/dataOrchestrator';
import { FieldReport } from '../services/schemaValidator';

export default function ReportModal({ report, onClose }: { report: FieldReport; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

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

  const handleAiCommand = async () => {
    setLoading(true);
    try {
      const result = await executeFieldOrchestration(
        `Run deep technical diagnostic on report ID ${report.id} at location ${report.geoPayload.gps.lat}, ${report.geoPayload.gps.lng}. Focus on peer data and historical trends.`,
        1.0,
        undefined,
        undefined,
        report.geoPayload.gps.lat,
        report.geoPayload.gps.lng
      );
      if (result.success) {
        // Optionally, you could update the current report or show a new one
        // For now, we'll just close the modal.
        // onClose();
        alert("Deep diagnostic initiated! Check your main dashboard for updated insights.");
      }
    } finally { setLoading(false); }
  };

  const handleSpeakRationale = async () => {
    if (!report?.rationale) return;
    setLoading(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      if (!backendUrl) throw new Error("Backend URL not configured for TTS.");

      const response = await fetch(`${backendUrl}/api/v1/speech/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: report.rationale, cheerfulness: true })
      });

      if (!response.ok) throw new Error(`TTS API error: ${response.status}`);

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.play();
      setPlayingAudio(audioUrl);
      audio.onended = () => setPlayingAudio(null);

    } catch (error: any) {
      console.error("Error speaking rationale:", error);
      alert(`Failed to speak rationale: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-vibe-dark/80 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-vibe-dark p-6 rounded-xl w-full max-w-md text-white shadow-2xl border border-white/10 animate-slide-up-and-fade">
        {/* Header */}
        <div className="border-b border-gray-700 pb-3 mb-3 flex justify-between items-center">
          <h2 className="text-vibe-lime font-oswald uppercase text-xl flex items-center gap-2">
            🚜 Field Report #{report.id.split('-')[1] || 'N/A'}
          </h2>
          <button onClick={onClose} className="text-vibe-gray/60 hover:text-white text-2xl font-bold">✕</button>
        </div>

        {/* Metadata */}
        <div className="text-vibe-teal font-bold text-xs font-inter mb-4 space-y-1">
          <p>📍 Grid Zone: {report.geoPayload.gridZone}</p>
          <p>⏰ Timestamp: {formatTimestamp(report.geoPayload.timestamp)}</p>
          <p>GPS: {report.geoPayload.gps.lat.toFixed(6)}, {report.geoPayload.gps.lng.toFixed(6)}</p>
        </div>

        {/* Analysis Data */}
        <div className="space-y-3 mb-4">
          <div className="bg-vibe-teal p-3 rounded-lg">
            <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">AI Rationale</p>
            <p className="text-white text-sm font-inter">{report.rationale}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Nitrogen (lbs/acre)</p>
              <p className="text-vibe-lime font-bold text-lg font-montserrat">{report.nitrogenlbs} lbs</p>
            </div>
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Cost Savings</p>
              <p className="text-green-400 font-bold text-lg font-montserrat">${report.savings}</p>
            </div>
          </div>

          <div className="bg-vibe-teal p-3 rounded-lg">
            <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Confidence Level</p>
            <p className="text-white font-bold font-inter">{report.confidence}</p>
          </div>

          {report.peerData && (
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Peer Data</p>
              <p className="text-white text-sm font-inter">{report.peerData}</p>
            </div>
          )}
          {report.historicalData && (
            <div className="bg-vibe-teal p-3 rounded-lg">
              <p className="text-vibe-gray/60 text-xs uppercase font-oswald mb-1">Historical Data</p>
              <p className="text-white text-sm font-inter">{report.historicalData}</p>
            </div>
          )}
        </div>

        {/* Media Section */}
        {report.geoPayload.media && report.geoPayload.media.length > 0 && (
          <div className="border-t border-gray-700 pt-3 mt-4 font-inter">
            <h4 className="text-white font-oswald uppercase text-sm mb-2">📎 Attached Media ({report.geoPayload.media.length})</h4>
            {report.geoPayload.media.map((item, idx) => (
              <div key={idx} className="bg-vibe-teal p-2 rounded-lg mb-2">
                {item.type === 'image' && <img src={item.url} alt={`Media ${idx}`} className="w-full h-auto rounded" />}
                {item.type === 'video' && <video src={item.url} controls className="w-full h-auto rounded" />}
                {item.type === 'audio' && <audio src={item.url} controls className="w-full h-auto rounded" />}
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <button onClick={handleSpeakRationale} disabled={loading} className="flex-1 py-3 bg-vibe-teal hover:bg-vibe-teal/80 text-white font-bold font-oswald uppercase rounded-lg transition-all disabled:opacity-50">
            {loading && playingAudio ? 'Speaking...' : '🗣️ Speak Rationale'} {/* Use vibe-teal for secondary action */}
          </button>
          <button onClick={handleAiCommand} disabled={loading} className="flex-1 py-3 bg-vibe-orange text-white font-bold font-oswald uppercase rounded-lg transition-all disabled:opacity-50">
            {loading && !playingAudio ? 'Processing...' : '🔬 Deep Diagnostic'} {/* Use vibe-orange for primary action */}
          </button>
        </div>
      </div>
    </div>
  );
}