import { FluidConfig } from '../types.ts';

export const DEFAULT_FLUID_CONFIG: FluidConfig = {
  // Grid / Texture Resolutions (Balanced for sharp 60fps performance on Retina)
  simResolution: 256,
  dyeResolution: 1024,

  // Dissipation and Physics Decay (Tuned for silky, slow-moving viscous liquid)
  densityDissipation: 0.982, // Long luxurious dye persistence (0.982 keeps ink lingering like silk)
  velocityDissipation: 0.975, // Moderate velocity decay so momentum glides gracefully
  pressure: 0.8, // Incompressibility solver pressure factor
  pressureIterations: 26, // Number of Jacobi passes for smooth divergence-free velocity
  curl: 32.0, // Vorticity confinement strength to generate micro-eddies and organic curls
  splatRadius: 0.28, // Soft Gaussian radius for cursor pigment injection
  splatForce: 4800.0, // Smooth responsive velocity injection force

  // Color & Visual Look
  colorIntensity: 1.35, // Luminous pigment saturation
  brightness: 1.05, // Subtle exposure lift
  contrast: 1.08, // Dynamic range curve
  backgroundDarkness: 0.95, // Deep obsidian canvas base
  bloomStrength: 0.26, // Soft edge glow diffusion
  vibrancy: 1.2, // Color mixing richness

  // Interaction & Motion
  velocityScale: 1.2, // Velocity factor
  pointerSmoothing: 0.35, // Smooth interpolation (eliminates sharp jitter while feeling zero-lag)
  idleMotionStrength: 0.35, // Subtle procedural drift when untouched
  idleMotionSpeed: 0.45, // Gentle harmonic breathing current

  // Autonomous Motion for Live Wallpaper
  autonomousMotion: false, // Automatic organic flowing motion without mouse
  autonomousSpeed: 1.0, // Speed multiplier of autonomous curves
  autonomousIntensity: 1.0, // Force multiplier of autonomous splashes

  // Shading options
  dithering: true, // Smooth dithering to prevent color banding on dark monitors
  specularSheen: 0.35, // Pearlescent liquid surface reflection highlight
};
