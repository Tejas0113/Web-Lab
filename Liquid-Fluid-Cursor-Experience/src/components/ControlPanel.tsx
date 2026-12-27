import React, { useState } from 'react';
import { ColorPreset, FluidConfig } from '../types.ts';
import { COLOR_PRESETS } from '../config/colorPresets.ts';
import { DEFAULT_FLUID_CONFIG } from '../config/fluidConfig.ts';
import { FluidSimulation } from '../fluid/FluidSimulation.ts';
import {
  Sliders,
  X,
  RotateCcw,
  Sparkles,
  Zap,
  Activity,
  Layers,
  Palette,
  Eye,
  SlidersHorizontal,
  Flame,
  Wind,
} from 'lucide-react';

interface ControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  config: FluidConfig;
  onChangeConfig: (newConfig: Partial<FluidConfig>) => void;
  currentPreset: ColorPreset;
  onSelectPreset: (preset: ColorPreset) => void;
  simulation: FluidSimulation | null;
  fps: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  currentPreset,
  onSelectPreset,
  simulation,
  fps,
}) => {
  const [activeTab, setActiveTab] = useState<'physics' | 'optics' | 'cursor' | 'presets'>('physics');

  if (!isOpen) return null;

  const handleReset = () => {
    onChangeConfig(DEFAULT_FLUID_CONFIG);
  };

  const handleClear = () => {
    simulation?.clear();
  };

  const handlePulse = () => {
    simulation?.splatCenterWelcome();
  };

  return (
    <div
      id="dev-control-panel"
      className="fixed bottom-6 right-6 z-50 w-96 max-h-[85vh] flex flex-col rounded-2xl glass-panel text-white shadow-2xl border border-white/10 overflow-hidden transition-all duration-300 animate-in fade-in zoom-in-95"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-black/40">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="text-sm font-semibold tracking-wide uppercase font-mono-code text-white/90">
            Simulation Tuner
          </h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-mono-code">
            {fps} FPS
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="btn-close-controls"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            title="Close panel (or press D)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 bg-black/20 text-xs font-medium text-white/60">
        <button
          id="tab-physics"
          onClick={() => setActiveTab('physics')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'physics'
              ? 'text-white border-b-2 border-fuchsia-500 bg-white/5 font-semibold'
              : 'hover:text-white/80'
          }`}
        >
          <Wind className="w-3.5 h-3.5" />
          Physics
        </button>
        <button
          id="tab-optics"
          onClick={() => setActiveTab('optics')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'optics'
              ? 'text-white border-b-2 border-fuchsia-500 bg-white/5 font-semibold'
              : 'hover:text-white/80'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Optics
        </button>
        <button
          id="tab-cursor"
          onClick={() => setActiveTab('cursor')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'cursor'
              ? 'text-white border-b-2 border-fuchsia-500 bg-white/5 font-semibold'
              : 'hover:text-white/80'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Cursor
        </button>
        <button
          id="tab-presets"
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'presets'
              ? 'text-white border-b-2 border-fuchsia-500 bg-white/5 font-semibold'
              : 'hover:text-white/80'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          Palettes
        </button>
      </div>

      {/* Body Controls */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
        {activeTab === 'physics' && (
          <div className="space-y-4">
            {/* Density Dissipation */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Dye Viscous Trail (Dissipation)</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.densityDissipation.toFixed(3)}
                </span>
              </div>
              <input
                id="slider-density-dissipation"
                type="range"
                min="0.90"
                max="0.998"
                step="0.001"
                value={config.densityDissipation}
                onChange={(e) => onChangeConfig({ densityDissipation: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-white/40">
                Higher = longer silky fluid trails lingering like liquid ink
              </span>
            </div>

            {/* Vorticity / Curl */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Vorticity (Curl & Swirls)</span>
                <span className="font-mono-code text-fuchsia-400">{config.curl.toFixed(1)}</span>
              </div>
              <input
                id="slider-curl"
                type="range"
                min="0"
                max="60"
                step="1"
                value={config.curl}
                onChange={(e) => onChangeConfig({ curl: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-white/40">
                Creates micro-eddies and organic curls on direction change
              </span>
            </div>

            {/* Velocity Dissipation */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Fluid Momentum (Inertia)</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.velocityDissipation.toFixed(3)}
                </span>
              </div>
              <input
                id="slider-velocity-dissipation"
                type="range"
                min="0.90"
                max="0.99"
                step="0.002"
                value={config.velocityDissipation}
                onChange={(e) => onChangeConfig({ velocityDissipation: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Jacobi Pressure Iterations */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Pressure Iterations (Poisson Solver)</span>
                <span className="font-mono-code text-fuchsia-400">{config.pressureIterations}</span>
              </div>
              <input
                id="slider-pressure-iterations"
                type="range"
                min="10"
                max="45"
                step="1"
                value={config.pressureIterations}
                onChange={(e) => onChangeConfig({ pressureIterations: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Idle Motion */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Idle Ambient Breathing Drift</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.idleMotionStrength.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-idle-strength"
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={config.idleMotionStrength}
                onChange={(e) => onChangeConfig({ idleMotionStrength: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        )}

        {activeTab === 'optics' && (
          <div className="space-y-4">
            {/* Color Intensity */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Pigment Saturation & Glow</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.colorIntensity.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-color-intensity"
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={config.colorIntensity}
                onChange={(e) => onChangeConfig({ colorIntensity: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Bloom Diffusion */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Soft Edge Bloom Diffusion</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.bloomStrength.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-bloom"
                type="range"
                min="0"
                max="0.8"
                step="0.02"
                value={config.bloomStrength}
                onChange={(e) => onChangeConfig({ bloomStrength: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Specular Liquid Sheen */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Glossy Liquid Surface Sheen</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.specularSheen.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-specular"
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={config.specularSheen}
                onChange={(e) => onChangeConfig({ specularSheen: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Contrast Curve */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Optical Contrast</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.contrast.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-contrast"
                type="range"
                min="0.8"
                max="1.5"
                step="0.02"
                value={config.contrast}
                onChange={(e) => onChangeConfig({ contrast: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Background Obsidian Darkness */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Obsidian Base Darkness</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.backgroundDarkness.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-darkness"
                type="range"
                min="0.5"
                max="1.0"
                step="0.02"
                value={config.backgroundDarkness}
                onChange={(e) => onChangeConfig({ backgroundDarkness: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        )}

        {activeTab === 'cursor' && (
          <div className="space-y-4">
            {/* Splat Radius */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Cursor Pigment Radius</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.splatRadius.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-splat-radius"
                type="range"
                min="0.10"
                max="0.80"
                step="0.02"
                value={config.splatRadius}
                onChange={(e) => onChangeConfig({ splatRadius: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Splat Force */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Velocity Injection Force</span>
                <span className="font-mono-code text-fuchsia-400">
                  {Math.round(config.splatForce)}
                </span>
              </div>
              <input
                id="slider-splat-force"
                type="range"
                min="1000"
                max="10000"
                step="200"
                value={config.splatForce}
                onChange={(e) => onChangeConfig({ splatForce: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Pointer Smoothing */}
            <div>
              <div className="flex justify-between mb-1.5 text-white/80">
                <span>Pointer Damping / Smoothing</span>
                <span className="font-mono-code text-fuchsia-400">
                  {config.pointerSmoothing.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-pointer-smoothing"
                type="range"
                min="0.10"
                max="0.80"
                step="0.02"
                value={config.pointerSmoothing}
                onChange={(e) => onChangeConfig({ pointerSmoothing: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="space-y-2.5">
            <span className="text-[11px] text-white/50 uppercase tracking-wider font-mono-code block mb-1">
              Curated Pigment Palettes
            </span>
            {COLOR_PRESETS.map((preset) => {
              const isSelected = preset.id === currentPreset.id;
              return (
                <button
                  key={preset.id}
                  id={`btn-preset-select-${preset.id}`}
                  onClick={() => onSelectPreset(preset)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-fuchsia-500/80 bg-fuchsia-500/10'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white text-xs">{preset.name}</span>
                      {isSelected && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-fuchsia-500 text-white font-mono-code">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-white/50">{preset.subtitle}</div>
                  </div>
                  {/* Swatches */}
                  <div className="flex -space-x-1.5">
                    {preset.colors.slice(0, 4).map((c, i) => (
                      <div
                        key={i}
                        className="w-4 h-4 rounded-full border border-black/40 shadow-sm"
                        style={{
                          backgroundColor: `rgb(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)})`,
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-white/10 bg-black/40 flex items-center gap-2">
        <button
          id="btn-pulse-welcome"
          onClick={handlePulse}
          className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 text-white/90 font-medium transition-all flex items-center justify-center gap-1.5 text-xs"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Pulse Ripple
        </button>
        <button
          id="btn-clear-fluid"
          onClick={handleClear}
          className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 text-white/70 hover:text-white transition-all text-xs"
          title="Clear active dye"
        >
          Clear
        </button>
        <button
          id="btn-reset-fluid-config"
          onClick={handleReset}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 text-white/70 hover:text-white transition-all"
          title="Reset to default physics"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
