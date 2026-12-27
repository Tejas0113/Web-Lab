import React from 'react';
import { Sparkles, Hand, MousePointer, Flame } from 'lucide-react';
import { GestureType } from '../types';

interface GestureFeedbackProps {
  gestureState: GestureType;
  clearingProgress: number; // 0 to 1
  isClearingGarden: boolean;
  handsCount: number;
  isDemoMode: boolean;
  activeFlowerType?: string;
}

export const GestureFeedback: React.FC<GestureFeedbackProps> = ({
  gestureState,
  clearingProgress,
  isClearingGarden,
  handsCount,
  isDemoMode,
  activeFlowerType
}) => {
  return (
    <div
      id="gesture-feedback-container"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-none select-none max-w-md w-full px-4"
    >
      {/* Clearing progress bar when holding two open palms */}
      {clearingProgress > 0 && (
        <div className="w-full mb-2.5 px-2 font-mono">
          <div className="flex items-center justify-between text-[10px] text-[#FF3E00] font-bold mb-1 tracking-widest uppercase">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#FF3E00] animate-ping"></span>
              SYSTEM // DISSOLVING IN PROGRESS
            </span>
            <span>{Math.round(clearingProgress * 100)}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#0A0A0A] border border-white/20 p-0 overflow-hidden">
            <div
              className="h-full bg-[#FF3E00] transition-all duration-75"
              style={{ width: `${clearingProgress * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Gesture Feedback Chip */}
      <div
        id="gesture-status-badge"
        className={`px-4 py-2.5 bg-[#0A0A0A]/95 backdrop-blur-xl border shadow-2xl transition-all duration-200 flex items-center gap-3.5 ${
          isClearingGarden || clearingProgress > 0
            ? 'border-[#FF3E00] text-white shadow-[#FF3E00]/20'
            : gestureState === 'POINTING'
            ? 'border-[#FF3E00] text-white'
            : gestureState === 'BOTH_OPEN_PALMS'
            ? 'border-[#FF3E00]/70 text-white'
            : gestureState === 'OPEN_PALM'
            ? 'border-white/30 text-white'
            : 'border-white/15 text-white/70'
        }`}
      >
        {isDemoMode ? (
          <>
            <div className="w-7 h-7 bg-[#1A1A1A] border border-white/20 text-[#FF3E00] flex items-center justify-center font-mono text-xs">
              <MousePointer className="w-3.5 h-3.5" />
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black uppercase tracking-wider text-white flex items-center gap-2">
                MODE: DEMO
                <span className="text-[9px] text-[#FF3E00] font-normal tracking-widest">[MOUSE]</span>
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                CLICK + DRAG TO PLANT • <kbd className="px-1 bg-white/10 text-white">C</kbd> TO CLEAR
              </p>
            </div>
          </>
        ) : gestureState === 'POINTING' ? (
          <>
            <div className="w-7 h-7 bg-[#FF3E00] text-black font-black flex items-center justify-center font-mono text-xs">
              01
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-white uppercase tracking-wider flex items-center gap-2">
                GESTURE // POINTING
                <span className="inline-block w-1.5 h-1.5 bg-[#FF3E00] animate-ping" />
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                SPROUTING FLORA AT COORDINATE CURSOR
              </p>
            </div>
          </>
        ) : isClearingGarden || clearingProgress > 0 ? (
          <>
            <div className="w-7 h-7 bg-[#FF3E00] text-black font-black flex items-center justify-center font-mono text-xs animate-spin">
              ※
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-[#FF3E00] uppercase tracking-wider">
                GARDEN DISSOLUTION ACTIVE
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                HOLD OPEN PALMS TO DISPERSE SEEDLINGS
              </p>
            </div>
          </>
        ) : gestureState === 'BOTH_OPEN_PALMS' ? (
          <>
            <div className="w-7 h-7 bg-[#1A1A1A] border border-[#FF3E00] text-[#FF3E00] font-black flex items-center justify-center font-mono text-xs">
              02
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-white uppercase tracking-wider">
                GESTURE // DUAL PALMS
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                HOLD STEADY TO CLEAR ENVIRONMENT
              </p>
            </div>
          </>
        ) : gestureState === 'OPEN_PALM' ? (
          <>
            <div className="w-7 h-7 bg-[#1A1A1A] border border-white/20 text-white/70 font-black flex items-center justify-center font-mono text-xs">
              00
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-white uppercase tracking-wider">
                SINGLE PALM DETECTED
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                OPEN BOTH HANDS TO DISSOLVE
              </p>
            </div>
          </>
        ) : handsCount > 0 ? (
          <>
            <div className="w-7 h-7 bg-[#1A1A1A] border border-white/20 text-white/70 flex items-center justify-center font-mono text-xs">
              ✋
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-white uppercase tracking-wider">
                LANDMARKS LOCKED
              </div>
              <p className="text-[10px] text-white/50 tracking-wider uppercase">
                POINT 1 FINGER TO SPROUT FLORA
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="w-7 h-7 bg-[#1A1A1A] border border-white/20 text-[#FF3E00] flex items-center justify-center font-mono text-xs">
              ●
            </div>
            <div className="text-left font-mono">
              <div className="text-[11px] font-black text-white uppercase tracking-wider">
                AWAITING GESTURE INPUT
              </div>
              <p className="text-[10px] text-white/40 tracking-wider uppercase">
                EXTEND ☝️ POINT OR 🖐️🖐️ OPEN PALMS
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

