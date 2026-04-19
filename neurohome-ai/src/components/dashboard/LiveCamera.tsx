import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { aiService, AIService } from '../../services/aiService';
import { Camera as CameraIcon, ShieldCheck, UserX } from 'lucide-react';
import { Results } from '@mediapipe/hands';
import { Results as FaceResults } from '@mediapipe/face_mesh';

interface LiveCameraProps {
  onGesture: (fingers: number) => void;
  onFaceResult: (orientation: string | null) => void;
}

export default function LiveCamera({ onGesture, onFaceResult }: LiveCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isNotAllowed, setIsNotAllowed] = useState(false);
  const [faceStatus, setFaceStatus] = useState<'center' | 'left' | 'right' | null>(null);
  const [fingerCount, setFingerCount] = useState(0);

  useEffect(() => {
    if (!videoRef.current) return;

    const onHands = (results: Results) => {
      const fingers = AIService.countFingers(results);
      if (fingers !== fingerCount) {
        setFingerCount(fingers);
        onGesture(fingers);
      }
      
      drawSkeletons(results);
    };

    const onFace = (results: FaceResults) => {
      const orientation = AIService.detectFaceOrientation(results);
      setFaceStatus(orientation);
      onFaceResult(orientation);
    };

    aiService.start(videoRef.current, onHands, onFace)
      .then(() => {
        setIsReady(true);
        setIsNotAllowed(false);
      })
      .catch((err) => {
        console.error("Camera Error:", err);
        setIsNotAllowed(true);
        setIsReady(false);
      });

    return () => aiService.stop();
  }, [onGesture, onFaceResult, fingerCount]);

  const drawSkeletons = (results: Results) => {
    if (!canvasRef.current || !videoRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    if (results.multiHandLandmarks) {
      for (const landmarks of results.multiHandLandmarks) {
        ctx.fillStyle = '#f59e0b';
        landmarks.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x * canvasRef.current!.width, point.y * canvasRef.current!.height, 3, 0, 2 * Math.PI);
          ctx.fill();
        });
      }
    }
  };

  return (
    <div className="relative group w-full h-full bg-black rounded-3xl overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover opacity-60 grayscale-[0.8] contrast-[1.2]"
        playsInline
        muted
      />
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        width={1280}
        height={720}
      />

      <div className="absolute inset-0 flex flex-col p-8 pointer-events-none z-20">
        <div className="flex justify-between items-start">
           <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-prestige-ink/80 uppercase tracking-tighter">LIVE_FEED // SECURE_NODE</span>
              </div>
              <div className="text-[10px] font-mono text-amber-500/60 uppercase italic mb-4">OPTICAL_NEURAL_PROCESSING_ACTIVE</div>
              
              {faceStatus && (
                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-md flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-1000">
                  <ShieldCheck className="w-3 h-3 text-amber-500" />
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-500">ID: ADRIAN // VERIFIED</span>
                </div>
              )}
           </div>
           
           <div className="text-right">
              <p className="text-[8px] font-mono text-prestige-ink/20 uppercase tracking-[0.2em] mb-1">Optical Buffer</p>
              <div className="flex gap-1 justify-end">
                {[...Array(5)].map((_, i) => (
                  <motion.div 
                    key={i} 
                    animate={{ height: i < fingerCount ? 12 : 4, opacity: i < fingerCount ? 1 : 0.2 }}
                    className="w-1 bg-amber-500 rounded-full" 
                  />
                ))}
              </div>
           </div>
        </div>

        <div className="mt-auto flex justify-between items-end">
           <div className="bg-black/40 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/5">
              <span className="text-[9px] font-mono text-white/30 uppercase block mb-1">G-Sense Tracking</span>
              <div className="flex items-baseline gap-2">
                 <span className="text-2xl font-mono text-amber-500">{fingerCount}</span>
                 <span className="text-[8px] font-mono text-white/10 uppercase tracking-widest">Active Fingers</span>
              </div>
           </div>

           <div className="w-[180px] h-[260px] border-2 border-dashed border-white/10 rounded-[50%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 pointer-events-none scale-110" />
        </div>
      </div>

      {!isReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black gap-6 text-white/40">
          {isNotAllowed ? (
            <>
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20 text-red-500">
                 <UserX className="w-8 h-8" />
              </div>
              <div className="text-center px-8">
                <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-red-500 mb-2">Optical Access Denied</p>
                <p className="text-[9px] font-light leading-relaxed max-w-[200px]">Neural link requires camera authorization. Please enable permissions in your browser protocol.</p>
              </div>
            </>
          ) : (
            <>
              <div className="w-10 h-10 border border-white/10 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-[10px] uppercase font-bold tracking-[0.4em] opacity-30">Initializing Neural Mesh</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
