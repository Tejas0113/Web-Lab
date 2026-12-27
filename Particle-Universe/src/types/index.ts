/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type InteractionMode =
  | 'attract'
  | 'repulse'
  | 'vortex'
  | 'flow'
  | 'blackhole'
  | 'galaxy'
  | 'explosion'
  | 'wave'
  | 'magnet'
  | 'paint';

export type BoundaryMode = 'wrap' | 'bounce' | 'open';

export type QualityTier = 'low' | 'medium' | 'high' | 'ultra';

export type ParticleType =
  | 'stars'
  | 'neon'
  | 'dust'
  | 'sparks'
  | 'galaxy'
  | 'fireflies'
  | 'energy';

export type ColorPreset =
  | 'cosmic'
  | 'neon'
  | 'ocean'
  | 'fire'
  | 'aurora'
  | 'monochrome'
  | 'custom';

export interface ColorStop {
  r: number;
  g: number;
  b: number;
}

export interface SimulationSettings {
  // Mode
  mode: InteractionMode;
  boundaryMode: BoundaryMode;
  particleType: ParticleType;
  colorPreset: ColorPreset;
  customColor: string;

  // Particle Properties
  particleCount: number;
  qualityTier: QualityTier;
  particleSize: number;
  sizeVariation: number; // 0 to 1
  particleMass: number;  // 0.5 to 5
  particleSpeed: number; // 0 to 100 multiplier

  // Physics & Forces
  gravity: number; // -100 to +100
  attractionStrength: number; // 0 to 100
  attractionRadius: number; // 50 to 1000
  repulsionStrength: number; // 0 to 100
  repulsionRadius: number; // 50 to 1000
  turbulence: number; // 0 to 100
  flowFieldStrength: number; // 0 to 100
  damping: number; // 0.85 to 0.999
  collisions: boolean;

  // Visual Effects
  trails: boolean;
  trailLength: number; // 1 to 99 (% fade retention)
  connections: boolean;
  connectionDistance: number; // 20 to 200
  connectionOpacity: number; // 0 to 100
  glow: number; // 0 to 100
  depthEffect: boolean;
  colorCycleSpeed: number; // 0 to 100

  // Camera & View
  zoom: number;
  panX: number;
  panY: number;

  // Interaction
  cursorForce: number; // 0 to 100
  cursorRadius: number; // 50 to 800
  mouseSensitivity: number; // 0.1 to 3
  customCursor: boolean;

  // Audio
  soundEnabled: boolean;
  ambientSound: boolean;
  masterVolume: number; // 0 to 100

  // Performance & Accessibility
  autoPerformance: boolean;
  performanceMode: boolean;
  showStats: boolean;
  reducedMotion: boolean;
}

export interface Shockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  speed: number;
  opacity: number;
  color: string;
  type: 'pulse' | 'explosion' | 'wave' | 'singularity';
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  px: number; // previous x for trails
  py: number; // previous y for trails
  mass: number;
  baseSize: number;
  size: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  baseAlpha: number;
  life: number;
  maxLife: number;
  z: number; // depth (-1 far to 1 near)
  orbitalAngle: number;
  orbitalRadius: number;
  orbitalSpeed: number;
  twinklePhase: number;
  twinkleSpeed: number;
  charge: number; // +1 or -1 for magnet mode
  hueOffset: number;
}

export interface PresetConfig {
  id: string;
  name: string;
  icon: string;
  description: string;
  subtitle: string;
  settings: Partial<SimulationSettings>;
}

export interface CursorState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  speed: number;
  isDown: boolean;
  isInside: boolean;
  lastActiveTime: number;
}

export interface EngineStats {
  fps: number;
  particleCount: number;
  drawTime: number;
  physicsTime: number;
  activeShockwaves: number;
  velocityAvg: number;
}
