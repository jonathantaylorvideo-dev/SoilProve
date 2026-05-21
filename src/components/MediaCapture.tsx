import React, { useState, useRef, useEffect } from 'react';
import { MediaItem } from '../services/schemaValidator';
import { APP_CONFIG } from '../config/appConfig';

interface MediaCaptureProps {
  onMediaCaptured: (media: MediaItem[]) => void;
  onClose: () => void;
}

type CaptureMode = 'still' | 'video' | 'audio';

/**
 * MediaCapture Component - Dual-Mode Architecture
 * 
 * Supports two modes controlled by APP_CONFIG.IS_DEMO_MODE:
 * - Demo Mode (true): Shows "Add Manual Report" button, no hardware access
 * - Production Mode (false): Full camera/microphone functionality
 */
const MediaCapture: React.FC<MediaCaptureProps> = ({ onMediaCaptured, onClose }) => {
  const [mode, setMode] = useState<CaptureMode>('still');
  const [isRecording, setIsRecording] = useState(false);
  const [capturedMedia, setCapturedMedia] = useState<MediaItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Hardware initialization - ONLY when NOT in demo mode
  useEffect(() => {
    if (!APP_CONFIG.IS_DEMO_MODE) {
      initializeStream();
    }
    return () => {
      if (!APP_CONFIG.IS_DEMO_MODE) {
        stopStream();
      }
    };
  }, [mode]);

  const initializeStream = async () => {
    try {
      setError(null);
      stopStream();

      const constraints: MediaStreamConstraints = mode === 'audio'
        ? { audio: true }
        : { video: { facingMode: 'environment' }, audio: mode === 'video' };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current && mode !== 'audio') {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError(`Failed to access ${mode === 'audio' ? 'microphone' : 'camera'}: ${err}`);
      console.error('Media access error:', err);
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const captureStill = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      setIsUploading(true);
      setUploadProgress(0);

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);

      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);

      await new Promise(resolve => setTimeout(resolve, 1000));

      const mediaItem: MediaItem = {
        type: 'image',
        url: url,
      };

      const newMedia = [...capturedMedia, mediaItem];
      setCapturedMedia(newMedia);
      setIsUploading(false);
      setUploadProgress(0);
    }, 'image/jpeg', 0.9);
  };

  const startVideoRecording = async () => {
    if (!streamRef.current) return;

    try {
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: 'video/webm;codecs=vp9'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        
        setIsUploading(true);
        setUploadProgress(0);

        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 100;
            }
            return prev + 10;
          });
        }, 100);

        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);

        await new Promise(resolve => setTimeout(resolve, 1000));

        const mediaItem: MediaItem = {
          type: 'video',
          url: url,
          playbackUrl: url
        };

        const newMedia = [...capturedMedia, mediaItem];
        setCapturedMedia(newMedia);
        setIsUploading(false);
        setUploadProgress(0);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError(`Failed to start recording: ${err}`);
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const startAudioRecording = async () => {
    if (!streamRef.current) return;

    try {
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(streamRef.current);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        
        setIsUploading(true);
        setUploadProgress(0);

        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 100;
            }
            return prev + 10;
          });
        }, 100);

        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);

        await new Promise(resolve => setTimeout(resolve, 1000));

        const mediaItem: MediaItem = {
          type: 'audio',
          url: url,
          playbackUrl: url
        };

        const newMedia = [...capturedMedia, mediaItem];
        setCapturedMedia(newMedia);
        setIsUploading(false);
        setUploadProgress(0);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError(`Failed to start audio recording: ${err}`);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleCapture = () => {
    if (mode === 'still') {
      captureStill();
    } else if (mode === 'video') {
      if (isRecording) {
        stopVideoRecording();
      } else {
        startVideoRecording();
      }
    } else if (mode === 'audio') {
      if (isRecording) {
        stopAudioRecording();
      } else {
        startAudioRecording();
      }
    }
  };

  const handleDone = () => {
    onMediaCaptured(capturedMedia);
    stopStream();
    onClose();
  };

  // DEMO MODE: Manual Report UI
  const handleAddManualReport = () => {
    if (typeof window !== 'undefined' && (window as any).demoTools) {
      (window as any).demoTools.addManualReport();
      onClose();
    }
  };

  if (APP_CONFIG.IS_DEMO_MODE) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <div className="bg-gray-900 border-2 border-[#CCFF00] rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white font-bold text-xl">📝 Add Report</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-2xl font-bold"
            >
              ✕
            </button>
          </div>

          <div className="text-center py-8">
            <div className="text-6xl mb-4">🚜</div>
            <p className="text-white mb-6">Demo Mode: Hardware Decoupled</p>
            <button
              onClick={handleAddManualReport}
              className="w-full py-4 bg-[#CCFF00] hover:bg-[#B8E600] text-black rounded-lg font-bold text-lg transition-all"
            >
              ➕ Add Manual Report
            </button>
            <p className="text-gray-400 text-sm mt-4">
              Adds a report at the current map center
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // PRODUCTION MODE: Full Hardware Capture UI
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border-2 border-[#CCFF00] rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-bold text-xl">📸 Field Capture</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('still')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'still'
                ? 'bg-[#CCFF00] text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            📷 Still
          </button>
          <button
            onClick={() => setMode('video')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'video'
                ? 'bg-[#CCFF00] text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            🎥 Video
          </button>
          <button
            onClick={() => setMode('audio')}
            className={`flex-1 py-2 px-4 rounded font-bold transition-all ${
              mode === 'audio'
                ? 'bg-[#CCFF00] text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            🎤 Audio
          </button>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-500 text-white p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="bg-black rounded-lg mb-4 relative overflow-hidden" style={{ minHeight: '300px' }}>
          {mode !== 'audio' ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className={`text-6xl mb-4 ${isRecording ? 'animate-pulse' : ''}`}>
                  🎤
                </div>
                <p className="text-white text-lg">
                  {isRecording ? 'Recording...' : 'Ready to record audio'}
                </p>
              </div>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {isUploading && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-[#CCFF00] h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleCapture}
          disabled={isUploading}
          className={`w-full py-4 rounded-lg font-bold text-lg mb-4 transition-all ${
            isRecording
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-[#CCFF00] hover:bg-[#B8E600] text-black'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {mode === 'still' && '📸 Capture Photo'}
          {mode === 'video' && (isRecording ? '⏹️ Stop Recording' : '⏺️ Start Recording')}
          {mode === 'audio' && (isRecording ? '⏹️ Stop Recording' : '⏺️ Start Recording')}
        </button>

        {capturedMedia.length > 0 && (
          <div className="mb-4">
            <h3 className="text-white font-bold mb-2">Captured Media ({capturedMedia.length})</h3>
            <div className="space-y-2">
              {capturedMedia.map((item, index) => (
                <div key={index} className="bg-gray-800 p-3 rounded flex items-center gap-3">
                  <span className="text-2xl">
                    {item.type === 'image' && '📷'}
                    {item.type === 'video' && '🎥'}
                    {item.type === 'audio' && '🎤'}
                  </span>
                  <div className="flex-1">
                    <p className="text-white font-bold capitalize">{item.type}</p>
                    <p className="text-gray-400 text-xs">Ready for upload</p>
                  </div>
                  <span className="text-green-400">✓</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleDone}
            disabled={capturedMedia.length === 0}
            className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Done ({capturedMedia.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaCapture;
