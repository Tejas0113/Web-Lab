/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Keyboard, Command } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', desc: 'Pause / Resume Simulation' },
  { key: 'R', desc: 'Reset Simulation Particles' },
  { key: 'F', desc: 'Toggle Fullscreen Mode' },
  { key: 'H', desc: 'Hide / Show All UI (Cinematic Minimal Mode)' },
  { key: '1', desc: 'Attract Mode' },
  { key: '2', desc: 'Repulse Mode' },
  { key: '3', desc: 'Vortex Mode' },
  { key: '4', desc: 'Flow Field Mode' },
  { key: '5', desc: 'Black Hole Singularity' },
  { key: '6', desc: 'Galaxy Spiral Mode' },
  { key: '7', desc: 'Supernova Explosion' },
  { key: '8', desc: 'Wave Ripple Mode' },
  { key: 'C', desc: 'Toggle Particle Connections' },
  { key: 'T', desc: 'Toggle Motion Trails' },
  { key: 'Z', desc: 'Reset Camera Zoom & Pan' },
  { key: 'Wheel', desc: 'Zoom In / Out' },
  { key: 'Click', desc: 'Trigger Shockwave Pulse / Blast' },
  { key: '?', desc: 'Show / Hide Shortcuts Guide' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="shortcuts-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="shortcuts-modal-card"
        className="w-full max-w-lg editorial-panel p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111]">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-[#111111] text-[#FDFBF7] flex items-center justify-center font-serif text-sm font-bold">
              ⌘
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111111] font-serif uppercase tracking-tight">
                Keyboard Protocols & Folio Index
              </h3>
              <p className="text-[10px] text-[#555555] font-mono tracking-widest uppercase">
                Hardware Input Mapping
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 editorial-button text-xs font-bold"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 py-4 max-h-[60vh] overflow-y-auto">
          {SHORTCUTS.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 border border-[#111111]/20 bg-[#FDFBF7]"
            >
              <span className="text-xs text-[#222222] font-serif">{item.desc}</span>
              <kbd className="px-2 py-0.5 border border-[#111111] bg-[#111111] text-[#FDFBF7] text-[10px] font-mono font-bold">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#111111] text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-[#111111] text-[#FDFBF7] font-sans font-bold text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
