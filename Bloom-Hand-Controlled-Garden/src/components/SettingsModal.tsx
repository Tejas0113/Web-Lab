import React from 'react';
import { X, Camera, Sparkles, Sliders, Volume2, ShieldCheck, Sun, Eye, Keyboard } from 'lucide-react';
import { AppSettings, FlowerType, SensitivityLevel, TimeOfDay } from '../types';
import { audioManager } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) => {
  if (!isOpen) return null;

  const flowerTypes: (FlowerType | 'RANDOM')[] = [
    'RANDOM',
    'TULIP',
    'DAISY',
    'SUNFLOWER',
    'ROSE',
    'CHERRY_BLOSSOM',
    'FANTASY_LOTUS',
    'LAVENDER',
    'COSMOS'
  ];

  return (
    <div
      id="settings-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in bg-spatial-grid"
      onClick={onClose}
    >
      <div
        id="settings-modal-card"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#121212] border border-white/15 p-6 sm:p-8 shadow-2xl text-[#F0F0F0] select-none space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#FF3E00] flex items-center justify-center text-black font-black text-xs">
              03
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.2em]">
                SYSTEM PARAMETERS // CONFIG
              </h2>
              <p className="text-[10px] text-white/50 font-mono uppercase tracking-wider">
                GESTURE SENSITIVITY & BOTANICAL ATTRIBUTES
              </p>
            </div>
          </div>
          <button
            id="settings-close-btn"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            className="p-2 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Camera & Hand Tracking */}
        <div className="space-y-3 font-mono">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF3E00] flex items-center gap-1.5">
            <span>[01]</span> CAMERA & VISION SENSITIVITY
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 hover:border-white/20 transition cursor-pointer">
              <span className="text-[11px] font-medium uppercase tracking-wider">OPTICAL PREVIEW</span>
              <input
                id="setting-camera-preview-toggle"
                type="checkbox"
                checked={settings.showCameraPreview}
                onChange={(e) => onUpdateSettings({ showCameraPreview: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 hover:border-white/20 transition cursor-pointer">
              <span className="text-[11px] font-medium uppercase tracking-wider">LANDMARK SKELETON</span>
              <input
                id="setting-landmarks-toggle"
                type="checkbox"
                checked={settings.showHandLandmarks}
                onChange={(e) => onUpdateSettings({ showHandLandmarks: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>
          </div>

          {/* Sensitivity */}
          <div className="p-3.5 bg-[#181818] border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase">
              <span className="text-white/60">GESTURE SENSITIVITY LEVEL</span>
              <span className="text-[#FF3E00] font-bold">[{settings.gestureSensitivity}]</span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono">
              {(['LOW', 'MEDIUM', 'HIGH'] as SensitivityLevel[]).map((level) => (
                <button
                  key={level}
                  id={`sensitivity-${level.toLowerCase()}-btn`}
                  onClick={() => onUpdateSettings({ gestureSensitivity: level })}
                  className={`py-2 text-[10px] font-bold uppercase tracking-widest transition ${
                    settings.gestureSensitivity === level
                      ? 'bg-[#FF3E00] text-black'
                      : 'bg-[#222222] text-white/60 hover:text-white border border-white/10'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Visuals & Flower Styles */}
        <div className="space-y-3 font-mono">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF3E00] flex items-center gap-1.5">
            <span>[02]</span> BOTANICAL SPECIES SELECTOR
          </h3>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {flowerTypes.map((type) => (
              <button
                key={type}
                id={`flower-type-${type.toLowerCase()}-btn`}
                onClick={() => onUpdateSettings({ selectedFlowerType: type })}
                className={`py-2.5 px-2 text-[10px] font-bold uppercase tracking-wider transition text-center truncate ${
                  settings.selectedFlowerType === type
                    ? 'bg-[#FF3E00] text-black font-black'
                    : 'bg-[#181818] text-white/60 hover:text-white border border-white/10'
                }`}
              >
                {type === 'RANDOM'
                  ? 'ALL SPECIES'
                  : type.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 cursor-pointer">
              <span className="text-[10px] uppercase tracking-wider text-white/80">PARTICLE & POLLEN</span>
              <input
                id="setting-particles-toggle"
                type="checkbox"
                checked={settings.particleEffects}
                onChange={(e) => onUpdateSettings({ particleEffects: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 cursor-pointer">
              <span className="text-[10px] uppercase tracking-wider text-white/80">CURSOR FINGER TRAIL</span>
              <input
                id="setting-trail-toggle"
                type="checkbox"
                checked={settings.showFingerTrail}
                onChange={(e) => onUpdateSettings({ showFingerTrail: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 cursor-pointer">
              <span className="text-[10px] uppercase tracking-wider text-white/80">BREEZE & BOTANICAL SWAY</span>
              <input
                id="setting-sway-toggle"
                type="checkbox"
                checked={settings.flowerSway}
                onChange={(e) => onUpdateSettings({ flowerSway: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-[#181818] border border-white/10 cursor-pointer">
              <span className="text-[10px] uppercase tracking-wider text-white/80">REDUCED MOTION</span>
              <input
                id="setting-reduced-motion-toggle"
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* 3. Audio */}
        <div className="space-y-3 font-mono">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF3E00] flex items-center gap-1.5">
            <span>[03]</span> SYNTHESIS SOUND ENGINE
          </h3>
          <div className="p-3.5 bg-[#181818] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider">HARMONIC SOUND GENERATION</span>
              <input
                id="setting-sound-toggle"
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => {
                  audioManager.setEnabled(e.target.checked);
                  onUpdateSettings({ soundEnabled: e.target.checked });
                }}
                className="w-4 h-4 rounded-none accent-[#FF3E00] cursor-pointer"
              />
            </div>
            {settings.soundEnabled && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] text-white/40 uppercase">
                  <span>VOLUME LEVEL</span>
                  <span className="text-white font-mono">{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  id="setting-sound-volume-slider"
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={settings.soundVolume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    audioManager.setVolume(v);
                    onUpdateSettings({ soundVolume: v });
                  }}
                  className="w-full h-1 bg-[#222] rounded-none appearance-none cursor-pointer accent-[#FF3E00]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="p-3.5 bg-[#181818] border border-white/10 space-y-2 font-mono text-[10px] uppercase">
          <div className="text-white/40 tracking-widest font-bold">KEYBOARD INDEX</div>
          <div className="grid grid-cols-2 gap-2 text-white/70">
            <div><kbd className="px-1.5 py-0.5 bg-black border border-white/20 text-[#FF3E00] font-mono mr-1">F</kbd> FULLSCREEN</div>
            <div><kbd className="px-1.5 py-0.5 bg-black border border-white/20 text-[#FF3E00] font-mono mr-1">C</kbd> CLEAR GARDEN</div>
            <div><kbd className="px-1.5 py-0.5 bg-black border border-white/20 text-[#FF3E00] font-mono mr-1">D</kbd> TOGGLE DEMO</div>
            <div><kbd className="px-1.5 py-0.5 bg-black border border-white/20 text-[#FF3E00] font-mono mr-1">S</kbd> SETTINGS</div>
          </div>
        </div>

        {/* Close footer button */}
        <button
          id="settings-modal-done-btn"
          onClick={() => {
            audioManager.playClick();
            onClose();
          }}
          className="w-full py-4 bg-[#FF3E00] text-black text-[11px] font-black uppercase tracking-[0.25em] hover:bg-white transition shadow-lg cursor-pointer"
        >
          CONFIRM PARAMETERS & RESUME
        </button>
      </div>
    </div>
  );
};

