import React from 'react';
import {
  Camera,
  Maximize,
  Minimize,
  MousePointer,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  Settings,
  HelpCircle,
  Trash2,
  Sparkles
} from 'lucide-react';
import { AppSettings, TimeOfDay } from '../types';
import { audioManager } from '../utils/audio';

interface TopNavProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  flowerCount: number;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onOpenSettings: () => void;
  onOpenTutorial: () => void;
  onManualClear: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  settings,
  onUpdateSettings,
  flowerCount,
  isDemoMode,
  onToggleDemoMode,
  onOpenSettings,
  onOpenTutorial,
  onManualClear,
  isFullscreen,
  onToggleFullscreen
}) => {
  const timeOfDayIcons: Record<TimeOfDay, React.ReactNode> = {
    MORNING: <Sunrise className="w-4 h-4 text-amber-300" />,
    DAY: <Sun className="w-4 h-4 text-amber-400" />,
    SUNSET: <Sunset className="w-4 h-4 text-orange-400" />,
    NIGHT: <Moon className="w-4 h-4 text-indigo-300" />
  };

  const cycleTimeOfDay = () => {
    audioManager.playClick();
    const sequence: TimeOfDay[] = ['MORNING', 'DAY', 'SUNSET', 'NIGHT'];
    const currentIdx = sequence.indexOf(settings.timeOfDay);
    const nextTime = sequence[(currentIdx + 1) % sequence.length];
    onUpdateSettings({ timeOfDay: nextTime, autoTimeOfDay: false });
  };

  const toggleSound = () => {
    audioManager.playClick();
    const newSound = !settings.soundEnabled;
    audioManager.setEnabled(newSound);
    onUpdateSettings({ soundEnabled: newSound });
  };

  return (
    <header
      id="bloom-top-nav"
      className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6 pointer-events-auto select-none"
    >
      {/* Brand & Subtitle */}
      <div className="flex items-center gap-3.5 bg-[#0A0A0A]/90 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-2xl">
        <div className="w-8 h-8 bg-[#FF3E00] flex items-center justify-center font-black text-black text-sm select-none">
          B
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xs sm:text-sm font-black tracking-[0.2em] text-[#F0F0F0] uppercase">
              BLOOM <span className="text-[#FF3E00]">/</span> STUDIO
            </h1>
            <span className="text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 font-mono font-bold bg-[#1A1A1A] text-[#FF3E00] border border-[#FF3E00]/40">
              VOL.01
            </span>
          </div>
          <p className="text-[9px] text-white/50 tracking-wider font-mono hidden md:block uppercase">
            CURATED SPATIAL BOTANY // HAND SYSTEM
          </p>
        </div>
      </div>

      {/* Center Flower Stats Pill */}
      <div className="hidden lg:flex items-center gap-2.5 bg-[#0A0A0A]/90 backdrop-blur-md border border-white/15 px-4 py-1.5 shadow-2xl text-xs font-mono">
        <span className="w-1.5 h-1.5 bg-[#FF3E00] inline-block animate-pulse"></span>
        <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">TELEMETRY</span>
        <span className="font-bold text-white text-xs">{flowerCount}</span>
        <span className="text-white/40">/ {settings.flowerDensity || 250} FLORA</span>
      </div>

      {/* Control Actions Bar */}
      <div className="flex items-center gap-1 bg-[#0A0A0A]/90 backdrop-blur-md border border-white/15 p-1 shadow-2xl text-slate-200">
        {/* Time of Day Switcher */}
        <button
          id="time-of-day-btn"
          onClick={cycleTimeOfDay}
          className="flex items-center gap-1.5 px-2.5 py-1.5 hover:bg-white/10 transition text-xs font-mono uppercase text-white/90 border border-transparent hover:border-white/15"
          title={`Atmosphere: ${settings.timeOfDay} (Click to switch)`}
        >
          {timeOfDayIcons[settings.timeOfDay]}
          <span className="hidden sm:inline text-[10px] tracking-widest">{settings.timeOfDay}</span>
        </button>

        {/* Demo / Camera Mode Toggle */}
        <button
          id="toggle-mode-btn"
          onClick={() => {
            audioManager.playClick();
            onToggleDemoMode();
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 transition text-xs font-mono uppercase ${
            isDemoMode
              ? 'bg-[#FF3E00] text-black font-bold border border-[#FF3E00]'
              : 'hover:bg-white/10 text-white/90 border border-transparent hover:border-white/15'
          }`}
          title={isDemoMode ? 'Switch to Camera Hand Tracking' : 'Switch to Mouse Demo Mode'}
        >
          {isDemoMode ? (
            <>
              <MousePointer className="w-3.5 h-3.5 text-black" />
              <span className="hidden sm:inline text-[10px] tracking-widest">MOUSE // DEMO</span>
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5 text-[#FF3E00]" />
              <span className="hidden sm:inline text-[10px] tracking-widest">VISION // ACTIVE</span>
            </>
          )}
        </button>

        <div className="h-4 w-[1px] bg-white/20 mx-1"></div>

        {/* Audio Toggle */}
        <button
          id="audio-toggle-btn"
          onClick={toggleSound}
          className={`p-2 transition border border-transparent hover:border-white/15 ${
            settings.soundEnabled
              ? 'text-[#FF3E00] hover:bg-white/10'
              : 'text-white/30 hover:bg-white/10'
          }`}
          title={settings.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Manual Clear Garden */}
        <button
          id="manual-clear-btn"
          onClick={() => {
            audioManager.playClick();
            onManualClear();
          }}
          className="p-2 text-white/70 hover:text-[#FF3E00] hover:bg-[#FF3E00]/10 border border-transparent hover:border-[#FF3E00]/30 transition"
          title="Clear Garden (HotKey: C)"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Tutorial / Help */}
        <button
          id="tutorial-open-btn"
          onClick={() => {
            audioManager.playClick();
            onOpenTutorial();
          }}
          className="p-2 text-white/70 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 transition"
          title="Gesture Guide"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen Toggle */}
        <button
          id="fullscreen-toggle-btn"
          onClick={() => {
            audioManager.playClick();
            onToggleFullscreen();
          }}
          className="p-2 text-white/70 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 transition"
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen (HotKey: F)'}
        >
          {isFullscreen ? (
            <Minimize className="w-3.5 h-3.5" />
          ) : (
            <Maximize className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Settings Button */}
        <button
          id="settings-open-btn"
          onClick={() => {
            audioManager.playClick();
            onOpenSettings();
          }}
          className="p-2 text-white/70 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 transition"
          title="Settings (HotKey: S)"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
