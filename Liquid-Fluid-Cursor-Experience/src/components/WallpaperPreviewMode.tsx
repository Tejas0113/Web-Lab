import React, { useState, useEffect } from 'react';
import { ColorPreset, FluidConfig } from '../types.ts';
import { Sparkles, X, Zap, Play, Pause, Maximize2, Minimize2 } from 'lucide-react';

interface WallpaperPreviewModeProps {
  isActive: boolean;
  onExit: () => void;
  config: FluidConfig;
  onChangeConfig: (newConfig: Partial<FluidConfig>) => void;
  currentPreset: ColorPreset;
  onPulse: () => void;
}

export const WallpaperPreviewMode: React.FC<WallpaperPreviewModeProps> = ({
  isActive,
  onExit,
  config,
  onChangeConfig,
  currentPreset,
  onPulse,
}) => {
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Auto-hide preview hint after 4 seconds of idle
  useEffect(() => {
    if (!isActive) return;

    let timeoutId: number;
    const handleActivity = () => {
      setShowControls(true);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setShowControls(false);
      }, 4000);
    };

    window.addEventListener('pointermove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    handleActivity();

    // Listen for ESC key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('pointermove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive, onExit]);

  if (!isActive) return null;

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
    <div
      id="wallpaper-preview-overlay"
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-6 select-none animate-fade-in"
    >
      {/* Top Floating Info Pill */}
      <div
        className={`w-full flex items-center justify-between transition-opacity duration-500 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full glass-pill border border-white/15 bg-black/60 shadow-2xl backdrop-blur-md pointer-events-auto">
          <div
            className="w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ backgroundColor: currentPreset.accentHex }}
          />
          <span className="text-xs font-mono-code text-white/90">
            Live Wallpaper Preview: <strong className="text-white">{currentPreset.name}</strong>
          </span>
          <span className="text-white/30">•</span>
          <span className="text-[11px] text-white/60 font-mono-code">
            Auto-Flow: {config.autonomousMotion ? 'ON' : 'OFF'}
          </span>
        </div>

        {/* Floating Action Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Autonomous Motion Toggle */}
          <button
            id="btn-preview-toggle-autonomous"
            onClick={() => onChangeConfig({ autonomousMotion: !config.autonomousMotion })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill hover:bg-white/20 text-xs font-mono-code text-white/90 transition-all border border-white/10 shadow-lg cursor-pointer active:scale-95"
            title="Toggle autonomous flow"
          >
            {config.autonomousMotion ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" />
                <span>Pause Flow</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                <span>Auto Flow</span>
              </>
            )}
          </button>

          {/* Pulse Impulse */}
          <button
            id="btn-preview-pulse"
            onClick={onPulse}
            className="p-2 rounded-full glass-pill hover:bg-white/20 text-white/90 transition-all border border-white/10 shadow-lg cursor-pointer"
            title="Generate wave impulse"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </button>

          {/* Fullscreen */}
          <button
            id="btn-preview-fullscreen"
            onClick={toggleFullscreen}
            className="p-2 rounded-full glass-pill hover:bg-white/20 text-white/90 transition-all border border-white/10 shadow-lg cursor-pointer"
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Exit Preview Button */}
          <button
            id="btn-exit-wallpaper-preview"
            onClick={onExit}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-xl cursor-pointer active:scale-95"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit Preview</span>
            <kbd className="text-[10px] bg-black/10 px-1 py-0.2 rounded font-mono-code ml-1">ESC</kbd>
          </button>
        </div>
      </div>

      {/* Bottom Hint */}
      <div
        className={`mx-auto transition-opacity duration-500 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="px-4 py-1.5 rounded-full glass-pill text-[11px] font-mono-code text-white/50 border border-white/10 bg-black/40">
          Click or touch screen anywhere to disturb liquid • Press ESC to return
        </div>
      </div>
    </div>
  );
};
