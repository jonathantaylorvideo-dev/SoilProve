import React, { useState } from 'react';
import { MapPin, AlertCircle, Cpu, Battery } from 'lucide-react';

// Using the mandated Vibeathon palette: #0D3A3B (dark) and #1F5A5B (teal) [cite: 844]
const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-[#0D3A3B] text-white font-sans">
      {/* HUD Header */}
      <header className="p-4 bg-[#1F5A5B] flex justify-between items-center border-b border-[#F05A28]">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-[#CCFF00]">Soil Prove HUD</h1>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-1"><Battery size={18} /> 88%</div>
          <div className="flex items-center gap-1"><MapPin size={18} /> GPS: Locked</div>
        </div>
      </header>

      {/* Main Content Card */}
      <main className="p-6">
        <div className="bg-[#1F5A5B] p-6 rounded-xl border border-[#CCFF00]/20 shadow-lg">
          <h2 className="text-xl font-bold mb-4 text-[#E6F2F2]">Field Performance Data</h2>
          <p className="text-lg">
            System ready. Awaiting telemetry from field units to trigger optimization vectors.
          </p>
          
          <button className="mt-6 bg-[#F05A28] px-6 py-3 rounded-lg font-bold text-white uppercase hover:bg-red-700 transition-colors">
            Include in Optimization Forecast
          </button>
        </div>
      </main>
    </div>
  );
};

export default App;