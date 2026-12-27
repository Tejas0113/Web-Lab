import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CameraPreview } from './components/CameraPreview';
import { GardenCanvas } from './components/GardenCanvas';
import { GestureFeedback } from './components/GestureFeedback';
import { LandingHero } from './components/LandingHero';
import { PermissionDeniedModal } from './components/PermissionDeniedModal';
import { SettingsModal } from './components/SettingsModal';
import { TopNav } from './components/TopNav';
import { TutorialModal } from './components/TutorialModal';
import { AppSettings, DetectedHand, GestureType, Point2D } from './types';
import { audioManager } from './utils/audio';
import { GestureRecognizer } from './utils/gestureRecognizer';
import { HandTrackerManager, TrackerStatus } from './utils/handTracker';

export default function App() {
  // App Stage
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Settings
  const [settings, setSettings] = useState<AppSettings>({
    showCameraPreview: false,
    showHandLandmarks: true,
    showFingerTrail: true,
    gestureSensitivity: 'MEDIUM',
    creationCooldown: 450,
    flowerDensity: 200,
    particleEffects: true,
    ambientAnimation: true,
    flowerSway: true,
    timeOfDay: 'DAY',
    autoTimeOfDay: false,
    reducedMotion: false,
    soundEnabled: true,
    soundVolume: 0.5,
    flowerStyleRandom: true,
    selectedFlowerType: 'RANDOM'
  });

  // UI Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [isHUDHidden, setIsHUDHidden] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Live Tracking & Gestures State
  const [detectedHands, setDetectedHands] = useState<DetectedHand[]>([]);
  const [gestureState, setGestureState] = useState<GestureType>('NONE');
  const [pointingPoint, setPointingPoint] = useState<Point2D | null>(null);
  const [clearingProgress, setClearingProgress] = useState<number>(0);
  const [isClearingGarden, setIsClearingGarden] = useState<boolean>(false);
  const [triggerClearTimestamp, setTriggerClearTimestamp] = useState<number>(0);
  const [flowerCount, setFlowerCount] = useState<number>(0);
  const [cameraStatus, setCameraStatus] = useState<TrackerStatus>('UNINITIALIZED');

  // Video Ref
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackerManagerRef = useRef<HandTrackerManager | null>(null);
  const gestureRecognizerRef = useRef<GestureRecognizer>(new GestureRecognizer());

  // Initialize Tracker Manager on mount
  useEffect(() => {
    trackerManagerRef.current = new HandTrackerManager({
      onStatusChange: (status, errorMsg) => {
        setCameraStatus(status);
        if (status === 'CAMERA_DENIED' || status === 'MODEL_ERROR') {
          setPermissionError(errorMsg || 'Could not access camera device');
        }
      },
      onHandsDetected: (hands) => {
        setDetectedHands(hands);

        // Evaluate multi-hand gestures
        const now = performance.now();
        const evalResult = gestureRecognizerRef.current.evaluateOverallGesture(hands, now, 600);

        setGestureState(evalResult.state);
        setClearingProgress(evalResult.clearingProgress);
        setPointingPoint(evalResult.pointingPoint);

        if (evalResult.isClearingGarden) {
          setIsClearingGarden(true);
          setTriggerClearTimestamp(now);
          setTimeout(() => setIsClearingGarden(false), 1200);
        }
      }
    });

    return () => {
      trackerManagerRef.current?.stop();
    };
  }, []);

  // Update Sensitivity
  useEffect(() => {
    trackerManagerRef.current?.setSensitivity(settings.gestureSensitivity);
  }, [settings.gestureSensitivity]);

  // Start Camera
  const handleStartCamera = async () => {
    if (!videoRef.current || !trackerManagerRef.current) return;
    setHasStarted(true);
    setIsDemoMode(false);
    setPermissionError(null);

    const success = await trackerManagerRef.current.startCamera(videoRef.current);
    if (!success) {
      // Permission denied or model error will set permissionError via callback
    }
  };

  // Start Demo Mode
  const handleStartDemo = () => {
    setHasStarted(true);
    setIsDemoMode(true);
    setPermissionError(null);
    trackerManagerRef.current?.stop();
  };

  // Manual Trigger Clear
  const handleManualClear = useCallback(() => {
    setIsClearingGarden(true);
    setTriggerClearTimestamp(performance.now());
    setTimeout(() => setIsClearingGarden(false), 1200);
  }, []);

  // Toggle Fullscreen
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Update settings handler
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing inside an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleManualClear();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsDemoMode((prev) => {
          const next = !prev;
          if (next) {
            trackerManagerRef.current?.stop();
          } else if (videoRef.current) {
            trackerManagerRef.current?.startCamera(videoRef.current);
          }
          return next;
        });
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsSettingsOpen((prev) => !prev);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsHUDHidden((prev) => !prev);
      } else if (e.key === '?' || e.key === '/') {
        e.preventDefault();
        setIsTutorialOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsTutorialOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualClear]);

  return (
    <div id="bloom-app-root" className="relative w-screen h-screen overflow-hidden bg-[#0A0A0A] text-[#F0F0F0] select-none font-sans">
      {/* Full-Screen Direct Face Cam Video Element (Mirrored for Natural AR interaction) */}
      <video
        ref={videoRef}
        id="mediapipe-video-feed"
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 transition-opacity duration-700 pointer-events-none z-0 ${
          hasStarted && !isDemoMode && cameraStatus === 'RUNNING' ? 'opacity-100' : 'opacity-0'
        }`}
        playsInline
        autoPlay
        muted
      />

      {/* Demo Mode & Idle Canvas Backdrop */}
      {(!hasStarted || isDemoMode || cameraStatus !== 'RUNNING') && (
        <div className="absolute inset-0 bg-[#0A0A0A] bg-spatial-grid pointer-events-none z-0 opacity-80" />
      )}

      {/* Main Digital Bloom Canvas (Transparent AR Overlay directly over face cam) */}
      <div className="relative z-10 w-full h-full">
        <GardenCanvas
          settings={settings}
          pointingPoint={pointingPoint}
          isClearingGarden={isClearingGarden}
          isDemoMode={isDemoMode}
          onFlowerCountChange={setFlowerCount}
          triggerClearTimestamp={triggerClearTimestamp}
        />
      </div>

      {/* Landing Screen Hero (Shown before user starts experience) */}
      {!hasStarted && (
        <LandingHero
          onStartCamera={handleStartCamera}
          onStartDemo={handleStartDemo}
          isModelLoading={cameraStatus === 'LOADING_MODEL'}
        />
      )}

      {/* Active Garden HUD & Controls */}
      {hasStarted && !isHUDHidden && (
        <>
          <TopNav
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            flowerCount={flowerCount}
            isDemoMode={isDemoMode}
            onToggleDemoMode={() => {
              const next = !isDemoMode;
              setIsDemoMode(next);
              if (next) {
                trackerManagerRef.current?.stop();
              } else if (videoRef.current) {
                trackerManagerRef.current?.startCamera(videoRef.current);
              }
            }}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenTutorial={() => setIsTutorialOpen(true)}
            onManualClear={handleManualClear}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
          />

          <CameraPreview
            videoRef={videoRef}
            hands={detectedHands}
            showPreview={settings.showCameraPreview}
            showLandmarks={settings.showHandLandmarks}
            onTogglePreview={() =>
              setSettings((s) => ({ ...s, showCameraPreview: !s.showCameraPreview }))
            }
            onToggleLandmarks={() =>
              setSettings((s) => ({ ...s, showHandLandmarks: !s.showHandLandmarks }))
            }
            cameraStatus={cameraStatus}
            isDemoMode={isDemoMode}
          />

          <GestureFeedback
            gestureState={gestureState}
            clearingProgress={clearingProgress}
            isClearingGarden={isClearingGarden}
            handsCount={detectedHands.length}
            isDemoMode={isDemoMode}
          />
        </>
      )}

      {/* Permission Denied Recovery Modal */}
      <PermissionDeniedModal
        isOpen={!!permissionError}
        onRetry={handleStartCamera}
        onUseDemo={handleStartDemo}
        errorMsg={permissionError || undefined}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Tutorial / Help Modal */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />
    </div>
  );
}
