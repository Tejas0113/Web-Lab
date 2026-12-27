import { DetectedHand, GestureType, Landmark3D, Point2D, SensitivityLevel } from '../types';

export const HAND_CONNECTIONS: [number, number][] = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm base
  [5, 9], [9, 13], [13, 17]
];

function dist3D(a: Landmark3D, b: Landmark3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function dist2D(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export class GestureRecognizer {
  private smoothedPoint: Point2D | null = null;
  private bothPalmsHoldStart: number | null = null;
  private bothPalmsTriggered: boolean = false;
  private lastFlowerCreatedTime: number = 0;
  private lastFlowerPos: Point2D = { x: -999, y: -999 };

  /**
   * Evaluates individual hand landmarks to classify finger state and posture
   */
  public analyzeHand(
    landmarks: Landmark3D[],
    handedness: 'Left' | 'Right' = 'Right',
    sensitivity: SensitivityLevel = 'MEDIUM'
  ): DetectedHand {
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const thumbMcp = landmarks[2];
    const indexMcp = landmarks[5];
    const indexPip = landmarks[6];
    const indexTip = landmarks[8];
    const middleMcp = landmarks[9];
    const middlePip = landmarks[10];
    const middleTip = landmarks[12];
    const ringMcp = landmarks[13];
    const ringPip = landmarks[14];
    const ringTip = landmarks[16];
    const pinkyMcp = landmarks[17];
    const pinkyPip = landmarks[18];
    const pinkyTip = landmarks[20];

    // Sensitivity thresholds
    const extensionRatio = sensitivity === 'HIGH' ? 1.15 : sensitivity === 'LOW' ? 1.35 : 1.25;

    // Finger extensions based on distance from wrist and MCP
    const indexDistWrist = dist3D(wrist, indexTip);
    const indexPipDistWrist = dist3D(wrist, indexPip);
    const isIndexExtended = indexDistWrist > indexPipDistWrist * extensionRatio;

    const middleDistWrist = dist3D(wrist, middleTip);
    const middlePipDistWrist = dist3D(wrist, middlePip);
    const isMiddleExtended = middleDistWrist > middlePipDistWrist * extensionRatio;

    const ringDistWrist = dist3D(wrist, ringTip);
    const ringPipDistWrist = dist3D(wrist, ringPip);
    const isRingExtended = ringDistWrist > ringPipDistWrist * extensionRatio;

    const pinkyDistWrist = dist3D(wrist, pinkyTip);
    const pinkyPipDistWrist = dist3D(wrist, pinkyPip);
    const isPinkyExtended = pinkyDistWrist > pinkyPipDistWrist * extensionRatio;

    const thumbDistMcp = dist3D(wrist, thumbTip);
    const thumbMcpDist = dist3D(wrist, thumbMcp);
    const isThumbExtended = thumbDistMcp > thumbMcpDist * 1.2;

    // Count extended non-thumb fingers
    const extendedFingers = [isIndexExtended, isMiddleExtended, isRingExtended, isPinkyExtended].filter(Boolean).length;

    // Palm center approximation (average of wrist, indexMcp, pinkyMcp)
    const palmCenter: Point2D = {
      x: (wrist.x + indexMcp.x + pinkyMcp.x) / 3,
      y: (wrist.y + indexMcp.y + pinkyMcp.y) / 3
    };

    // Index fingertip in normalized camera space (remember to mirror for display)
    const rawIndexTip: Point2D = {
      x: indexTip.x,
      y: indexTip.y
    };

    // Classify gesture
    let gesture: GestureType = 'UNKNOWN';
    let isFist = false;
    let isOpenPalm = false;

    if (extendedFingers === 0 && !isThumbExtended) {
      gesture = 'FIST';
      isFist = true;
    } else if (extendedFingers >= 3) {
      // 3 or 4 fingers extended = Open palm
      gesture = 'OPEN_PALM';
      isOpenPalm = true;
    } else if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      // Clean single index finger pointing
      gesture = 'POINTING';
    } else if (isIndexExtended && !isRingExtended && !isPinkyExtended && !isMiddleExtended) {
      gesture = 'POINTING';
    }

    return {
      handedness,
      landmarks,
      indexTip: rawIndexTip,
      palmCenter,
      isIndexExtended,
      isOpenPalm,
      isFist,
      gesture,
      confidence: 0.95
    };
  }

  /**
   * Applies Exponential Moving Average (EMA) coordinate smoothing
   */
  public smoothPoint(rawPoint: Point2D, alpha = 0.45): Point2D {
    if (!this.smoothedPoint) {
      this.smoothedPoint = { ...rawPoint };
      return this.smoothedPoint;
    }

    this.smoothedPoint = {
      x: this.smoothedPoint.x * (1 - alpha) + rawPoint.x * alpha,
      y: this.smoothedPoint.y * (1 - alpha) + rawPoint.y * alpha
    };

    return this.smoothedPoint;
  }

  public resetSmoothing() {
    this.smoothedPoint = null;
  }

  /**
   * Evaluates combined multi-hand state for garden interactions
   */
  public evaluateOverallGesture(
    hands: DetectedHand[],
    currentTime: number,
    requiredPalmHoldMs = 600
  ): {
    state: GestureType;
    isClearingGarden: boolean;
    clearingProgress: number; // 0 to 1
    pointingHand: DetectedHand | null;
    pointingPoint: Point2D | null;
  } {
    if (hands.length === 0) {
      this.bothPalmsHoldStart = null;
      this.bothPalmsTriggered = false;
      this.resetSmoothing();
      return {
        state: 'NONE',
        isClearingGarden: false,
        clearingProgress: 0,
        pointingHand: null,
        pointingPoint: null
      };
    }

    // Check for TWO OPEN PALMS
    const openPalmCount = hands.filter(h => h.isOpenPalm).length;
    if (hands.length >= 2 && openPalmCount >= 2) {
      if (!this.bothPalmsHoldStart) {
        this.bothPalmsHoldStart = currentTime;
      }

      const holdDuration = currentTime - this.bothPalmsHoldStart;
      const clearingProgress = Math.min(1, holdDuration / requiredPalmHoldMs);

      if (holdDuration >= requiredPalmHoldMs && !this.bothPalmsTriggered) {
        this.bothPalmsTriggered = true;
        return {
          state: 'BOTH_OPEN_PALMS',
          isClearingGarden: true,
          clearingProgress: 1,
          pointingHand: null,
          pointingPoint: null
        };
      }

      return {
        state: 'BOTH_OPEN_PALMS',
        isClearingGarden: false,
        clearingProgress,
        pointingHand: null,
        pointingPoint: null
      };
    } else {
      // Reset palm clear trigger if hands changed gesture or dropped
      if (openPalmCount < 2) {
        this.bothPalmsHoldStart = null;
        this.bothPalmsTriggered = false;
      }
    }

    // Check for Single or Dominant Pointing hand
    const pointingHands = hands.filter(h => h.gesture === 'POINTING');
    if (pointingHands.length > 0) {
      // Pick the primary pointing hand
      const activeHand = pointingHands[0];
      // Mirror x coordinate so pointing left on camera points left on canvas: (1 - x)
      const mirroredX = 1 - activeHand.indexTip.x;
      const rawNormalizedPoint: Point2D = {
        x: mirroredX,
        y: activeHand.indexTip.y
      };

      const smoothed = this.smoothPoint(rawNormalizedPoint, 0.4);

      return {
        state: 'POINTING',
        isClearingGarden: false,
        clearingProgress: 0,
        pointingHand: activeHand,
        pointingPoint: smoothed
      };
    }

    // Check for single open palm
    if (openPalmCount === 1) {
      return {
        state: 'OPEN_PALM',
        isClearingGarden: false,
        clearingProgress: 0,
        pointingHand: null,
        pointingPoint: null
      };
    }

    return {
      state: 'UNKNOWN',
      isClearingGarden: false,
      clearingProgress: 0,
      pointingHand: null,
      pointingPoint: null
    };
  }

  /**
   * Determines if a new flower should be created at current canvas coordinates
   */
  public shouldCreateFlower(
    currentPos: Point2D,
    currentTime: number,
    cooldownMs = 450,
    minDistancePx = 40
  ): boolean {
    const elapsed = currentTime - this.lastFlowerCreatedTime;
    const distanceMoved = dist2D(currentPos, this.lastFlowerPos);

    // If cooldown has elapsed or user has moved finger significantly to a new spot
    if (elapsed > cooldownMs || (distanceMoved > minDistancePx && elapsed > 200)) {
      this.lastFlowerCreatedTime = currentTime;
      this.lastFlowerPos = { ...currentPos };
      return true;
    }

    return false;
  }
}
