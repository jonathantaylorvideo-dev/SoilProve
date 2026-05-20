      import React, { useState, useEffect } from 'react';
      import { getAIResponse } from '../services/llmAdapter';
      import { MapContainer, TileLayer } from 'react-leaflet';
      import 'leaflet/dist/leaflet.css';
      import FloatingCommandDock from './FloatingCommandDock';
      import FertilizationReportCard from './FertilizationReportCard';

      const SoilProveLayout: React.FC = () => {
        const [showReport, setShowReport] = useState(false);
        const [prompt, setPrompt] = useState('');

        useEffect(() => {
          if (!prompt) return;
          getAIResponse(prompt);
        }, [prompt]);

        return (
          <div className="relative w-screen h-screen overflow-hidden bg-[#0D3A3B]">

            {/* --- LAYER 0: Map --- */}
            <div className="absolute inset-0 z-0">
              <MapContainer center={[38.7525, -90.3734]} zoom={13} zoomControl={false} className="w-full h-full">
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              </MapContainer>
            </div>

            {/* --- LAYER 1: Header --- */}
            <div className="absolute top-6 left-6 z-50">
              <h1 className="text-white font-bold font-mono text-2xl flex items-center gap-2">
                <span className="text-[#CCFF00]">🚜</span> SoilProve
              </h1>
            </div>

            {/* --- LAYER 2: Dynamic Overlay (Report Sheet) --- */}
            {showReport && (
              <>
                <div 
                  className="absolute inset-0 z-40 bg-black/40 backdrop-blur-sm transition-all" 
                  onClick={() => setShowReport(false)}
                ></div>
                <FertilizationReportCard onClose={() => setShowReport(false)} />
              </>
            )}

            {/* --- LAYER 3: Command Dock --- */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm">
              <FloatingCommandDock onTranscription={(text) => setPrompt(text)} />
            </div>

          </div>
        );
      };

      export default SoilProveLayout;