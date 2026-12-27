/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SimulationSettings, CursorState, EngineStats } from './types';
import { DEFAULT_SETTINGS, PRESETS } from './engine/presets';
import { PhysicsEngine } from './engine/physics';
import { CanvasRenderer } from './engine/renderer';
import { audioManager } from './engine/audio';
import { Navbar } from './components/Navbar';
import { ControlPanel } from './components/ControlPanel';
import { StatsOverlay } from './components/StatsOverlay';
import { ShortcutsModal } from './components/ShortcutsModal';
import { FirstTimeHint } from './components/FirstTimeHint';
import { PauseOverlay } from './components/PauseOverlay';
import { Toast, ToastMessage } from './components/Toast';

const STORAGE_KEY = 'particle_universe_settings_v1';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const physicsRef = useRef<PhysicsEngine>(new PhysicsEngine());
  const rendererRef = useRef<CanvasRenderer | null>(null);

  // Settings State with LocalStorage Persistence
  const [settings, setSettings] = useState<SimulationSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (_) {}
    return DEFAULT_SETTINGS;
  });

  // UI States
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [isUiHidden, setIsUiHidden] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Engine Stats State
  const [stats, setStats] = useState<EngineStats>({
    fps: 60,
    particleCount: settings.particleCount,
    drawTime: 0,
    physicsTime: 0,
    activeShockwaves: 0,
    velocityAvg: 0,
  });

  // Cursor Tracking Ref
  const cursorRef = useRef<CursorState>({
    x: -1000,
    y: -1000,
    prevX: -1000,
    prevY: -1000,
    vx: 0,
    vy: 0,
    speed: 0,
    isDown: false,
    isInside: false,
    lastActiveTime: Date.now(),
  });

  // Animation Frame Ref
  const animFrameIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const fpsHistoryRef = useRef<number[]>([]);
  const lowFpsCountRef = useRef<number>(0);

  // Helper to show a toast message
  const showToast = useCallback((text: string, icon?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, text, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Update Settings Wrapper
  const handleUpdateSettings = useCallback((newSettings: Partial<SimulationSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (_) {}

      // Handle audio toggle effects
      if (newSettings.soundEnabled !== undefined) {
        audioManager.setSoundEnabled(newSettings.soundEnabled);
      }
      if (newSettings.masterVolume !== undefined) {
        audioManager.setVolume(newSettings.masterVolume);
      }
      if (newSettings.ambientSound !== undefined) {
        audioManager.setAmbient(newSettings.ambientSound);
      }
      if (newSettings.mode !== undefined && newSettings.mode !== prev.mode) {
        const modeIndex = ['attract', 'repulse', 'vortex', 'flow', 'blackhole', 'galaxy', 'explosion', 'wave', 'magnet', 'paint'].indexOf(newSettings.mode);
        audioManager.playModeChime(modeIndex);
      }
      if (newSettings.particleCount !== undefined && newSettings.particleCount !== prev.particleCount) {
        physicsRef.current.resizeParticleCount(newSettings.particleCount, updated);
      }

      return updated;
    });
  }, []);

  // Apply Preset
  const handleApplyPreset = useCallback((presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setSettings((prev) => {
      const updated = { ...prev, ...preset.settings };
      physicsRef.current.initParticles(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });

    audioManager.playPresetTransition();
    showToast(`Loaded Preset: ${preset.name}`, preset.icon);
  }, [showToast]);

  // Reset Simulation
  const handleResetSimulation = useCallback(() => {
    physicsRef.current.initParticles(settings);
    audioManager.playPulse(220);
    showToast('Simulation Particles Reset', '🔄');
  }, [settings, showToast]);

  // Reset All Settings
  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    physicsRef.current.initParticles(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    showToast('Settings Reset to Defaults', '⚙️');
  }, [showToast]);

  // Randomize Simulation
  const handleRandomize = useCallback(() => {
    const randomized = physicsRef.current.randomize(settings);
    setSettings(randomized);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(randomized));
    } catch (_) {}
    audioManager.playPresetTransition();
    showToast(`Randomized Universe: ${randomized.mode.toUpperCase()}`, '🎲');
  }, [settings, showToast]);

  // Capture High-Res Screenshot
  const handleCapture = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `particle_universe_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      audioManager.playPulse(440);
      showToast('Image Captured & Downloaded!', '📸');
    } catch (e) {
      showToast('Failed to capture image', '⚠️');
    }
  }, [showToast]);

  // Copy Configuration JSON
  const handleCopyConfig = useCallback(() => {
    try {
      const json = JSON.stringify(settings, null, 2);
      navigator.clipboard.writeText(json);
      showToast('Configuration copied to clipboard!', '📋');
    } catch (_) {
      showToast('Could not copy to clipboard', '⚠️');
    }
  }, [settings, showToast]);

  // Toggle Fullscreen
  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(() => {});
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch(() => {});
    }
  }, []);

  // Initialize Canvas, Physics & Audio
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const renderer = new CanvasRenderer(ctx);
    rendererRef.current = renderer;

    const updateDimensions = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      renderer.resize(width, height);
      physicsRef.current.setDimensions(width, height);
    };

    updateDimensions();
    physicsRef.current.initParticles(settings);

    window.addEventListener('resize', updateDimensions);
    return () => {
      window.removeEventListener('resize', updateDimensions);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid hotkeys when typing in text inputs
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          setIsPaused((p) => !p);
          break;
        case 'KeyR':
          handleResetSimulation();
          break;
        case 'KeyF':
          e.preventDefault();
          handleToggleFullscreen();
          break;
        case 'KeyH':
          setIsUiHidden((h) => !h);
          break;
        case 'KeyC':
          handleUpdateSettings({ connections: !settings.connections });
          showToast(`Connections: ${!settings.connections ? 'ON' : 'OFF'}`, '⚡');
          break;
        case 'KeyT':
          handleUpdateSettings({ trails: !settings.trails });
          showToast(`Trails: ${!settings.trails ? 'ON' : 'OFF'}`, '💫');
          break;
        case 'KeyZ':
          handleUpdateSettings({ zoom: 1.0, panX: 0, panY: 0 });
          showToast('Zoom Reset: 100%', '🔍');
          break;
        case 'Digit1':
          handleUpdateSettings({ mode: 'attract' });
          break;
        case 'Digit2':
          handleUpdateSettings({ mode: 'repulse' });
          break;
        case 'Digit3':
          handleUpdateSettings({ mode: 'vortex' });
          break;
        case 'Digit4':
          handleUpdateSettings({ mode: 'flow' });
          break;
        case 'Digit5':
          handleUpdateSettings({ mode: 'blackhole' });
          break;
        case 'Digit6':
          handleUpdateSettings({ mode: 'galaxy' });
          break;
        case 'Digit7':
          handleUpdateSettings({ mode: 'explosion' });
          break;
        case 'Digit8':
          handleUpdateSettings({ mode: 'wave' });
          break;
        case 'Slash':
          if (e.shiftKey || e.key === '?') {
            setShowShortcuts((s) => !s);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings, handleResetSimulation, handleToggleFullscreen, handleUpdateSettings, showToast]);

  // Main Simulation Loop
  useEffect(() => {
    let animationFrameId: number;

    const renderLoop = (time: number) => {
      const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000);
      lastTimeRef.current = time;

      const physics = physicsRef.current;
      const renderer = rendererRef.current;
      const cursor = cursorRef.current;

      // Update Cursor Velocity
      if (cursor.prevX !== -1000 && dt > 0) {
        cursor.vx = (cursor.x - cursor.prevX) / (dt * 60);
        cursor.vy = (cursor.y - cursor.prevY) / (dt * 60);
        cursor.speed = Math.hypot(cursor.vx, cursor.vy);
      }
      cursor.prevX = cursor.x;
      cursor.prevY = cursor.y;

      let physicsTime = 0;
      let drawTime = 0;

      if (!isPaused && renderer) {
        // Physics Step
        const pStart = performance.now();
        physics.update(dt, settings, cursor);
        physicsTime = performance.now() - pStart;

        // Render Step
        const dStart = performance.now();
        renderer.clear(settings);
        renderer.render(
          physics.particles,
          physics.shockwaves,
          settings,
          cursor,
          physics.spatialGrid,
          time
        );
        drawTime = performance.now() - dStart;

        // FPS Calculation & Adaptive Performance
        const currentFps = Math.round(1 / Math.max(0.001, dt));
        fpsHistoryRef.current.push(currentFps);
        if (fpsHistoryRef.current.length > 30) fpsHistoryRef.current.shift();

        const avgFps = Math.round(
          fpsHistoryRef.current.reduce((a, b) => a + b, 0) / fpsHistoryRef.current.length
        );

        // Auto Performance Trigger
        if (settings.autoPerformance && !settings.performanceMode) {
          if (avgFps < 35) {
            lowFpsCountRef.current++;
            if (lowFpsCountRef.current > 120) {
              // Trigger performance mode
              handleUpdateSettings({
                performanceMode: true,
                particleCount: Math.max(800, Math.floor(settings.particleCount * 0.6)),
                glow: 25,
                connections: false,
              });
              showToast('Performance Mode enabled for smoother 60 FPS.', '⚡');
              lowFpsCountRef.current = 0;
            }
          } else {
            lowFpsCountRef.current = 0;
          }
        }

        // Periodically update UI stats
        if (time % 250 < 20) {
          setStats({
            fps: avgFps,
            particleCount: physics.particles.length,
            drawTime,
            physicsTime,
            activeShockwaves: physics.shockwaves.length,
            velocityAvg: cursor.speed,
          });
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    animFrameIdRef.current = animationFrameId;

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isPaused, settings, handleUpdateSettings, showToast]);

  // Pointer & Touch Interaction Handlers
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hasInteracted) setHasInteracted(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const cursor = cursorRef.current;

    cursor.x = e.clientX - rect.left;
    cursor.y = e.clientY - rect.top;
    cursor.isInside = true;
    cursor.lastActiveTime = Date.now();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hasInteracted) setHasInteracted(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const cursor = cursorRef.current;
    cursor.x = e.clientX - rect.left;
    cursor.y = e.clientY - rect.top;
    cursor.isDown = true;
    cursor.isInside = true;

    // Trigger Shockwave & Audio Pulse
    const isExplosion = settings.mode === 'explosion';
    physicsRef.current.addShockwave(cursor.x, cursor.y, settings, isExplosion ? 'explosion' : 'pulse');
    audioManager.playPulse(isExplosion ? 240 : 180, isExplosion);
  };

  const handlePointerUp = () => {
    cursorRef.current.isDown = false;
  };

  const handlePointerLeave = () => {
    const cursor = cursorRef.current;
    cursor.isInside = false;
    cursor.isDown = false;
    cursor.x = -1000;
    cursor.y = -1000;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setSettings((prev) => {
      const newZoom = Math.max(0.3, Math.min(3.0, Number((prev.zoom + delta).toFixed(2))));
      return { ...prev, zoom: newZoom };
    });
  };

  return (
    <main
      id="particle-universe-root"
      className="relative w-screen h-screen overflow-hidden bg-[#05060a] select-none touch-none"
    >
      {/* Simulation Interactive Canvas */}
      <canvas
        id="particle-canvas"
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onWheel={handleWheel}
        className={`absolute inset-0 w-full h-full block ${
          settings.customCursor ? 'cursor-none' : 'cursor-crosshair'
        }`}
      />

      {/* Floating Header UI */}
      {!isUiHidden && (
        <Navbar
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          isPaused={isPaused}
          onTogglePause={() => setIsPaused((p) => !p)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          showPanel={showControls}
          onTogglePanel={() => setShowControls((s) => !s)}
          onOpenShortcuts={() => setShowShortcuts(true)}
          onCapture={handleCapture}
          onRandomize={handleRandomize}
          onReset={handleResetSimulation}
        />
      )}

      {/* Control Panel */}
      {showControls && !isUiHidden && (
        <ControlPanel
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onApplyPreset={handleApplyPreset}
          onClose={() => setShowControls(false)}
          onRandomize={handleRandomize}
          onResetSimulation={handleResetSimulation}
          onResetSettings={handleResetSettings}
          onCapture={handleCapture}
          onCopyConfig={handleCopyConfig}
        />
      )}

      {/* First-Time Gentle Interaction Prompt */}
      {!isUiHidden && <FirstTimeHint hasInteracted={hasInteracted} />}

      {/* Real-time Stats Overlay */}
      {!isUiHidden && <StatsOverlay stats={stats} settings={settings} />}

      {/* Paused Freeze-Frame Overlay */}
      <PauseOverlay
        isPaused={isPaused}
        onResume={() => setIsPaused(false)}
        onReset={handleResetSimulation}
        onOpenControls={() => {
          setIsPaused(false);
          setShowControls(true);
        }}
      />

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />

      {/* Toast Notification Container */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
}
