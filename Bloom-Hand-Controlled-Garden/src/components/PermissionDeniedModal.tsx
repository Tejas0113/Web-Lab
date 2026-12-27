import React from 'react';
import { AlertCircle, Camera, MousePointer, RefreshCw } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface PermissionDeniedModalProps {
  isOpen: boolean;
  onRetry: () => void;
  onUseDemo: () => void;
  errorMsg?: string;
}

export const PermissionDeniedModal: React.FC<PermissionDeniedModalProps> = ({
  isOpen,
  onRetry,
  onUseDemo,
  errorMsg
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="permission-denied-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-[#F0F0F0] bg-spatial-grid"
    >
      <div className="w-full max-w-md bg-[#121212] border border-[#FF3E00]/40 p-6 sm:p-8 shadow-2xl text-center space-y-6 select-none font-mono">
        <div className="w-14 h-14 bg-[#FF3E00]/10 border border-[#FF3E00] text-[#FF3E00] flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-black uppercase tracking-[0.25em] text-white">
            OPTICAL SENSOR // ACCESS REQUIRED
          </h2>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            Spatial gesture recognition requires camera feed authorization to parse hand landmarks.
          </p>
          {errorMsg && (
            <p className="text-[10px] text-[#FF3E00] bg-[#1A0A0A] p-2.5 border border-[#FF3E00]/30 font-mono uppercase tracking-wider">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 font-mono pt-2">
          <button
            id="camera-permission-retry-btn"
            onClick={() => {
              audioManager.playClick();
              onRetry();
            }}
            className="w-full py-3.5 bg-[#FF3E00] hover:bg-white text-black font-black text-[10px] uppercase tracking-[0.25em] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            RETRY HARDWARE INITIALIZATION
          </button>

          <button
            id="camera-permission-fallback-demo-btn"
            onClick={() => {
              audioManager.playClick();
              onUseDemo();
            }}
            className="w-full py-3 bg-[#181818] hover:bg-[#222222] border border-white/20 text-white/80 hover:text-white font-bold text-[10px] uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <MousePointer className="w-3.5 h-3.5 text-[#FF3E00]" />
            CONTINUE IN CURSOR DEMO MODE
          </button>
        </div>
      </div>
    </div>
  );
};

