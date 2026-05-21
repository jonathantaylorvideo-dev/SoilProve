import React, { useState } from 'react';
import { ingestFieldMedia } from '../services/dataOrchestrator';
import { fetchOpenRouter } from '../services/openRouterService';

export default function ReportModal({ report, onClose }: { report?: any; onClose: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleAiCommand = async () => {
    if (!report) return;
    setLoading(true);
    try {
      const jsonString = await fetchOpenRouter("Analyze field");
      const command = JSON.parse(jsonString);
      if (command.action === 'record') {
        await ingestFieldMedia(command.type, report.id, command);
        onClose();
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#0D3A3B] p-6 rounded-2xl w-full max-w-sm text-white">
        <h2 className="mb-4 font-bold">AI Command Center</h2>
        <button onClick={handleAiCommand} className="w-full py-4 bg-[#CCFF00] text-black font-bold rounded">
          {loading ? 'Processing...' : 'EXECUTE AI'}
        </button>
      </div>
    </div>
  );
}