export type FlowerType =
  | 'TULIP'
  | 'DAISY'
  | 'SUNFLOWER'
  | 'ROSE'
  | 'CHERRY_BLOSSOM'
  | 'FANTASY_LOTUS'
  | 'LAVENDER'
  | 'COSMOS';

export type GestureType =
  | 'NONE'
  | 'POINTING'
  | 'OPEN_PALM'
  | 'BOTH_OPEN_PALMS'
  | 'FIST'
  | 'PINCH'
  | 'UNKNOWN';

export type TimeOfDay = 'MORNING' | 'DAY' | 'SUNSET' | 'NIGHT';

export type SensitivityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Point2D {
  x: number;
  y: number;
}

export interface Landmark3D {
  x: number;
  y: number;
  z: number;
}

export interface DetectedHand {
  handedness: 'Left' | 'Right';
  landmarks: Landmark3D[];
  indexTip: Point2D;
  palmCenter: Point2D;
  isIndexExtended: boolean;
  isOpenPalm: boolean;
  isFist: boolean;
  gesture: GestureType;
  confidence: number;
}

export interface FlowerPetal {
  angle: number;
  length: number;
  width: number;
  color: string;
  accentColor: string;
}

export interface FlowerLeaf {
  position: number; // 0 to 1 along stem
  side: -1 | 1;
  size: number;
  angle: number;
  curve: number;
}

export interface FlowerInstance {
  id: string;
  x: number;
  y: number;
  baseY: number; // Ground anchor for stem
  type: FlowerType;
  primaryColor: string;
  secondaryColor: string;
  centerColor: string;
  stemColor: string;
  scale: number;
  targetScale: number;
  rotation: number;
  swayPhase: number;
  swaySpeed: number;
  stemHeight: number;
  stemCurvature: number;
  leaves: FlowerLeaf[];
  petalCount: number;
  petals: FlowerPetal[];
  growthProgress: number; // 0 (seed) to 1 (full bloom)
  growthSpeed: number;
  state: 'GROWING' | 'BLOOMED' | 'DISSOLVING' | 'REMOVED';
  birthTime: number;
  dissolveProgress: number;
  glowIntensity: number;
  hoverReaction: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  maxLife: number;
  life: number;
  rotation: number;
  vRot: number;
  shape: 'CIRCLE' | 'PETAL' | 'SPARKLE' | 'SPORE';
}

export interface Butterfly {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  color: string;
  wingAngle: number;
  wingSpeed: number;
  size: number;
}

export interface AppSettings {
  showCameraPreview: boolean;
  showHandLandmarks: boolean;
  showFingerTrail: boolean;
  gestureSensitivity: SensitivityLevel;
  creationCooldown: number; // ms
  flowerDensity: number; // Max flowers (default 200, limit 300)
  particleEffects: boolean;
  ambientAnimation: boolean;
  flowerSway: boolean;
  timeOfDay: TimeOfDay;
  autoTimeOfDay: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  flowerStyleRandom: boolean;
  selectedFlowerType: FlowerType | 'RANDOM';
}

export interface GardenStats {
  flowerCount: number;
  bloomsCreated: number;
  gardensCleared: number;
  fps: number;
}
