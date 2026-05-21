import React, { useState } from 'react';

interface FloatingCommandDockProps {
  onTranscription: (text: string, confidence: number) => void;
  onError?: (message: string) => void;
}

const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({ onTranscription, onError }) => {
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
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl border-2 border-red-400 animate-slide-up">
          <p className="font-bold text-sm">{toastMessage}</p>
        </div>
      )}

      <div className="bg-[#1F5A5B]/85 backdrop-blur-md rounded-2xl shadow-2xl border border-white/10 px-6 py-4 flex flex-col items-center justify-center min-w-[320px] w-full max-w-sm">

        {/* Primary Action Button */}
      <button
        type="button"
        className={`w-full rounded-xl min-h-[48px] font-bold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-150 cursor-pointer ${
          isRecording 
            ? 'bg-red-600 text-white animate-pulse' // Active recording state
            : 'bg-[#F05A28] hover:bg-[#D94F22] active:bg-[#C1392B] text-white' // Default state
        }`}
        onClick={handleSpeech}
        disabled={isRecording}
      >
        <span className="text-xl">{isRecording ? '🔴' : '🎙️'}</span>
        {isRecording ? 'Listening...' : 'Record Field Telemetry'}
      </button>

        {/* System Status Subtext */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-bounce' : 'bg-[#CCFF00] animate-pulse'}`}></div>
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">
            {isRecording ? 'Capturing Audio...' : 'A.I. Voice-to-GIS Engine Active'}
          </span>
        </div>

      </div>
    </>
  );
};

export default FloatingCommandDock;
