export interface FluidConfig {
  // Grid / Texture Resolutions
  simResolution: number; // e.g. 128, 256, 512
  dyeResolution: number; // e.g. 512, 1024, 2048

  // Dissipation and Physics Decay
  densityDissipation: number; // Dye dissipation (0.92 - 0.995, silky long trails)
  velocityDissipation: number; // Velocity dissipation (0.95 - 0.99)
  pressure: number; // Pressure multiplier (0.8)
  pressureIterations: number; // Jacobi iterations (20 - 40)
  curl: number; // Vorticity confinement strength (10 - 45)
  splatRadius: number; // Radius of interaction splat (0.15 - 0.45)
  splatForce: number; // Force multiplier of pointer movement (2000 - 8000)

  // Color & Visual Look
  colorIntensity: number; // Brightness / saturation multiplier
  brightness: number; // Global brightness adjustment
  contrast: number; // Color curve contrast
  backgroundDarkness: number; // 0 (pure black) to 1
  bloomStrength: number; // Subtle soft glow diffusion
  vibrancy: number; // Richness of intermediate tones

  // Interaction & Motion
  velocityScale: number; // Speed to force scaling
  pointerSmoothing: number; // Exponential smoothing on pointer coords (0.1 - 0.5)
  idleMotionStrength: number; // Procedural idle swirling currents
  idleMotionSpeed: number; // Speed of idle wave currents

  // Autonomous Motion for Live Wallpaper
  autonomousMotion: boolean; // Automatic organic flowing motion without mouse
  autonomousSpeed: number; // Speed multiplier of autonomous curves (0.2 - 3.0)
  autonomousIntensity: number; // Force multiplier of autonomous splashes (0.2 - 3.0)

  // Shading options
  dithering: boolean; // Prevent 8-bit banding on dark backgrounds
  specularSheen: number; // Silky fluid surface reflection highlights
}

export interface ColorRGB {
  r: number; // 0 - 1
  g: number; // 0 - 1
  b: number; // 0 - 1
}

export interface ColorPreset {
  id: string;
  name: string;
  subtitle: string;
  colors: ColorRGB[];
  description: string;
  accentHex: string;
  darkness?: number;
  bloom?: number;
  customHexes?: string[];
}

export interface PointerState {
  id: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  speed: number;
  down: boolean;
  moved: boolean;
  colorIndex: number;
  colorProgress: number;
  active: boolean;
}

export type WallpaperOrientation = 'landscape' | 'portrait' | 'square';
export type WallpaperResolution = '1080p' | '1440p' | '4k' | 'custom';
export type WallpaperDuration = 10 | 15 | 30 | 60;
export type WallpaperFPS = 30 | 60;

export interface LiveWallpaperSettings {
  name: string;
  presetId: string;
  colors: ColorRGB[];
  customHexes: string[];
  animationSpeed: number; // 0.2 - 2.5
  fluidIntensity: number; // 0.2 - 2.5
  viscosity: number; // velocity dissipation 0.90 - 0.99
  trailLength: number; // density dissipation 0.92 - 0.998
  vorticity: number; // curl 0 - 50
  glow: number; // bloom 0.0 - 0.8
  backgroundDarkness: number; // 0.5 - 1.0
  backgroundColorHex?: string;
  orientation: WallpaperOrientation;
  resolution: WallpaperResolution;
  duration: WallpaperDuration;
  fps: WallpaperFPS;
  autonomousMotion: boolean;
}

