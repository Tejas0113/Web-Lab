import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ColorPreset, FluidConfig } from './types.ts';
import { COLOR_PRESETS } from './config/colorPresets.ts';
import { DEFAULT_FLUID_CONFIG } from './config/fluidConfig.ts';
import { FluidSimulation } from './fluid/FluidSimulation.ts';
import { FluidBackground } from './components/FluidBackground.tsx';
import { ControlPanel } from './components/ControlPanel.tsx';
import { OverlayContent } from './components/OverlayContent.tsx';
import { LiveWallpaperModal } from './components/LiveWallpaperModal.tsx';
import { WallpaperPreviewMode } from './components/WallpaperPreviewMode.tsx';

export default function App() {
  const [config, setConfig] = useState<FluidConfig>(DEFAULT_FLUID_CONFIG);
  const [currentPreset, setCurrentPreset] = useState<ColorPreset>(COLOR_PRESETS[0]);
  const [isControlPanelOpen, setIsControlPanelOpen] = useState<boolean>(false);
  const [isLiveWallpaperModalOpen, setIsLiveWallpaperModalOpen] = useState<boolean>(false);
  const [isPreviewModeActive, setIsPreviewModeActive] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);
  const simulationRef = useRef<FluidSimulation | null>(null);

  const handleSimulationReady = useCallback((sim: FluidSimulation) => {
    simulationRef.current = sim;
  }, []);

  const handleChangeConfig = useCallback((newConfig: Partial<FluidConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  }, []);

  const handleSelectPreset = useCallback((preset: ColorPreset) => {
    setCurrentPreset(preset);
    if (preset.darkness !== undefined) {
      setConfig((prev) => ({ ...prev, backgroundDarkness: preset.darkness! }));
    }
    if (preset.bloom !== undefined) {
      setConfig((prev) => ({ ...prev, bloomStrength: preset.bloom! }));
    }
  }, []);

  const handlePulse = useCallback(() => {
    simulationRef.current?.splatCenterWelcome();
  }, []);

  const handleEnterPreview = useCallback(() => {
    setIsLiveWallpaperModalOpen(false);
    setIsControlPanelOpen(false);
    setIsPreviewModeActive(true);
  }, []);

  const handleExitPreview = useCallback(() => {
    setIsPreviewModeActive(false);
  }, []);

  // Keyboard shortcut listener ('D' for developer tuner, 'W' for Live Wallpaper, 'Space' for pulse, 'C' for clear, '1-6' for presets, 'A' for autonomous)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'd' || e.key === 'D') {
        setIsControlPanelOpen((prev) => !prev);
      } else if (e.key === 'w' || e.key === 'W') {
        setIsLiveWallpaperModalOpen((prev) => !prev);
      } else if (e.key === 'a' || e.key === 'A') {
        setConfig((prev) => ({ ...prev, autonomousMotion: !prev.autonomousMotion }));
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        handlePulse();
      } else if (e.key === 'c' || e.key === 'C') {
        simulationRef.current?.clear();
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const index = parseInt(e.key) - 1;
        if (COLOR_PRESETS[index]) {
          handleSelectPreset(COLOR_PRESETS[index]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePulse, handleSelectPreset]);

  return (
    <div className="relative w-full min-h-screen bg-[#08080a] text-[#ededf0] overflow-hidden">
      {/* Fullscreen WebGL Liquid Fluid Background */}
      <FluidBackground
        config={config}
        currentPreset={currentPreset}
        onSimulationReady={handleSimulationReady}
        onFpsUpdate={setFps}
      />

      {/* Atmospheric Agency Overlay Layer (hidden when in preview mode) */}
      {!isPreviewModeActive && (
        <OverlayContent
          currentPreset={currentPreset}
          onSelectPreset={handleSelectPreset}
          onToggleControls={() => setIsControlPanelOpen((prev) => !prev)}
          onPulse={handlePulse}
          onOpenLiveWallpaper={() => setIsLiveWallpaperModalOpen(true)}
          fps={fps}
        />
      )}

      {/* Live Wallpaper Fullscreen Preview Mode HUD */}
      <WallpaperPreviewMode
        isActive={isPreviewModeActive}
        onExit={handleExitPreview}
        config={config}
        onChangeConfig={handleChangeConfig}
        currentPreset={currentPreset}
        onPulse={handlePulse}
      />

      {/* Live Wallpaper Modal */}
      <LiveWallpaperModal
        isOpen={isLiveWallpaperModalOpen}
        onClose={() => setIsLiveWallpaperModalOpen(false)}
        simulation={simulationRef.current}
        config={config}
        onChangeConfig={handleChangeConfig}
        currentPreset={currentPreset}
        onSelectPreset={handleSelectPreset}
        onEnterPreview={handleEnterPreview}
      />

      {/* Real-time Physics & Optics Parameter Tuner */}
      <ControlPanel
        isOpen={isControlPanelOpen && !isPreviewModeActive}
        onClose={() => setIsControlPanelOpen(false)}
        config={config}
        onChangeConfig={handleChangeConfig}
        currentPreset={currentPreset}
        onSelectPreset={handleSelectPreset}
        simulation={simulationRef.current}
        fps={fps}
      />
    </div>
  );
}

