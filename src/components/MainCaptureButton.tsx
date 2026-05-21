/**
 * Main Capture Button (Floating Action Button)
 * Full version with hardware simulation and orchestration trigger
 */
import React, { useState } from 'react';
import { useReportStore } from '../store/useReportStore';
import { ingestFieldMedia } from '../services/dataOrchestrator';

/**
 * Helper to simulate hardware media capture
 * Generates a canvas blob to mock camera hardware
 */
async function captureHardwareMedia(): Promise<Blob> {
  console.log('📷 Simulating hardware capture...');
  await new Promise(resolve => setTimeout(resolve, 500));

  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    ctx.fillStyle = '#1F5A5B';
    ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = '#CCFF00';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Field Capture', 200, 140);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob()), 'image/jpeg', 0.9);
  });
}

interface MainCaptureButtonProps {
  onCaptureSuccess?: (fullReport: any) => void;
}

export const MainCaptureButton: React.FC<MainCaptureButtonProps> = ({ onCaptureSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCapture = async () => {
    try {
      setIsProcessing(true);
      
      // 1. Generate unique ID for this hardware capture
      const uniqueId = `report_${Date.now()}`;
      
      // 2. Capture hardware media (generates blob)
      const blob = await captureHardwareMedia();
      
      // 3. Create AI metadata object
      const aiMetadata = {
        action: 'record',
        type: 'image',
        financials: {
          nitrogenlbs: 150,
          savings: 85
        }
      };
      
      // 4. Ingest via orchestrator (signature: type, reportId, aiMetadata)
      const result = await ingestFieldMedia('image', uniqueId, aiMetadata);

      // 5. Trigger success callback with the full report object
      if (result.success && onCaptureSuccess) {
        onCaptureSuccess(result.report);
      }
    } catch (error: any) {
      console.error('❌ Capture error:', error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed bottom-8 left-0 right-0 flex justify-center pointer-events-none z-[1000]">
      <button
        onClick={handleCapture}
        disabled={isProcessing}
        className={`
          pointer-events-auto 
          w-20 h-20 
          rounded-full 
          flex items-center justify-center
          text-white text-3xl font-bold
          shadow-2xl
          transition-all duration-300
          hover:scale-110
          active:scale-95
          ${isProcessing 
            ? 'bg-yellow-500 animate-pulse' 
            : 'bg-orange-500 hover:bg-orange-400'}
        `}
      >
        {isProcessing ? '...' : '📷'}
      </button>
    </div>
  );
};