import React, { useEffect, useRef } from 'react';
import { Camera, Eye, EyeOff, ShieldCheck, Sparkles, X } from 'lucide-react';
import { DetectedHand } from '../types';
import { HAND_CONNECTIONS } from '../utils/gestureRecognizer';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  hands: DetectedHand[];
  showPreview: boolean;
  showLandmarks: boolean;
  onTogglePreview: () => void;
  onToggleLandmarks: () => void;
  cameraStatus: string;
  isDemoMode: boolean;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  hands,
  showPreview,
  showLandmarks,
  onTogglePreview,
  onToggleLandmarks,
  cameraStatus,
  isDemoMode
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Draw mirrored video frame + hand skeletons
  useEffect(() => {
    if (!showPreview || isDemoMode) return;

    let animId: number;

    const render = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (canvas && video && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          // Clear
          ctx.clearRect(0, 0, w, h);

          // Draw mirrored video
          ctx.save();
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, w, h);
          ctx.restore();

          // Draw hand landmarks if enabled
          if (showLandmarks && hands.length > 0) {
            hands.forEach((hand) => {
              const isPointing = hand.gesture === 'POINTING';
              const isOpen = hand.isOpenPalm;

              // Draw Connections in vermilion & sharp high contrast
              ctx.lineWidth = 2;
              ctx.strokeStyle = isPointing
                ? '#FF3E00'
                : isOpen
                ? '#FFA500'
                : 'rgba(255, 255, 255, 0.7)';

              HAND_CONNECTIONS.forEach(([i, j]) => {
                const p1 = hand.landmarks[i];
                const p2 = hand.landmarks[j];
                if (p1 && p2) {
                  // Mirror X coordinate for mirrored preview
                  const x1 = (1 - p1.x) * w;
                  const y1 = p1.y * h;
                  const x2 = (1 - p2.x) * w;
                  const y2 = p2.y * h;

                  ctx.beginPath();
                  ctx.moveTo(x1, y1);
                  ctx.lineTo(x2, y2);
                  ctx.stroke();
                }
              });

              // Draw Landmark Nodes
              hand.landmarks.forEach((p, idx) => {
                const px = (1 - p.x) * w;
                const py = p.y * h;
                const isIndexTip = idx === 8;

                ctx.beginPath();
                ctx.arc(px, py, isIndexTip ? 5 : 2.5, 0, Math.PI * 2);

                if (isIndexTip) {
                  ctx.fillStyle = '#FF3E00';
                  ctx.fill();
                  ctx.lineWidth = 1.5;
                  ctx.strokeStyle = '#FFFFFF';
                  ctx.stroke();

                  // Glowing aura around fingertip if pointing
                  if (isPointing) {
                    ctx.beginPath();
                    ctx.arc(px, py, 10, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(255, 62, 0, 0.4)';
                    ctx.fill();
                  }
                } else {
                  ctx.fillStyle = '#FFFFFF';
                  ctx.fill();
                }
              });
            });
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [showPreview, showLandmarks, hands, videoRef, isDemoMode]);

  if (isDemoMode) {
    return null;
  }

  if (!showPreview) {
    return (
      <button
        id="camera-preview-show-btn"
        onClick={onTogglePreview}
        className="fixed top-18 right-4 z-40 bg-[#0A0A0A]/95 text-white border border-white/20 px-3 py-2 shadow-2xl hover:border-[#FF3E00] transition flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest"
        title="Show Camera Preview"
      >
        <Camera className="w-3.5 h-3.5 text-[#FF3E00]" />
        <span>FEED // SHOW</span>
      </button>
    );
  }

  return (
    <div
      id="camera-preview-container"
      className="fixed top-18 right-4 z-40 w-56 sm:w-64 bg-[#0A0A0A]/95 backdrop-blur-md border border-white/15 shadow-2xl overflow-hidden text-white transition-all duration-300 select-none font-mono"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#121212]">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 ${cameraStatus === 'RUNNING' ? 'bg-[#FF3E00] animate-pulse' : 'bg-amber-400'}`} />
          <span className="text-[9px] font-bold tracking-[0.25em] text-white uppercase">
            FEED // OPTICAL.V01
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            id="camera-landmarks-toggle-btn"
            onClick={onToggleLandmarks}
            className={`p-1 transition ${showLandmarks ? 'text-[#FF3E00]' : 'text-white/40 hover:text-white'}`}
            title={showLandmarks ? 'Hide Hand Landmarks' : 'Show Hand Landmarks'}
          >
            <Sparkles className="w-3 h-3" />
          </button>
          <button
            id="camera-preview-hide-btn"
            onClick={onTogglePreview}
            className="p-1 text-white/40 hover:text-white transition"
            title="Minimize Preview"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Mirrored Canvas preview */}
      <div className="relative aspect-[4/3] bg-black">
        <canvas
          id="camera-preview-canvas"
          ref={canvasRef}
          width={256}
          height={192}
          className="w-full h-full object-cover"
        />

        {hands.length === 0 && cameraStatus === 'RUNNING' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-center p-3">
            <p className="text-[10px] text-white/60 tracking-wider uppercase">
              POSITION HAND WITHIN SENSOR REGION
            </p>
          </div>
        )}

        {/* Hand badges */}
        <div className="absolute bottom-2 left-2 flex gap-1 font-mono">
          {hands.map((h, i) => (
            <span
              key={i}
              className={`text-[8px] font-bold px-1.5 py-0.5 uppercase tracking-wider ${
                h.gesture === 'POINTING'
                  ? 'bg-[#FF3E00] text-black font-black'
                  : h.isOpenPalm
                  ? 'bg-white text-black font-black'
                  : 'bg-[#222222] text-white border border-white/20'
              }`}
            >
              {h.gesture === 'POINTING' ? 'G.01 // POINT' : h.isOpenPalm ? 'G.02 // PALM' : 'LOCK ' + (i + 1)}
            </span>
          ))}
        </div>
      </div>

      {/* Privacy footer */}
      <div className="px-2.5 py-1.5 bg-[#121212] flex items-center justify-between text-[8px] uppercase tracking-wider text-white/40 border-t border-white/10">
        <div className="flex items-center gap-1.5 text-[#FF3E00]">
          <ShieldCheck className="w-3 h-3" />
          <span>ON-DEVICE // SECURE</span>
        </div>
        <span>60 FPS</span>
      </div>
    </div>
  );
};

