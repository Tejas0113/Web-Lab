import React, { useState } from 'react';
import { ColorPreset } from '../types.ts';
import { COLOR_PRESETS } from '../config/colorPresets.ts';
import {
  Sliders,
  Sparkles,
  Zap,
  Layers,
  Move,
  Droplets,
  Maximize2,
  Minimize2,
  Info,
  Film,
  Download,
} from 'lucide-react';

interface OverlayContentProps {
  currentPreset: ColorPreset;
  onSelectPreset: (preset: ColorPreset) => void;
  onToggleControls: () => void;
  onPulse: () => void;
  onOpenLiveWallpaper: () => void;
  fps: number;
}

export const OverlayContent: React.FC<OverlayContentProps> = ({
  currentPreset,
  onSelectPreset,
  onToggleControls,
  onPulse,
  onOpenLiveWallpaper,
  fps,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative z-10 w-full min-h-screen flex flex-col justify-between p-6 sm:p-10 pointer-events-none select-none">
      {/* Top Navigation Bar */}
      <header className="w-full flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl glass-pill flex items-center justify-center border border-white/10 shadow-lg group hover:border-white/30 transition-all cursor-pointer" onClick={onPulse}>
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: currentPreset.accentHex }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-wider uppercase text-white/90">
                ELC
              </span>
              <span className="text-white/30 font-mono-code text-xs">/</span>
              <span className="font-mono-code text-xs text-white/60 tracking-wider">
                LIQUID FLUID
              </span>
            </div>
            <p className="text-[11px] text-white/40 font-mono-code hidden sm:block">
              WebGL2 Navier-Stokes Incompressible Flow
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* FPS Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill text-xs font-mono-code text-white/70">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{fps} FPS</span>
          </div>

          {/* Live Wallpaper Modal Trigger Button */}
          <button
            id="btn-open-live-wallpaper"
            onClick={onOpenLiveWallpaper}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/20 hover:from-fuchsia-500/30 hover:to-cyan-500/30 text-white border border-white/20 transition-all text-xs font-semibold cursor-pointer shadow-lg active:scale-95 group"
          >
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 group-hover:rotate-12 transition-transform" />
            <span>Live Wallpaper</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          </button>

          {/* Info toggle */}
          <button
            id="btn-info-toggle"
            onClick={() => setShowInfoModal(!showInfoModal)}
            className="p-2 rounded-full glass-pill hover:bg-white/15 text-white/70 hover:text-white transition-all cursor-pointer"
            title="Simulation details"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* Fullscreen toggle */}
          <button
            id="btn-fullscreen-toggle"
            onClick={toggleFullscreen}
            className="p-2 rounded-full glass-pill hover:bg-white/15 text-white/70 hover:text-white transition-all cursor-pointer hidden sm:block"
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Settings / Tuner trigger */}
          <button
            id="btn-open-controls"
            onClick={onToggleControls}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill hover:bg-white/15 text-white/90 hover:text-white transition-all text-xs font-medium border border-white/10 cursor-pointer shadow-lg active:scale-95"
          >
            <Sliders className="w-3.5 h-3.5 text-fuchsia-400" />
            <span className="hidden sm:inline">Physics Tuner</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 font-mono-code">D</kbd>
          </button>
        </div>
      </header>

      {/* Main Hero Showcase */}
      <main className="my-auto py-12 flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
        {/* Dynamic Theme Pill */}
        <div
          id="badge-active-palette"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill border border-white/10 text-xs font-mono-code text-white/80 animate-fade-in cursor-pointer pointer-events-auto hover:border-white/30 transition-all"
          onClick={onPulse}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: currentPreset.accentHex }} />
          <span>{currentPreset.name}</span>
          <span className="text-white/30">•</span>
          <span className="text-white/50 text-[11px]">Click or drag anywhere to disturb</span>
        </div>

        {/* Hero Title */}
        <h1
          id="hero-title"
          className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white/95 leading-[1.08] max-w-3xl"
        >
          Organic Liquid Surface.
        </h1>

        {/* Hero Subtitle */}
        <p
          id="hero-description"
          className="text-base sm:text-lg text-white/60 font-light max-w-2xl leading-relaxed"
        >
          Move your cursor slowly through the pool to generate silky viscous ink trails, subtle vorticity curls, and seamless chromatic pigment diffusion.
        </p>

        {/* Interactive Action Badges (Pointer pass-through) */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
          <button
            id="btn-open-live-wallpaper-hero"
            onClick={onOpenLiveWallpaper}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-all text-xs border border-white/20 cursor-pointer shadow-2xl active:scale-95 group"
          >
            <Sparkles className="w-4 h-4 text-fuchsia-600 group-hover:scale-110 transition-transform" />
            <span>Create Live Wallpaper</span>
          </button>

          <button
            id="btn-pulse-hero"
            onClick={onPulse}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel hover:bg-white/15 text-white/90 hover:text-white transition-all text-xs font-medium border border-white/15 cursor-pointer shadow-xl active:scale-95 group"
          >
            <Zap className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>Generate Wave Impulse</span>
          </button>
          
          <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-full glass-pill text-xs font-mono-code text-white/60">
            <Move className="w-3.5 h-3.5 text-cyan-400" />
            <span>Multi-Touch / Retina Ready</span>
          </div>
        </div>
      </main>

      {/* Bottom Floating Preset Dock */}
      <footer className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-center gap-2 text-xs font-mono-code text-white/40 hidden md:flex">
          <Droplets className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>GPU Advection & Vorticity Confinement</span>
        </div>

        {/* Palettes Switcher Pill Bar */}
        <div
          id="preset-dock"
          className="flex items-center p-1.5 rounded-2xl glass-panel border border-white/10 shadow-2xl overflow-x-auto max-w-full"
        >
          {COLOR_PRESETS.map((preset) => {
            const isActive = preset.id === currentPreset.id;
            return (
              <button
                key={preset.id}
                id={`dock-preset-${preset.id}`}
                onClick={() => onSelectPreset(preset)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl transition-all text-xs cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white/15 text-white font-semibold shadow-md'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full transition-transform"
                  style={{
                    backgroundColor: preset.accentHex,
                    boxShadow: isActive ? `0 0 10px ${preset.accentHex}88` : 'none',
                    transform: isActive ? 'scale(1.2)' : 'scale(1.0)',
                  }}
                />
                <span className="font-sans">{preset.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Keyboard Shortcuts Hint */}
        <div className="flex items-center gap-2 text-[11px] font-mono-code text-white/40 hidden md:flex">
          <button
            onClick={onOpenLiveWallpaper}
            className="text-cyan-400/80 hover:text-cyan-300 hover:underline cursor-pointer"
          >
            Wallpaper Export Studio
          </button>
          <span>•</span>
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/70">Space</kbd> pulse</span>
        </div>
      </footer>

      {/* Info Modal */}
      {showInfoModal && (
        <div
          id="info-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md pointer-events-auto"
          onClick={() => setShowInfoModal(false)}
        >
          <div
            id="info-modal-content"
            className="w-full max-w-md rounded-2xl glass-panel p-6 border border-white/10 shadow-2xl text-white space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-base">Fluid Dynamics Engine</h3>
              <button
                onClick={() => setShowInfoModal(false)}
                className="text-white/60 hover:text-white text-xs font-mono-code px-2 py-1 rounded hover:bg-white/10 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="text-xs text-white/70 space-y-3 leading-relaxed">
              <p>
                This visual experience is powered by an original, full-GPU 2D fluid solver executing Navier-Stokes equations for incompressible fluid motion in WebGL2/WebGL.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono-code text-[11px]">
                <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-fuchsia-400 font-semibold block">Advection</span>
                  <span>Semi-Lagrangian backward step</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-cyan-400 font-semibold block">Vorticity</span>
                  <span>Confinement curl enhancement</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-amber-400 font-semibold block">Pressure</span>
                  <span>Jacobi Poisson solver</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-emerald-400 font-semibold block">Pigment</span>
                  <span>Cosine harmonic dye mixing</span>
                </div>
              </div>
              <p className="text-[11px] text-white/40 pt-1">
                Tip: Click <strong>Live Wallpaper</strong> to configure autonomous motion and export video or interactive wallpaper files.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

