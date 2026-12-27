/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, RotateCcw, Sliders } from 'lucide-react';

interface PauseOverlayProps {
  isPaused: boolean;
  onResume: () => void;
  onReset: () => void;
  onOpenControls: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  isPaused,
  onResume,
  onReset,
  onOpenControls,
}) => {
  if (!isPaused) return null;

  return (
    <div
      id="pause-screen-overlay"
      className="fixed inset-0 z-30 flex items-center justify-center pointer-events-auto bg-[#111111]/60 backdrop-blur-[3px] animate-in fade-in duration-200"
    >
      <div className="editorial-panel p-8 text-center max-w-sm space-y-5">
        <div className="flex justify-between items-center border-b border-[#111111] pb-2">
          <span className="editorial-badge">Plate // 00</span>
          <span className="text-[10px] font-sans tracking-[0.25em] uppercase font-bold text-[#666666]">
            State: Suspended
          </span>
        </div>

        <div className="py-2">
          <h3 className="text-2xl font-bold text-[#111111] tracking-tight font-serif uppercase">
            Simulation at Rest
          </h3>
          <p className="text-xs text-[#555555] font-serif italic mt-2 leading-relaxed">
            Temporal dynamics have ceased. The particle manifold remains frozen in phase space.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 border-t border-[#111111]">
          <button
            onClick={onResume}
            className="w-full py-3 px-4 bg-[#111111] text-[#FDFBF7] hover:bg-black font-sans font-bold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-all border border-[#111111]"
          >
            <Play size={14} fill="currentColor" />
            <span>Resume Motion</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onReset}
              className="py-2.5 px-3 editorial-button text-xs font-sans font-bold tracking-[0.15em] uppercase flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
            <button
              onClick={onOpenControls}
              className="py-2.5 px-3 editorial-button text-xs font-sans font-bold tracking-[0.15em] uppercase flex items-center justify-center gap-1.5"
            >
              <Sliders size={13} />
              <span>Folio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
