import React, { useState } from 'react';
import { GLASS_STYLE } from '../components/VibeTheme';

interface FloatingCommandDockProps {
  onTranscription: (text: string, confidence: number) => void;
  onCameraTrigger: () => void;
  onError?: (message: string) => void;
  isProcessingMedia?: boolean;
}

const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({ 
  onTranscription, 
  onCameraTrigger, 
  onError,
  isProcessingMedia 
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showErrorToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showErrorToast("Speech recognition is not supported in this browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      
      // TASK 1: Circuit Breaker - Check confidence before processing
      if (confidence < 0.75) {
        showErrorToast('⚠️ Please repeat clearly - speech not clear enough');
        if (onError) onError('Low confidence speech');
        setIsRecording(false);
        return;
      }
      
      onTranscription(transcript, confidence);
      setIsRecording(false);
    };

    recognition.onerror = (event: any) => {
      showErrorToast(`Microphone error: ${event.error}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] bg-vibe-red text-white px-6 py-3 rounded-lg shadow-2xl border-2 border-vibe-red/50 animate-slide-up">
          <p className="font-bold font-inter text-sm">{toastMessage}</p>
        </div>
      )}

      <div className={`${GLASS_STYLE} rounded-xl shadow-2xl border border-white/10 p-3 flex flex-col items-center justify-center min-w-[360px] w-full max-w-md`}>
        
        {/* UNIFIED ACTION MATRIX */}
        <div className="flex w-full gap-2 items-stretch">
          {/* CAMERA ACTION */}
          <button
            onClick={onCameraTrigger}
            disabled={isProcessingMedia || isRecording}
            className={`flex-1 rounded-lg font-oswald uppercase text-xs flex flex-col items-center justify-center gap-1 transition-all active:scale-95 border border-white/10 ${
              isProcessingMedia ? 'bg-vibe-red animate-pulse text-white' : 'bg-white/5 hover:bg-white/10 text-white'
            }`}
          >
            <span className="text-xl">📷</span>
            <span>Capture</span>
          </button>

          {/* VOICE ACTION - The requested "Look and Layout" */}
          <button
            type="button"
            className={`flex-[3] rounded-lg min-h-[56px] font-oswald uppercase text-sm md:text-base flex items-center justify-center gap-3 shadow-lg transition-all duration-150 cursor-pointer ${
              isRecording 
                ? 'bg-vibe-red text-white animate-pulse' 
                : 'bg-vibe-orange hover:bg-vibe-orange/90 text-white'
            }`}
            onClick={handleSpeech}
            disabled={isRecording || isProcessingMedia}
          >
            <span className="text-xl">{isRecording ? '🔴' : '🎙️'}</span>
            <div className="flex flex-col items-start leading-none">
              <span className="font-bold">{isRecording ? 'Listening...' : 'Record Field Telemetry'}</span>
              {!isRecording && <span className="text-[10px] opacity-60 font-inter normal-case tracking-normal">AI Grounding Active</span>}
            </div>
          </button>
        </div>

        {/* System Status Subtext */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-bounce' : 'bg-[#CCFF00] animate-pulse'}`}></div>
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">
            {isRecording ? 'Capturing Audio...' : 'A.I. Voice-to-GIS Engine Active'}
          </span> {/* Status text */}
        </div>

      </div>
    </>
  );
};

export default FloatingCommandDock;
