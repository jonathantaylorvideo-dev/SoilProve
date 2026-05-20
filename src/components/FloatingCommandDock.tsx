import React, { useState } from 'react';

// We add a prop so this dock can send the text back to your main UI
interface FloatingCommandDockProps {
  onTranscription: (text: string) => void;
}

const FloatingCommandDock: React.FC<FloatingCommandDockProps> = ({ onTranscription }) => {
  const [isRecording, setIsRecording] = useState(false);

  const handleSpeech = () => {
    // 1. Grab the correct API (using 'any' to bypass strict TypeScript window errors)
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    // UI Feedback: Turn button red when it actually starts listening
    recognition.onstart = () => {
      setIsRecording(true);
    };

    // 2. Capture the speech and send it up
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log("Recognized:", transcript);
      onTranscription(transcript); 
      setIsRecording(false);
    };

    // Reset UI if there's an error or it finishes
    recognition.onerror = (event: any) => {
      console.error("Microphone error:", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    // 3. Start listening
    recognition.start();
  };

  return (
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
  );
};

export default FloatingCommandDock;