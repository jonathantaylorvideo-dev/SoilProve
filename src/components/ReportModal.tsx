import React, { useState, useEffect } from 'react';
import { FieldReport } from '../services/schemaValidator';
import { getAvailableDevices, getMediaStream } from '../services/mediaDeviceManager';
import { ingestFieldMedia } from '../services/dataOrchestrator';

export default function ReportModal({ report, onClose }: { report?: FieldReport; onClose: () => void }) {
  if (!report) return null;
  const [activeTab, setActiveTab] = useState<'details' | 'feed'>('feed');
  const [mode, setMode] = useState<'image' | 'video' | 'audio'>('image');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (activeTab === 'feed') getAvailableDevices().then(setDevices);
  }, [activeTab]);

  useEffect(() => {
    if (selectedDevice) getMediaStream(selectedDevice, mode === 'audio' ? 'audio' : 'video').then(setStream);
    return () => stream?.getTracks().forEach(t => t.stop());
  }, [selectedDevice, mode]);

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/60">
      <div className="bg-[#0D3A3B] w-full max-w-sm rounded-2xl p-6 border border-white/10">
        <div className="flex gap-4 mb-6 border-b border-white/10">
          <button onClick={() => setActiveTab('details')} className={`pb-2 ${activeTab === 'details' ? 'text-[#CCFF00]' : 'text-white/50'}`}>Details</button>
          <button onClick={() => setActiveTab('feed')} className={`pb-2 ${activeTab === 'feed' ? 'text-[#CCFF00]' : 'text-white/50'}`}>Feed</button>
        </div>

        {activeTab === 'feed' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['image', 'video', 'audio'] as const).map(m => (
                <button key={m} onClick={() => setMode(m)} className={`px-3 py-1 text-xs uppercase rounded ${mode === m ? 'bg-[#CCFF00] text-black' : 'bg-[#1F5A5B] text-white'}`}>{m}</button>
              ))}
            </div>
            <select onChange={(e) => setSelectedDevice(e.target.value)} className="w-full bg-[#1F5A5B] text-white p-2 rounded">
              <option value="">Select Hardware...</option>
              {devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
            </select>
            <div className="h-48 bg-black rounded flex items-center justify-center text-[#CCFF00]">
              {mode === 'audio' ? '🎙️ LISTENING...' : <video autoPlay playsInline muted className="h-full w-full object-cover" ref={el => { if (el && stream) el.srcObject = stream; }} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}