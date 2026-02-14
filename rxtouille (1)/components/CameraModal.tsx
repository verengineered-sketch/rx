import React, { useRef, useEffect, useState } from 'react';
import { X, Camera, RefreshCw } from 'lucide-react';
import { preprocessImage } from '../services/ocrService';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageData: string) => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    // Cleanup on unmount
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const startCamera = async () => {
    setError("");
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setError("Could not access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (videoRef.current) {
        // Use the preprocessing logic to get a clean data URL
        const dataUrl = preprocessImage(videoRef.current);
        onCapture(dataUrl);
        onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-black border-2 border-white overflow-hidden">
        {error ? (
           <div className="text-white text-center p-8">
             <p className="mb-4">{error}</p>
             <button onClick={onClose} className="px-4 py-2 bg-white text-black font-bold uppercase text-xs">Close</button>
           </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-[60vh] object-cover"
            />
            <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black/80 to-transparent flex justify-center gap-6">
                <button 
                  onClick={handleCapture}
                  className="bg-white text-black h-16 w-16 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <div className="h-14 w-14 rounded-full border-2 border-black"></div>
                </button>
                <button 
                  onClick={onClose}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-white/80 hover:text-white"
                >
                  <X size={32} />
                </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CameraModal;