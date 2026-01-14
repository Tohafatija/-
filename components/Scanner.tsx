
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';

interface ScannerProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
  instruction: string;
}

const Scanner: React.FC<ScannerProps> = ({ onCapture, onClose, instruction }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Please allow camera access to scan products.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [startCamera]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="flex justify-between items-center p-4">
        <button onClick={onClose} className="text-white p-2 bg-white/20 rounded-full">
          <X size={24} />
        </button>
        <span className="text-white font-medium">{instruction}</span>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 relative overflow-hidden bg-black flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
           <div className="w-full h-full border-2 border-dashed border-white/60 rounded-xl relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500/50 animate-pulse"></div>
           </div>
        </div>
      </div>

      <div className="p-8 bg-black/80 flex flex-col items-center gap-4">
        <button
          onClick={capture}
          className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-gray-300 active:scale-95 transition-transform"
        >
          <div className="w-16 h-16 bg-white border-2 border-black rounded-full flex items-center justify-center">
             <Camera className="text-black" size={32} />
          </div>
        </button>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default Scanner;
