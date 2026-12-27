/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Sliders,
  Eye,
  Settings as SettingsIcon,
  RotateCcw,
  Shuffle,
  Camera,
  Copy,
  ChevronDown,
  ChevronUp,
  Flame,
  Globe,
  Waves,
  Zap,
  Check,
  Disc,
} from 'lucide-react';
import {
  InteractionMode,
  SimulationSettings,
  QualityTier,
  ParticleType,
  ColorPreset,
  BoundaryMode,
} from '../types';
import { PRESETS } from '../engine/presets';

interface ControlPanelProps {
  settings: SimulationSettings;
  onUpdateSettings: (newSettings: Partial<SimulationSettings>) => void;
  onApplyPreset: (presetId: string) => void;
  onClose: () => void;
  onRandomize: () => void;
  onResetSimulation: () => void;
  onResetSettings: () => void;
  onCapture: () => void;
  onCopyConfig: () => void;
}

const MODES: { id: InteractionMode; label: string; icon: string; desc: string }[] = [
  { id: 'attract', label: 'Attract', icon: '🧲', desc: 'Pull particles towards cursor' },
  { id: 'repulse', label: 'Repulse', icon: '💥', desc: 'Disperse particles away' },
  { id: 'vortex', label: 'Vortex', icon: '🌀', desc: 'Orbital spiraling maelstrom' },
  { id: 'flow', label: 'Flow', icon: '🌊', desc: 'Fluid velocity wake disturbance' },
  { id: 'blackhole', label: 'Black Hole', icon: '🕳️', desc: 'Singularity eating matter' },
  { id: 'galaxy', label: 'Galaxy', icon: '🌌', desc: 'Keplerian orbital rotation' },
  { id: 'explosion', label: 'Explosion', icon: '🔥', desc: 'Radial outward shockwave' },
  { id: 'wave', label: 'Wave', icon: '🌊', desc: 'Sinusoidal ripple displacement' },
  { id: 'magnet', label: 'Magnet', icon: '⚡', desc: 'Bipolar charge attraction/repulsion' },
  { id: 'paint', label: 'Paint', icon: '✨', desc: 'Draw radiant particle streams' },
];

const QUALITY_PRESETS: { tier: QualityTier; label: string; count: number }[] = [
  { tier: 'low', label: 'Low (500)', count: 500 },
  { tier: 'medium', label: 'Med (1.5k)', count: 1500 },
  { tier: 'high', label: 'High (3.5k)', count: 3500 },
  { tier: 'ultra', label: 'Ultra (7k)', count: 7000 },
];

const COLOR_PRESETS: { id: ColorPreset; label: string; color: string }[] = [
  { id: 'cosmic', label: 'Cosmic', color: '#818cf8' },
  { id: 'neon', label: 'Neon', color: '#06ffa5' },
  { id: 'ocean', label: 'Ocean', color: '#38bdf8' },
  { id: 'fire', label: 'Fire', color: '#f97316' },
  { id: 'aurora', label: 'Aurora', color: '#34d399' },
  { id: 'monochrome', label: 'Mono', color: '#e2e8f0' },
  { id: 'custom', label: 'Custom', color: '#ec4899' },
];

const PARTICLE_TYPES: { id: ParticleType; label: string }[] = [
  { id: 'stars', label: 'Stars' },
  { id: 'neon', label: 'Neon Glow' },
  { id: 'dust', label: 'Cosmic Dust' },
  { id: 'sparks', label: 'Sparks' },
  { id: 'galaxy', label: 'Galaxy' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'energy', label: 'Energy' },
];

type TabType = 'modes' | 'physics' | 'visuals' | 'system';

export const ControlPanel: React.FC<ControlPanelProps> = ({
  settings,
  onUpdateSettings,
  onApplyPreset,
  onClose,
  onRandomize,
  onResetSimulation,
  onResetSettings,
  onCapture,
  onCopyConfig,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('modes');
  const [activePresetId, setActivePresetId] = useState<string>('vortex');

  const handleSelectPreset = (id: string) => {
    setActivePresetId(id);
    onApplyPreset(id);
  };

  return (
    <div
      id="simulation-control-panel"
      className="fixed bottom-0 sm:bottom-auto sm:top-16 sm:right-5 z-40 w-full sm:w-[400px] md:w-[440px] max-h-[85vh] sm:max-h-[calc(100vh-5rem)] flex flex-col editorial-panel overflow-hidden"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#111111] bg-[#FDFBF7]">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-[#111111] text-[#FDFBF7] flex items-center justify-center font-serif text-xs font-bold">
            ✦
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-[#111111] font-serif uppercase">
              Curator Folio // Volume I
            </h2>
            <p className="text-[9px] text-[#666666] font-mono tracking-wider uppercase">
              Cosmic Manifold Parameters
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            id="panel-close-btn"
            onClick={onClose}
            className="p-1 editorial-button text-xs"
            title="Close Folio"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#111111] bg-[#F4F0E8] gap-1">
        {[
          { id: 'modes', label: 'Presets & Modes', icon: Sparkles, short: 'Presets' },
          { id: 'physics', label: 'Forces & Physics', icon: Flame, short: 'Forces' },
          { id: 'visuals', label: 'Visuals & Colors', icon: Eye, short: 'Visuals' },
          { id: 'system', label: 'System & Stats', icon: SettingsIcon, short: 'System' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-1 py-1.5 px-2 text-[10px] font-sans font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-1 transition-all border ${
                isActive
                  ? 'bg-[#111111] text-[#FDFBF7] border-[#111111]'
                  : 'bg-[#FDFBF7] text-[#444444] border-[#111111]/30 hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              <Icon size={12} />
              <span className="hidden sm:inline">{tab.short}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs text-[#222222] bg-[#FDFBF7]">
        {/* TAB 1: MODES & PRESETS */}
        {activeTab === 'modes' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* 1-Click Presets */}
            <div>
              <div className="flex justify-between items-baseline border-b border-[#111111] pb-1 mb-2.5">
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#555555]">
                  Chapter 01 // Curated Plates
                </span>
                <span className="editorial-badge !py-0 !px-1 text-[8px]">Presets</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset, idx) => {
                  const isCurrent = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      id={`preset-btn-${preset.id}`}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`p-2.5 text-left border transition-all flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] shadow-[2px_2px_0px_#000]'
                          : 'bg-[#FDFBF7] border-[#111111]/40 hover:border-[#111111] hover:bg-[#F4F0E8] text-[#111111]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1 w-full">
                        <span className="text-sm">{preset.icon}</span>
                        <span className={`text-[9px] font-mono ${isCurrent ? 'text-[#e0ded8]' : 'text-[#777777]'}`}>
                          0{idx + 1}
                        </span>
                      </div>
                      <div className={`font-serif font-bold text-xs ${isCurrent ? 'text-[#FDFBF7]' : 'text-[#111111]'}`}>
                        {preset.name}
                      </div>
                      <p className={`text-[10px] font-serif italic mt-0.5 line-clamp-1 leading-tight ${isCurrent ? 'text-[#cccccc]' : 'text-[#666666]'}`}>
                        {preset.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interaction Modes */}
            <div>
              <div className="flex justify-between items-baseline border-b border-[#111111] pb-1 mb-2.5">
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#555555]">
                  Chapter 02 // Force Field Apparatus
                </span>
                <span className="editorial-badge !py-0 !px-1 text-[8px]">Modes</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {MODES.map((m) => {
                  const isActive = settings.mode === m.id;
                  return (
                    <button
                      key={m.id}
                      id={`mode-select-${m.id}`}
                      onClick={() => onUpdateSettings({ mode: m.id })}
                      className={`px-3 py-2 text-left border transition-all flex items-center gap-2 ${
                        isActive
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-medium'
                          : 'bg-[#FDFBF7] border-[#111111]/30 hover:border-[#111111] text-[#222222] hover:bg-[#F4F0E8]'
                      }`}
                    >
                      <span className="text-sm">{m.icon}</span>
                      <div className="overflow-hidden">
                        <div className="font-serif font-bold text-xs truncate">{m.label}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FORCES & PHYSICS */}
        {activeTab === 'physics' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="border-b border-[#111111] pb-1 mb-2">
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#555555]">
                Vector Fields & Hydrodynamics
              </span>
            </div>

            {/* Gravity */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-serif font-bold text-[#111111]">Gravity Acceleration</span>
                <span className="font-mono text-[#111111] font-bold">{settings.gravity}</span>
              </div>
              <input
                id="slider-gravity"
                type="range"
                min="-100"
                max="100"
                value={settings.gravity}
                onChange={(e) => onUpdateSettings({ gravity: Number(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-[9px] font-mono text-[#666666] mt-1">
                <span>Float (-100)</span>
                <span>Zero (0)</span>
                <span>Fall (+100)</span>
              </div>
            </div>

            {/* Particle Speed Multiplier */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-serif font-bold text-[#111111]">Kinetic Velocity Rate</span>
                <span className="font-mono text-[#111111] font-bold">{settings.particleSpeed}%</span>
              </div>
              <input
                id="slider-speed"
                type="range"
                min="5"
                max="100"
                value={settings.particleSpeed}
                onChange={(e) => onUpdateSettings({ particleSpeed: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Turbulence & Flow Field */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-serif font-bold text-[#111111]">Simplex Curl Turbulence</span>
                <span className="font-mono text-[#111111] font-bold">{settings.turbulence}%</span>
              </div>
              <input
                id="slider-turbulence"
                type="range"
                min="0"
                max="100"
                value={settings.turbulence}
                onChange={(e) => onUpdateSettings({ turbulence: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Cursor Force & Radius */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Cursor Force</span>
                  <span className="font-mono text-[#111111]">{settings.cursorForce}%</span>
                </div>
                <input
                  id="slider-cursor-force"
                  type="range"
                  min="10"
                  max="100"
                  value={settings.cursorForce}
                  onChange={(e) => onUpdateSettings({ cursorForce: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Influence Radius</span>
                  <span className="font-mono text-[#111111]">{settings.cursorRadius}px</span>
                </div>
                <input
                  id="slider-cursor-radius"
                  type="range"
                  min="80"
                  max="600"
                  value={settings.cursorRadius}
                  onChange={(e) => onUpdateSettings({ cursorRadius: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            {/* Attraction / Repulsion Strength */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Attraction</span>
                  <span className="font-mono text-[#111111]">{settings.attractionStrength}%</span>
                </div>
                <input
                  id="slider-attraction"
                  type="range"
                  min="0"
                  max="100"
                  value={settings.attractionStrength}
                  onChange={(e) => onUpdateSettings({ attractionStrength: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Repulsion</span>
                  <span className="font-mono text-[#111111]">{settings.repulsionStrength}%</span>
                </div>
                <input
                  id="slider-repulsion"
                  type="range"
                  min="0"
                  max="100"
                  value={settings.repulsionStrength}
                  onChange={(e) => onUpdateSettings({ repulsionStrength: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            {/* Boundaries & Collisions */}
            <div className="pt-3 space-y-3 border-t border-[#111111]">
              <div>
                <label className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#555555] block mb-1.5">
                  Perimeter Boundary
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['wrap', 'bounce', 'open'] as BoundaryMode[]).map((mode) => (
                    <button
                      key={mode}
                      id={`boundary-btn-${mode}`}
                      onClick={() => onUpdateSettings({ boundaryMode: mode })}
                      className={`py-1.5 font-sans text-xs font-bold uppercase tracking-wider text-center border transition-all ${
                        settings.boundaryMode === mode
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111]'
                          : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 border border-[#111111]/30 bg-[#F4F0E8]">
                <div>
                  <div className="font-serif font-bold text-[#111111]">Particle Collisions</div>
                  <div className="text-[10px] text-[#666666] font-serif italic">Elastic kinetic spatial response</div>
                </div>
                <button
                  id="toggle-collisions"
                  onClick={() => onUpdateSettings({ collisions: !settings.collisions })}
                  className={`w-10 h-5 transition-colors relative flex items-center px-0.5 border border-[#111111] ${
                    settings.collisions ? 'bg-[#111111]' : 'bg-[#e2ded5]'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 bg-[#FDFBF7] border border-[#111111] transition-transform ${
                      settings.collisions ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VISUALS & COLORS */}
        {activeTab === 'visuals' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="border-b border-[#111111] pb-1 mb-2">
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#555555]">
                Chromatic Scales & Morphology
              </span>
            </div>

            {/* Color Presets */}
            <div>
              <label className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#555555] block mb-2">
                Color Palette
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {COLOR_PRESETS.map((preset) => {
                  const isActive = settings.colorPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      id={`color-preset-${preset.id}`}
                      onClick={() => onUpdateSettings({ colorPreset: preset.id })}
                      className={`p-2 border flex items-center gap-2 transition-all ${
                        isActive
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                          : 'bg-[#FDFBF7] border-[#111111]/30 text-[#333333] hover:border-[#111111]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 border border-[#111111] shrink-0"
                        style={{ backgroundColor: preset.color }}
                      />
                      <span className="font-serif text-xs truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              {settings.colorPreset === 'custom' && (
                <div className="mt-2.5 flex items-center gap-2 p-2 border border-[#111111] bg-[#F4F0E8]">
                  <input
                    id="custom-color-picker"
                    type="color"
                    value={settings.customColor}
                    onChange={(e) => onUpdateSettings({ customColor: e.target.value })}
                    className="w-7 h-7 border border-[#111111] bg-transparent cursor-pointer"
                  />
                  <span className="font-mono text-xs text-[#111111] font-bold">{settings.customColor}</span>
                </div>
              )}
            </div>

            {/* Particle Type Selection */}
            <div>
              <label className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#555555] block mb-2">
                Particle Archetype
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {PARTICLE_TYPES.map((pt) => {
                  const isActive = settings.particleType === pt.id;
                  return (
                    <button
                      key={pt.id}
                      id={`ptype-${pt.id}`}
                      onClick={() => onUpdateSettings({ particleType: pt.id })}
                      className={`py-1.5 px-2 text-center border font-serif text-xs transition-all ${
                        isActive
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                          : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {pt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Particle Size & Variation */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Point Caliber</span>
                  <span className="font-mono text-[#111111]">{settings.particleSize}px</span>
                </div>
                <input
                  id="slider-particle-size"
                  type="range"
                  min="0.8"
                  max="6.0"
                  step="0.2"
                  value={settings.particleSize}
                  onChange={(e) => onUpdateSettings({ particleSize: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Luminance Glow</span>
                  <span className="font-mono text-[#111111]">{settings.glow}%</span>
                </div>
                <input
                  id="slider-glow"
                  type="range"
                  min="0"
                  max="100"
                  value={settings.glow}
                  onChange={(e) => onUpdateSettings({ glow: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            {/* Motion Trails Toggle & Length */}
            <div className="p-2.5 border border-[#111111]/30 bg-[#F4F0E8] space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-serif font-bold text-[#111111]">Motion Trails</div>
                  <div className="text-[10px] text-[#666666] font-serif italic">Silky fading particle momentum</div>
                </div>
                <button
                  id="toggle-trails"
                  onClick={() => onUpdateSettings({ trails: !settings.trails })}
                  className={`w-10 h-5 transition-colors relative flex items-center px-0.5 border border-[#111111] ${
                    settings.trails ? 'bg-[#111111]' : 'bg-[#e2ded5]'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 bg-[#FDFBF7] border border-[#111111] transition-transform ${
                      settings.trails ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.trails && (
                <div>
                  <div className="flex justify-between items-center mb-1 text-[11px]">
                    <span className="text-[#555555] font-serif">Trail Persistence</span>
                    <span className="font-mono text-[#111111] font-bold">{settings.trailLength}%</span>
                  </div>
                  <input
                    id="slider-trail-length"
                    type="range"
                    min="10"
                    max="92"
                    value={settings.trailLength}
                    onChange={(e) => onUpdateSettings({ trailLength: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {/* Constellation Connections */}
            <div className="p-2.5 border border-[#111111]/30 bg-[#F4F0E8] space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-serif font-bold text-[#111111]">Constellation Lattice</div>
                  <div className="text-[10px] text-[#666666] font-serif italic">Geometric inter-particle threads</div>
                </div>
                <button
                  id="toggle-connections"
                  onClick={() => onUpdateSettings({ connections: !settings.connections })}
                  className={`w-10 h-5 transition-colors relative flex items-center px-0.5 border border-[#111111] ${
                    settings.connections ? 'bg-[#111111]' : 'bg-[#e2ded5]'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 bg-[#FDFBF7] border border-[#111111] transition-transform ${
                      settings.connections ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.connections && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="text-[10px] font-mono text-[#666666] block mb-1">Radius: {settings.connectionDistance}px</span>
                    <input
                      id="slider-conn-dist"
                      type="range"
                      min="30"
                      max="150"
                      value={settings.connectionDistance}
                      onChange={(e) => onUpdateSettings({ connectionDistance: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[#666666] block mb-1">Opacity: {settings.connectionOpacity}%</span>
                    <input
                      id="slider-conn-opacity"
                      type="range"
                      min="10"
                      max="100"
                      value={settings.connectionOpacity}
                      onChange={(e) => onUpdateSettings({ connectionOpacity: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2.5D Depth & Force Cursor Toggles */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                id="toggle-depth-effect"
                onClick={() => onUpdateSettings({ depthEffect: !settings.depthEffect })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.depthEffect
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                2.5D Depth Parallax
              </button>

              <button
                id="toggle-custom-cursor"
                onClick={() => onUpdateSettings({ customCursor: !settings.customCursor })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.customCursor
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                Field Sight Reticle
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM & PERFORMANCE */}
        {activeTab === 'system' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="border-b border-[#111111] pb-1 mb-2">
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#555555]">
                Apparatus Bench & Colophon
              </span>
            </div>

            {/* Quality Tier Selector */}
            <div>
              <label className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#555555] block mb-2">
                Corpus Density Tier
              </label>
              <div className="grid grid-cols-2 gap-1.5 mb-2">
                {QUALITY_PRESETS.map((q) => {
                  const isActive = settings.qualityTier === q.tier;
                  return (
                    <button
                      key={q.tier}
                      id={`quality-btn-${q.tier}`}
                      onClick={() =>
                        onUpdateSettings({
                          qualityTier: q.tier,
                          particleCount: q.count,
                        })
                      }
                      className={`p-2 text-left border font-serif text-xs transition-all ${
                        isActive
                          ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                          : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                      }`}
                    >
                      <div>{q.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Particle Count Slider */}
              <div className="pt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-serif font-bold text-[#111111]">Particle Count</span>
                  <span className="font-mono text-[#111111] font-bold">{settings.particleCount.toLocaleString()}</span>
                </div>
                <input
                  id="slider-particle-count"
                  type="range"
                  min="300"
                  max="8000"
                  step="100"
                  value={settings.particleCount}
                  onChange={(e) => onUpdateSettings({ particleCount: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            {/* Audio Controls */}
            <div className="p-3 border border-[#111111]/30 bg-[#F4F0E8] space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-serif font-bold text-[#111111]">Web Audio Harmonics</div>
                  <div className="text-[10px] text-[#666666] font-serif italic">Procedural sine-wave synthesizers</div>
                </div>
                <button
                  id="toggle-audio"
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`w-10 h-5 transition-colors relative flex items-center px-0.5 border border-[#111111] ${
                    settings.soundEnabled ? 'bg-[#111111]' : 'bg-[#e2ded5]'
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 bg-[#FDFBF7] border border-[#111111] transition-transform ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.soundEnabled && (
                <div className="pt-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-serif text-[#333333]">Ambient Drone Resonator</span>
                    <input
                      type="checkbox"
                      checked={settings.ambientSound}
                      onChange={(e) => onUpdateSettings({ ambientSound: e.target.checked })}
                      className="rounded accent-black cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-[#666666] mb-1">
                      <span>Volume</span>
                      <span>{settings.masterVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.masterVolume}
                      onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Auto Performance & Stats HUD */}
            <div className="grid grid-cols-2 gap-2">
              <button
                id="toggle-auto-perf"
                onClick={() => onUpdateSettings({ autoPerformance: !settings.autoPerformance })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.autoPerformance
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                Adaptive FPS Scaler
              </button>

              <button
                id="toggle-stats-hud"
                onClick={() => onUpdateSettings({ showStats: !settings.showStats })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.showStats
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                Folio Stats HUD
              </button>
            </div>

            {/* Performance Mode & Reduced Motion */}
            <div className="grid grid-cols-2 gap-2">
              <button
                id="toggle-perf-mode"
                onClick={() => onUpdateSettings({ performanceMode: !settings.performanceMode })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.performanceMode
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                Low-Power Mode
              </button>

              <button
                id="toggle-reduced-motion"
                onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                className={`p-2 border text-center font-serif text-xs transition-all ${
                  settings.reducedMotion
                    ? 'bg-[#111111] text-[#FDFBF7] border-[#111111] font-bold'
                    : 'bg-[#FDFBF7] border-[#111111]/30 text-[#444444] hover:text-[#111111]'
                }`}
              >
                Reduced Motion
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Panel Bottom Actions Footer */}
      <div className="p-3 border-t-2 border-[#111111] bg-[#FDFBF7] grid grid-cols-4 gap-2">
        <button
          id="panel-btn-randomize"
          onClick={onRandomize}
          className="editorial-button py-2 flex items-center justify-center gap-1 text-[10px] font-sans font-bold uppercase tracking-wider"
          title="Randomize Parameters"
        >
          <Shuffle size={13} />
          <span className="hidden sm:inline">Random</span>
        </button>

        <button
          id="panel-btn-reset-sim"
          onClick={onResetSimulation}
          className="editorial-button py-2 flex items-center justify-center gap-1 text-[10px] font-sans font-bold uppercase tracking-wider"
          title="Reset Simulation (R)"
        >
          <RotateCcw size={13} />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          id="panel-btn-capture"
          onClick={onCapture}
          className="editorial-button py-2 flex items-center justify-center gap-1 text-[10px] font-sans font-bold uppercase tracking-wider"
          title="Archive High-Res Image"
        >
          <Camera size={13} />
          <span className="hidden sm:inline">Plate</span>
        </button>

        <button
          id="panel-btn-copy-config"
          onClick={onCopyConfig}
          className="editorial-button py-2 flex items-center justify-center gap-1 text-[10px] font-sans font-bold uppercase tracking-wider"
          title="Copy Configuration JSON"
        >
          <Copy size={13} />
          <span className="hidden sm:inline">JSON</span>
        </button>
      </div>
    </div>
  );
};
