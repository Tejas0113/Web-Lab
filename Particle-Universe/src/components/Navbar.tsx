/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Camera,
  Sliders,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Shuffle,
} from 'lucide-react';
import { InteractionMode, SimulationSettings } from '../types';

interface NavbarProps {
  settings: SimulationSettings;
  onUpdateSettings: (newSettings: Partial<SimulationSettings>) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showPanel: boolean;
  onTogglePanel: () => void;
  onOpenShortcuts: () => void;
  onCapture: () => void;
  onRandomize: () => void;
  onReset: () => void;
}

const MODES: { id: InteractionMode; label: string; icon: string }[] = [
  { id: 'attract', label: 'Attract', icon: '🧲' },
  { id: 'repulse', label: 'Repulse', icon: '💥' },
  { id: 'vortex', label: 'Vortex', icon: '🌀' },
  { id: 'flow', label: 'Flow', icon: '🌊' },
  { id: 'blackhole', label: 'Black Hole', icon: '🕳️' },
  { id: 'galaxy', label: 'Galaxy', icon: '🌌' },
  { id: 'explosion', label: 'Explosion', icon: '🔥' },
  { id: 'wave', label: 'Wave', icon: '🌊' },
  { id: 'magnet', label: 'Magnet', icon: '⚡' },
  { id: 'paint', label: 'Paint', icon: '✨' },
];

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onUpdateSettings,
  isPaused,
  onTogglePause,
  isFullscreen,
  onToggleFullscreen,
  showPanel,
  onTogglePanel,
  onOpenShortcuts,
  onCapture,
  onRandomize,
  onReset,
}) => {
  return (
    <header
      id="main-navbar"
      className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-3 sm:px-6 py-3 pointer-events-none transition-opacity duration-300"
    >
      {/* Title & Brand Masthead */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="editorial-panel px-3.5 py-2 flex items-center gap-3">
          <div className="w-7 h-7 bg-[#111111] text-[#FDFBF7] flex items-center justify-center font-serif text-sm font-bold">
            01
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#111111] font-serif uppercase">
                Particle Universe
              </h1>
              <span className="editorial-badge hidden sm:inline-block">
                Issue 082
              </span>
            </div>
            <p className="text-[9px] sm:text-[10px] text-[#555555] font-mono tracking-wider uppercase">
              Field Dynamics & Starlight Folio
            </p>
          </div>
        </div>

        {/* Quick Actions (Pause / Reset / Randomize) */}
        <div className="hidden sm:flex items-center gap-1.5 editorial-panel p-1">
          <button
            id="nav-pause-btn"
            onClick={onTogglePause}
            className="p-1.5 editorial-button text-xs"
            title={isPaused ? 'Resume Simulation (Space)' : 'Pause Simulation (Space)'}
          >
            {isPaused ? <Play size={14} className="fill-current text-[#111111]" /> : <Pause size={14} />}
          </button>
          <button
            id="nav-reset-btn"
            onClick={onReset}
            className="p-1.5 editorial-button text-xs"
            title="Reset Simulation (R)"
          >
            <RotateCcw size={14} />
          </button>
          <button
            id="nav-randomize-btn"
            onClick={onRandomize}
            className="p-1.5 editorial-button text-xs"
            title="Randomize Parameters"
          >
            <Shuffle size={14} />
          </button>
        </div>
      </div>

      {/* Mode Switcher Pills (Desktop & Tablet) */}
      <div className="hidden lg:flex items-center gap-1.5 editorial-panel p-1.5 pointer-events-auto max-w-xl overflow-x-auto">
        {MODES.slice(0, 6).map((m) => {
          const isActive = settings.mode === m.id;
          return (
            <button
              key={m.id}
              id={`nav-mode-${m.id}`}
              onClick={() => onUpdateSettings({ mode: m.id })}
              className={`px-2.5 py-1 text-[10px] font-sans tracking-[0.18em] uppercase font-bold flex items-center gap-1.5 whitespace-nowrap transition-all duration-150 ${
                isActive
                  ? 'bg-[#111111] text-[#FDFBF7] border border-[#111111]'
                  : 'bg-transparent text-[#333333] hover:bg-[#111111]/10 border border-transparent'
              }`}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action Controls Header */}
      <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        {/* Audio Toggle */}
        <button
          id="nav-audio-btn"
          onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          className={`editorial-panel p-2 text-xs flex items-center gap-1.5 transition-all ${
            settings.soundEnabled
              ? 'bg-[#111111] text-[#FDFBF7]'
              : 'text-[#111111] hover:bg-[#111111]/10'
          }`}
          title={settings.soundEnabled ? 'Audio Active' : 'Enable Audio Synthesizer'}
        >
          {settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>

        {/* Screenshot Capture */}
        <button
          id="nav-capture-btn"
          onClick={onCapture}
          className="editorial-panel p-2 text-xs text-[#111111] hover:bg-[#111111] hover:text-[#FDFBF7] transition-colors"
          title="Archive Plate / High-Res Image"
        >
          <Camera size={15} />
        </button>

        {/* Fullscreen */}
        <button
          id="nav-fullscreen-btn"
          onClick={onToggleFullscreen}
          className="editorial-panel p-2 text-xs text-[#111111] hover:bg-[#111111] hover:text-[#FDFBF7] transition-colors"
          title="Toggle Fullscreen (F)"
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>

        {/* Shortcuts Help */}
        <button
          id="nav-shortcuts-btn"
          onClick={onOpenShortcuts}
          className="hidden sm:flex editorial-panel p-2 text-xs text-[#111111] hover:bg-[#111111] hover:text-[#FDFBF7] transition-colors"
          title="Protocols & Shortcuts (?)"
        >
          <HelpCircle size={15} />
        </button>

        {/* Toggle Control Panel Button */}
        <button
          id="nav-controls-toggle-btn"
          onClick={onTogglePanel}
          className={`editorial-panel px-3 py-2 text-xs font-bold tracking-[0.15em] uppercase flex items-center gap-2 transition-all ${
            showPanel
              ? 'bg-[#111111] text-[#FDFBF7]'
              : 'hover:bg-[#111111] hover:text-[#FDFBF7]'
          }`}
        >
          <Sliders size={14} />
          <span className="hidden sm:inline">{showPanel ? 'Close Folio' : 'Curator Folio'}</span>
        </button>
      </div>
    </header>
  );
};
