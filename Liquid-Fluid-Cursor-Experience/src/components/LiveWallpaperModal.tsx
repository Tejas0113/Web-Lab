import React, { useState, useEffect, useRef } from 'react';
import {
  ColorPreset,
  ColorRGB,
  FluidConfig,
  LiveWallpaperSettings,
  WallpaperDuration,
  WallpaperFPS,
  WallpaperOrientation,
  WallpaperResolution,
} from '../types.ts';
import { COLOR_PRESETS, hexToRGB, rgbToHex } from '../config/colorPresets.ts';
import { DEFAULT_FLUID_CONFIG } from '../config/fluidConfig.ts';
import { FluidSimulation } from '../fluid/FluidSimulation.ts';
import { ExportProgress, WallpaperVideoRecorder } from '../utils/wallpaperExport.ts';
import { generateWebWallpaperZip } from '../utils/webWallpaperGenerator.ts';
import {
  X,
  Sparkles,
  Sliders,
  Film,
  Download,
  Eye,
  RotateCcw,
  Save,
  FolderDown,
  Monitor,
  Smartphone,
  Play,
  Pause,
  Zap,
  Layers,
  Palette,
  Check,
  HelpCircle,
  Clock,
  Gauge,
  Plus,
  Trash2,
  Tv,
  Apple,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

interface LiveWallpaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  simulation: FluidSimulation | null;
  config: FluidConfig;
  onChangeConfig: (newConfig: Partial<FluidConfig>) => void;
  currentPreset: ColorPreset;
  onSelectPreset: (preset: ColorPreset) => void;
  onEnterPreview: () => void;
}

const LOCAL_STORAGE_KEY = 'elc_user_saved_wallpaper_presets';

export const LiveWallpaperModal: React.FC<LiveWallpaperModalProps> = ({
  isOpen,
  onClose,
  simulation,
  config,
  onChangeConfig,
  currentPreset,
  onSelectPreset,
  onEnterPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'customize' | 'export' | 'devices'>('customize');
  const [activeDeviceTab, setActiveDeviceTab] = useState<'windows' | 'macos' | 'android' | 'ios'>('windows');

  // Wallpaper Settings State
  const [wallpaperSettings, setWallpaperSettings] = useState<LiveWallpaperSettings>({
    name: currentPreset.name || 'Obsidian Silk',
    presetId: currentPreset.id || 'elc-dark-luxury',
    colors: currentPreset.colors || [],
    customHexes: currentPreset.customHexes || currentPreset.colors.map(rgbToHex),
    animationSpeed: config.autonomousSpeed || 1.0,
    fluidIntensity: config.autonomousIntensity || 1.2,
    viscosity: config.velocityDissipation || 0.975,
    trailLength: config.densityDissipation || 0.982,
    vorticity: config.curl || 32,
    glow: config.bloomStrength || 0.26,
    backgroundDarkness: config.backgroundDarkness || 0.95,
    orientation: 'landscape',
    resolution: '1080p',
    duration: 15,
    fps: 60,
    autonomousMotion: true,
  });

  // Saved Presets state from LocalStorage
  const [savedPresets, setSavedPresets] = useState<{ name: string; settings: LiveWallpaperSettings }[]>([]);
  const [savedPresetName, setSavedPresetName] = useState<string>('');
  const [showSaveInput, setShowSaveInput] = useState<boolean>(false);

  // Video Export Recording State
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const videoRecorderRef = useRef<WallpaperVideoRecorder | null>(null);

  // Load saved presets on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setSavedPresets(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Unable to load saved presets from localStorage', e);
    }
  }, []);

  // Sync settings when modal opens or preset changes
  useEffect(() => {
    if (isOpen) {
      setWallpaperSettings((prev) => ({
        ...prev,
        presetId: currentPreset.id,
        name: currentPreset.name,
        colors: currentPreset.colors,
        customHexes: currentPreset.customHexes || currentPreset.colors.map(rgbToHex),
        vorticity: config.curl,
        trailLength: config.densityDissipation,
        viscosity: config.velocityDissipation,
        glow: config.bloomStrength,
        backgroundDarkness: config.backgroundDarkness,
        autonomousMotion: config.autonomousMotion ?? true,
      }));

      // Enable autonomous motion when opening the live wallpaper studio so user sees the live flow
      onChangeConfig({
        autonomousMotion: true,
        autonomousSpeed: wallpaperSettings.animationSpeed,
        autonomousIntensity: wallpaperSettings.fluidIntensity,
      });
    }
  }, [isOpen, currentPreset.id]);

  if (!isOpen) return null;

  const handleUpdateSetting = <K extends keyof LiveWallpaperSettings>(
    key: K,
    value: LiveWallpaperSettings[K]
  ) => {
    setWallpaperSettings((prev) => {
      const next = { ...prev, [key]: value };

      // Propagate immediate physics updates to the running simulation
      if (key === 'autonomousMotion') {
        onChangeConfig({ autonomousMotion: value as boolean });
      } else if (key === 'animationSpeed') {
        onChangeConfig({ autonomousSpeed: value as number });
      } else if (key === 'fluidIntensity') {
        onChangeConfig({ autonomousIntensity: value as number });
      } else if (key === 'vorticity') {
        onChangeConfig({ curl: value as number });
      } else if (key === 'trailLength') {
        onChangeConfig({ densityDissipation: value as number });
      } else if (key === 'viscosity') {
        onChangeConfig({ velocityDissipation: value as number });
      } else if (key === 'glow') {
        onChangeConfig({ bloomStrength: value as number });
      } else if (key === 'backgroundDarkness') {
        onChangeConfig({ backgroundDarkness: value as number });
      }

      return next;
    });
  };

  const handleSelectPresetInModal = (preset: ColorPreset) => {
    onSelectPreset(preset);
    const hexes = preset.customHexes || preset.colors.map(rgbToHex);
    setWallpaperSettings((prev) => ({
      ...prev,
      presetId: preset.id,
      name: preset.name,
      colors: preset.colors,
      customHexes: hexes,
      glow: preset.bloom ?? prev.glow,
      backgroundDarkness: preset.darkness ?? prev.backgroundDarkness,
    }));
  };

  const handleColorHexChange = (index: number, newHex: string) => {
    const newHexes = [...wallpaperSettings.customHexes];
    newHexes[index] = newHex;
    const newColors = newHexes.map(hexToRGB);

    setWallpaperSettings((prev) => ({
      ...prev,
      customHexes: newHexes,
      colors: newColors,
      presetId: 'custom',
    }));

    // Update simulation
    simulation?.setPreset({
      id: 'custom',
      name: 'Custom',
      subtitle: 'User defined palette',
      colors: newColors,
      accentHex: newHexes[0] || '#d946ef',
      description: 'Custom palette',
      customHexes: newHexes,
    });
  };

  const handleAddColor = () => {
    if (wallpaperSettings.customHexes.length >= 7) return;
    const defaultNewHex = '#38bdf8';
    const newHexes = [...wallpaperSettings.customHexes, defaultNewHex];
    const newColors = newHexes.map(hexToRGB);

    setWallpaperSettings((prev) => ({
      ...prev,
      customHexes: newHexes,
      colors: newColors,
      presetId: 'custom',
    }));

    simulation?.setPreset({
      id: 'custom',
      name: 'Custom',
      subtitle: 'User defined palette',
      colors: newColors,
      accentHex: newHexes[0],
      description: 'Custom palette',
      customHexes: newHexes,
    });
  };

  const handleRemoveColor = (index: number) => {
    if (wallpaperSettings.customHexes.length <= 2) return;
    const newHexes = wallpaperSettings.customHexes.filter((_, i) => i !== index);
    const newColors = newHexes.map(hexToRGB);

    setWallpaperSettings((prev) => ({
      ...prev,
      customHexes: newHexes,
      colors: newColors,
      presetId: 'custom',
    }));

    simulation?.setPreset({
      id: 'custom',
      name: 'Custom',
      subtitle: 'User defined palette',
      colors: newColors,
      accentHex: newHexes[0],
      description: 'Custom palette',
      customHexes: newHexes,
    });
  };

  const handleResetToWebsiteStyle = () => {
    onChangeConfig(DEFAULT_FLUID_CONFIG);
    const defaultPreset = COLOR_PRESETS[0];
    onSelectPreset(defaultPreset);
    setWallpaperSettings({
      name: defaultPreset.name,
      presetId: defaultPreset.id,
      colors: defaultPreset.colors,
      customHexes: defaultPreset.customHexes || defaultPreset.colors.map(rgbToHex),
      animationSpeed: 1.0,
      fluidIntensity: 1.2,
      viscosity: DEFAULT_FLUID_CONFIG.velocityDissipation,
      trailLength: DEFAULT_FLUID_CONFIG.densityDissipation,
      vorticity: DEFAULT_FLUID_CONFIG.curl,
      glow: DEFAULT_FLUID_CONFIG.bloomStrength,
      backgroundDarkness: DEFAULT_FLUID_CONFIG.backgroundDarkness,
      orientation: 'landscape',
      resolution: '1080p',
      duration: 15,
      fps: 60,
      autonomousMotion: true,
    });
  };

  const handleSavePreset = () => {
    if (!savedPresetName.trim()) return;
    const newPreset = {
      name: savedPresetName.trim(),
      settings: { ...wallpaperSettings, name: savedPresetName.trim() },
    };
    const updated = [...savedPresets, newPreset];
    setSavedPresets(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
    setSavedPresetName('');
    setShowSaveInput(false);
  };

  const handleLoadSavedPreset = (saved: LiveWallpaperSettings) => {
    setWallpaperSettings(saved);
    onChangeConfig({
      curl: saved.vorticity,
      densityDissipation: saved.trailLength,
      velocityDissipation: saved.viscosity,
      bloomStrength: saved.glow,
      backgroundDarkness: saved.backgroundDarkness,
      autonomousMotion: saved.autonomousMotion,
      autonomousSpeed: saved.animationSpeed,
      autonomousIntensity: saved.fluidIntensity,
    });

    const newColors = saved.customHexes.map(hexToRGB);
    simulation?.setPreset({
      id: 'custom-' + saved.name,
      name: saved.name,
      subtitle: 'Saved preset',
      colors: newColors,
      accentHex: saved.customHexes[0] || '#d946ef',
      description: 'Custom preset',
      customHexes: saved.customHexes,
    });
  };

  const handleDeleteSavedPreset = (index: number) => {
    const updated = savedPresets.filter((_, i) => i !== index);
    setSavedPresets(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  // Video Export Handler
  const handleExportVideo = async () => {
    if (!simulation) return;
    const canvas = simulation.getCanvas();
    if (!canvas) return;

    setIsExportingVideo(true);
    const recorder = new WallpaperVideoRecorder((progress) => {
      setExportProgress(progress);
      if (progress.state === 'completed' || progress.state === 'error') {
        setIsExportingVideo(false);
      }
    });

    videoRecorderRef.current = recorder;
    await recorder.recordCanvas(canvas, wallpaperSettings);
  };

  const handleCancelExport = () => {
    if (videoRecorderRef.current) {
      videoRecorderRef.current.abort();
      setIsExportingVideo(false);
      setExportProgress(null);
    }
  };

  // Web ZIP Wallpaper Export Handler
  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      const blob = await generateWebWallpaperZip(wallpaperSettings);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `liquid-live-wallpaper-${wallpaperSettings.name.toLowerCase().replace(/\s+/g, '-')}.zip`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsExportingZip(false);
      }, 1500);
    } catch (err) {
      console.error('Failed to generate ZIP', err);
      setIsExportingZip(false);
    }
  };

  return (
    <div
      id="live-wallpaper-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in pointer-events-auto"
    >
      <div
        id="live-wallpaper-modal-panel"
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl glass-panel border border-white/15 shadow-2xl bg-[#0d0d12]/95 text-white overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-lg text-white">Create Live Wallpaper</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-white/10 text-white/70 border border-white/10">
                  GPU WebGL2
                </span>
              </div>
              <p className="text-xs text-white/50">
                Configure autonomous motion, optics & export as MP4 video or interactive web wallpaper.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-modal-preview-quick"
              onClick={onEnterPreview}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium transition-all text-white/90 cursor-pointer"
              title="Preview fullscreen without UI"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>Preview</span>
            </button>

            <button
              id="btn-close-live-wallpaper-modal"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Header */}
        <div className="flex items-center justify-between px-6 border-b border-white/10 bg-black/20">
          <div className="flex items-center gap-2 -mb-px">
            <button
              id="tab-btn-customize"
              onClick={() => setActiveTab('customize')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-all cursor-pointer ${
                activeTab === 'customize'
                  ? 'border-fuchsia-400 text-white font-semibold'
                  : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>1. Customize & Colors</span>
            </button>

            <button
              id="tab-btn-export"
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-all cursor-pointer ${
                activeTab === 'export'
                  ? 'border-cyan-400 text-white font-semibold'
                  : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>2. Export Studio (Video & ZIP)</span>
            </button>

            <button
              id="tab-btn-devices"
              onClick={() => setActiveTab('devices')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-all cursor-pointer ${
                activeTab === 'devices'
                  ? 'border-amber-400 text-white font-semibold'
                  : 'border-transparent text-white/60 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-amber-400" />
              <span>3. Device Instructions</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              id="btn-reset-style"
              onClick={handleResetToWebsiteStyle}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono-code text-white/50 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Website Style</span>
            </button>
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* TAB 1: CUSTOMIZE & PHYSICS */}
          {activeTab === 'customize' && (
            <div className="space-y-6">
              {/* Autonomous Mode Toggle Hero Block */}
              <div
                id="autonomous-mode-card"
                className="p-4 rounded-xl glass-panel border border-white/10 bg-gradient-to-r from-fuchsia-950/30 via-purple-950/20 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-400 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Autonomous Motion Mode</h4>
                    <p className="text-xs text-white/60 leading-relaxed max-w-md">
                      Desktop and lock screen live wallpapers need continuous organic motion without mouse input.
                      Autonomous mode generates silky multi-harmonic flow paths automatically.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-xs font-mono-code text-white/60">
                    {wallpaperSettings.autonomousMotion ? 'ACTIVE' : 'OFF'}
                  </span>
                  <button
                    id="toggle-autonomous-motion"
                    onClick={() =>
                      handleUpdateSetting('autonomousMotion', !wallpaperSettings.autonomousMotion)
                    }
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                      wallpaperSettings.autonomousMotion ? 'bg-fuchsia-500 justify-end' : 'bg-white/20 justify-start'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-md transition-transform" />
                  </button>
                </div>
              </div>

              {/* Theme & Preset Palette Selector */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-mono-code uppercase tracking-wider text-white/70 flex items-center gap-2">
                    <Palette className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>Color Presets</span>
                  </label>

                  <div className="flex items-center gap-2">
                    {savedPresets.length > 0 && (
                      <span className="text-[11px] text-white/40 font-mono-code">
                        {savedPresets.length} saved
                      </span>
                    )}
                    <button
                      id="btn-toggle-save-preset"
                      onClick={() => setShowSaveInput(!showSaveInput)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-mono-code text-white/80 transition-all cursor-pointer"
                    >
                      <Save className="w-3 h-3 text-cyan-400" />
                      <span>Save Preset</span>
                    </button>
                  </div>
                </div>

                {/* Save Preset Input Bar */}
                {showSaveInput && (
                  <div className="mb-3 p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 animate-fade-in">
                    <input
                      type="text"
                      placeholder="Preset name (e.g. My Violet Aurora)..."
                      value={savedPresetName}
                      onChange={(e) => setSavedPresetName(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={handleSavePreset}
                      disabled={!savedPresetName.trim()}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black text-xs font-semibold transition-all cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setShowSaveInput(false)}
                      className="p-1.5 text-white/50 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Built-in Presets Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {COLOR_PRESETS.map((preset) => {
                    const isSelected = wallpaperSettings.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        id={`btn-preset-${preset.id}`}
                        onClick={() => handleSelectPresetInModal(preset)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                          isSelected
                            ? 'border-white/40 bg-white/15 shadow-lg'
                            : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-white truncate">{preset.name}</span>
                          {isSelected && <Check className="w-3 h-3 text-cyan-400" />}
                        </div>
                        {/* Swatches strip */}
                        <div className="flex items-center gap-1">
                          {preset.colors.slice(0, 5).map((col, idx) => (
                            <div
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-black/40"
                              style={{ backgroundColor: rgbToHex(col) }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Saved Custom Presets List */}
                {savedPresets.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <span className="text-[11px] font-mono-code text-white/50 block mb-2">
                      User Saved Presets:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {savedPresets.map((saved, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-xs text-white"
                        >
                          <button
                            onClick={() => handleLoadSavedPreset(saved.settings)}
                            className="hover:underline text-cyan-300 font-medium cursor-pointer"
                          >
                            {saved.name}
                          </button>
                          <button
                            onClick={() => handleDeleteSavedPreset(idx)}
                            className="p-0.5 text-white/40 hover:text-red-400 cursor-pointer ml-1"
                            title="Delete preset"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Color Palette Editor */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono-code uppercase tracking-wider text-white/70">
                    Active Fluid Colors ({wallpaperSettings.customHexes.length})
                  </label>
                  {wallpaperSettings.customHexes.length < 7 && (
                    <button
                      id="btn-add-palette-color"
                      onClick={handleAddColor}
                      className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-mono-code text-white/80 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Color</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {wallpaperSettings.customHexes.map((hex, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-1.5 rounded-xl bg-black/40 border border-white/10"
                    >
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => handleColorHexChange(idx, e.target.value)}
                        className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={hex.toUpperCase()}
                        onChange={(e) => handleColorHexChange(idx, e.target.value)}
                        className="w-16 bg-transparent text-xs font-mono-code text-white/90 border-0 focus:outline-none uppercase"
                      />
                      {wallpaperSettings.customHexes.length > 2 && (
                        <button
                          onClick={() => handleRemoveColor(idx)}
                          className="p-1 text-white/30 hover:text-red-400 transition-colors cursor-pointer"
                          title="Remove color"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Animation Speed */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Animation Speed</span>
                    <span className="font-mono-code text-fuchsia-400">{wallpaperSettings.animationSpeed.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="2.5"
                    step="0.05"
                    value={wallpaperSettings.animationSpeed}
                    onChange={(e) => handleUpdateSetting('animationSpeed', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-fuchsia-400"
                  />
                  <p className="text-[10px] text-white/40">Controls the tempo of autonomous fluid sweeps.</p>
                </div>

                {/* Fluid Intensity */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Fluid Intensity & Saturation</span>
                    <span className="font-mono-code text-fuchsia-400">{wallpaperSettings.fluidIntensity.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="2.5"
                    step="0.05"
                    value={wallpaperSettings.fluidIntensity}
                    onChange={(e) => handleUpdateSetting('fluidIntensity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-fuchsia-400"
                  />
                  <p className="text-[10px] text-white/40">Power and color vividness of fluid waves.</p>
                </div>

                {/* Viscosity */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Viscosity (Momentum Decay)</span>
                    <span className="font-mono-code text-cyan-400">{wallpaperSettings.viscosity.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.92"
                    max="0.99"
                    step="0.002"
                    value={wallpaperSettings.viscosity}
                    onChange={(e) => handleUpdateSetting('viscosity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <p className="text-[10px] text-white/40">Higher values allow momentum to coast smoothly.</p>
                </div>

                {/* Trail Length */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Trail Length (Dye Dissipation)</span>
                    <span className="font-mono-code text-cyan-400">{wallpaperSettings.trailLength.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.94"
                    max="0.995"
                    step="0.001"
                    value={wallpaperSettings.trailLength}
                    onChange={(e) => handleUpdateSetting('trailLength', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <p className="text-[10px] text-white/40">Controls how long silky ink ribbons linger on the surface.</p>
                </div>

                {/* Vorticity / Curl */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Vorticity (Micro-Curling Eddies)</span>
                    <span className="font-mono-code text-amber-400">{wallpaperSettings.vorticity.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={wallpaperSettings.vorticity}
                    onChange={(e) => handleUpdateSetting('vorticity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <p className="text-[10px] text-white/40">Adds intricate swirled vortices and turbulent eddies.</p>
                </div>

                {/* Glow & Bloom */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/80 font-medium">Luminous Glow (Bloom)</span>
                    <span className="font-mono-code text-amber-400">{(wallpaperSettings.glow * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="0.6"
                    step="0.02"
                    value={wallpaperSettings.glow}
                    onChange={(e) => handleUpdateSetting('glow', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <p className="text-[10px] text-white/40">Soft optical diffusion around glowing liquid edges.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPORT STUDIO */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              {/* Option A: Video Wallpaper (.mp4 / .webm) */}
              <div
                id="export-video-card"
                className="p-5 rounded-2xl glass-panel border border-white/15 bg-white/[0.02] space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                      <Film className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Video Wallpaper (.mp4 / .webm)</h3>
                      <p className="text-xs text-white/50">
                        Record and render a pristine looping fluid video file. Captures ONLY the canvas.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[11px] font-mono-code">
                    Universal Video
                  </span>
                </div>

                {/* Video Export Configuration */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                  {/* Resolution */}
                  <div>
                    <label className="text-[11px] font-mono-code text-white/60 block mb-1.5">
                      Resolution
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['1080p', '1440p', '4k'] as WallpaperResolution[]).map((res) => (
                        <button
                          key={res}
                          onClick={() => handleUpdateSetting('resolution', res)}
                          className={`py-1.5 rounded-lg text-xs font-mono-code border transition-all cursor-pointer ${
                            wallpaperSettings.resolution === res
                              ? 'bg-cyan-500 text-black font-bold border-cyan-400'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {res.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Orientation */}
                  <div>
                    <label className="text-[11px] font-mono-code text-white/60 block mb-1.5">
                      Orientation
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['landscape', 'portrait'] as WallpaperOrientation[]).map((ori) => (
                        <button
                          key={ori}
                          onClick={() => handleUpdateSetting('orientation', ori)}
                          className={`py-1.5 rounded-lg text-xs font-mono-code border capitalize transition-all cursor-pointer ${
                            wallpaperSettings.orientation === ori
                              ? 'bg-cyan-500 text-black font-bold border-cyan-400'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {ori === 'landscape' ? 'Desktop' : 'Phone'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="text-[11px] font-mono-code text-white/60 block mb-1.5">
                      Duration
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {([10, 15, 30, 60] as WallpaperDuration[]).map((dur) => (
                        <button
                          key={dur}
                          onClick={() => handleUpdateSetting('duration', dur)}
                          className={`py-1.5 rounded-lg text-xs font-mono-code border transition-all cursor-pointer ${
                            wallpaperSettings.duration === dur
                              ? 'bg-cyan-500 text-black font-bold border-cyan-400'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {dur}s
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* FPS */}
                  <div>
                    <label className="text-[11px] font-mono-code text-white/60 block mb-1.5">
                      Frame Rate
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([30, 60] as WallpaperFPS[]).map((fps) => (
                        <button
                          key={fps}
                          onClick={() => handleUpdateSetting('fps', fps)}
                          className={`py-1.5 rounded-lg text-xs font-mono-code border transition-all cursor-pointer ${
                            wallpaperSettings.fps === fps
                              ? 'bg-cyan-500 text-black font-bold border-cyan-400'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {fps} FPS
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Progress Bar while Exporting */}
                {exportProgress && isExportingVideo && (
                  <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-2 animate-fade-in">
                    <div className="flex justify-between items-center text-xs font-mono-code text-cyan-300">
                      <span>Recording canvas: {exportProgress.elapsedSeconds}s / {exportProgress.totalSeconds}s</span>
                      <span>{exportProgress.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 transition-all duration-200"
                        style={{ width: `${exportProgress.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-[11px] text-white/50">Capturing live GPU frames...</span>
                      <button
                        onClick={handleCancelExport}
                        className="text-[11px] font-mono-code text-red-400 hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Render Button */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-white/50 font-mono-code">
                    Format: {wallpaperSettings.resolution.toUpperCase()} • {wallpaperSettings.fps} FPS • {wallpaperSettings.duration}s Loop
                  </span>

                  <button
                    id="btn-start-video-export"
                    onClick={handleExportVideo}
                    disabled={isExportingVideo}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold text-xs transition-all shadow-lg cursor-pointer active:scale-95"
                  >
                    <Film className="w-4 h-4" />
                    <span>{isExportingVideo ? 'Rendering Video...' : 'Record & Download Video (.mp4)'}</span>
                  </button>
                </div>
              </div>

              {/* Option B: Web Live Wallpaper ZIP Package */}
              <div
                id="export-zip-card"
                className="p-5 rounded-2xl glass-panel border border-white/15 bg-white/[0.02] space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400">
                      <FolderDown className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Interactive Web Wallpaper Package (.zip)</h3>
                      <p className="text-xs text-white/50">
                        Self-contained HTML5/WebGL wallpaper ready for Wallpaper Engine, Lively Wallpaper, or Plash.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 text-[11px] font-mono-code">
                    Interactive 60 FPS
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white/70 space-y-1.5">
                  <p className="font-medium text-white/90">Package contents:</p>
                  <ul className="list-disc pl-5 space-y-1 text-white/60 text-[11px]">
                    <li><strong className="text-white/80">index.html</strong> — Standalone fluid engine with your exact colors, autonomous mode & speed.</li>
                    <li><strong className="text-white/80">project.json</strong> — Native Steam Wallpaper Engine profile descriptor.</li>
                    <li><strong className="text-white/80">LivelyProperties.json</strong> — Windows Lively Wallpaper descriptor.</li>
                    <li><strong className="text-white/80">README.md</strong> — Detailed setup guide for Windows, macOS & Linux.</li>
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-white/50 font-mono-code">
                    Zero dependencies • Works offline
                  </span>

                  <button
                    id="btn-download-web-wallpaper-zip"
                    onClick={handleExportZip}
                    disabled={isExportingZip}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-lg cursor-pointer active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isExportingZip ? 'Generating ZIP...' : 'Download Web Package (.zip)'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DEVICE INSTRUCTIONS */}
          {activeTab === 'devices' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Direct Installation Note</p>
                  <p className="text-white/70 leading-relaxed">
                    Standard web browsers cannot silently modify your operating system's desktop background without helper software.
                    Use our exported video or web package with the standard, free recommended tools below.
                  </p>
                </div>
              </div>

              {/* OS Tabs */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                {[
                  { id: 'windows', label: 'Windows (PC)', icon: Tv },
                  { id: 'macos', label: 'macOS (Mac)', icon: Apple },
                  { id: 'android', label: 'Android', icon: Smartphone },
                  { id: 'ios', label: 'iOS (iPhone)', icon: Smartphone },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeDeviceTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveDeviceTab(tab.id as any)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white/20 text-white font-semibold shadow-md'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Windows Guide */}
              {activeDeviceTab === 'windows' && (
                <div className="space-y-4 text-xs text-white/80 animate-fade-in">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-black flex items-center justify-center text-xs font-bold">1</span>
                      Option A: Lively Wallpaper (Free & Open Source — Recommended)
                    </h4>
                    <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                      <li>Download <strong>Lively Wallpaper</strong> free from the Microsoft Store or GitHub.</li>
                      <li>Extract the exported <strong>.zip</strong> package.</li>
                      <li>In Lively Wallpaper, click the <strong>"+" (Add Wallpaper)</strong> button.</li>
                      <li>Select the extracted <strong>index.html</strong> file or drag-and-drop the video file.</li>
                      <li>Enjoy 60 FPS interactive or autonomous liquid fluid background on your Windows desktop!</li>
                    </ol>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-black flex items-center justify-center text-xs font-bold">2</span>
                      Option B: Wallpaper Engine (Steam)
                    </h4>
                    <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                      <li>Launch <strong>Wallpaper Engine</strong> from Steam.</li>
                      <li>Click <strong>Wallpaper Editor</strong> in the bottom-left corner.</li>
                      <li>Select <strong>"Create Wallpaper"</strong> and browse to the extracted <strong>index.html</strong> or MP4 video.</li>
                      <li>Click Apply.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* macOS Guide */}
              {activeDeviceTab === 'macos' && (
                <div className="space-y-4 text-xs text-white/80 animate-fade-in">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-black flex items-center justify-center text-xs font-bold">1</span>
                      Option A: Plash (Free on Mac App Store — Interactive Web)
                    </h4>
                    <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                      <li>Install <strong>Plash</strong> (free on Mac App Store / GitHub by Sindre Sorhus).</li>
                      <li>Click the Plash menu bar icon → <strong>"Open Local File…"</strong>.</li>
                      <li>Select the extracted <strong>index.html</strong> from your ZIP package.</li>
                      <li>Enable <strong>"Interactive"</strong> mode if you want fluid reactions to cursor clicks!</li>
                    </ol>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-black flex items-center justify-center text-xs font-bold">2</span>
                      Option B: macOS Sonoma / Sequoia Video Wallpaper
                    </h4>
                    <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                      <li>Export a <strong>Video Wallpaper (.mp4)</strong> in 4K resolution.</li>
                      <li>Use tools like <strong>Aerial</strong> or custom screen savers to assign the video as your macOS desktop wallpaper.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* Android Guide */}
              {activeDeviceTab === 'android' && (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-white/80 animate-fade-in">
                  <h4 className="font-bold text-white text-sm">Android Wallpaper Setup</h4>
                  <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                    <li>Export a <strong>Portrait Video (.mp4)</strong> using our Export Studio.</li>
                    <li>Transfer the video to your Android device or download directly via mobile browser.</li>
                    <li>Open Google Play Store and install <strong>Video Live Wallpaper</strong> (or your Samsung / Xiaomi native video wallpaper picker).</li>
                    <li>Select the downloaded MP4 and set as Home Screen or Lock Screen.</li>
                  </ol>
                </div>
              )}

              {/* iOS Guide */}
              {activeDeviceTab === 'ios' && (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-white/80 animate-fade-in">
                  <h4 className="font-bold text-white text-sm">iPhone / iPad Lock Screen Setup</h4>
                  <ol className="list-decimal pl-6 space-y-1.5 text-white/70 text-xs">
                    <li>Export a <strong>Portrait 15-second Video (.mp4)</strong>.</li>
                    <li>Save the video to your iPhone Photos app.</li>
                    <li>Use a free converter app like <strong>intoLive</strong> or <strong>VideoToLive</strong> to convert the video to a <strong>Live Photo</strong>.</li>
                    <li>Open iPhone <strong>Settings → Wallpaper → Add New Wallpaper → Live Photo</strong>.</li>
                    <li>Enable the Live Photo motion switch for lock screen press-and-hold fluid animation.</li>
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-white/10 bg-black/30 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-white/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono-code">Fluid Engine Ready</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-modal-preview-footer"
              onClick={onEnterPreview}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>Enter Fullscreen Preview</span>
            </button>

            <button
              id="btn-modal-done"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white text-black font-semibold text-xs transition-all hover:bg-white/90 cursor-pointer shadow-lg active:scale-95"
            >
              Apply & Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
