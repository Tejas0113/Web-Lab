import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { DetectedHand, Landmark3D, SensitivityLevel } from '../types';
import { GestureRecognizer } from './gestureRecognizer';

export type TrackerStatus =
  | 'UNINITIALIZED'
  | 'LOADING_MODEL'
  | 'REQUESTING_CAMERA'
  | 'RUNNING'
  | 'CAMERA_DENIED'
  | 'MODEL_ERROR'
  | 'STOPPED';

export interface HandTrackerCallbacks {
  onStatusChange?: (status: TrackerStatus, errorMsg?: string) => void;
  onHandsDetected?: (hands: DetectedHand[]) => void;
}

export class HandTrackerManager {
  private videoElement: HTMLVideoElement | null = null;
  private landmarker: HandLandmarker | null = null;
  private mediaStream: MediaStream | null = null;
  private animFrameId: number | null = null;
  private status: TrackerStatus = 'UNINITIALIZED';
  private gestureRecognizer = new GestureRecognizer();
  private sensitivity: SensitivityLevel = 'MEDIUM';
  private callbacks: HandTrackerCallbacks = {};
  private lastVideoTime = -1;
  private isProcessing = false;

  constructor(callbacks?: HandTrackerCallbacks) {
    if (callbacks) {
      this.callbacks = callbacks;
    }
  }

  public setSensitivity(sensitivity: SensitivityLevel) {
    this.sensitivity = sensitivity;
  }

  public getStatus(): TrackerStatus {
    return this.status;
  }

  private setStatus(status: TrackerStatus, errorMsg?: string) {
    this.status = status;
    this.callbacks.onStatusChange?.(status, errorMsg);
  }

  /**
   * Initializes the MediaPipe Vision WASM tasks and HandLandmarker model
   */
  public async initModel(): Promise<boolean> {
    if (this.landmarker) return true;

    try {
      this.setStatus('LOADING_MODEL');
      
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );

      this.landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.6
      });

      return true;
    } catch (err: unknown) {
      console.warn('GPU HandLandmarker failed, trying CPU fallback...', err);
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
        );
        this.landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU'
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        return true;
      } catch (fallbackErr: unknown) {
        console.error('HandLandmarker initialization completely failed:', fallbackErr);
        this.setStatus('MODEL_ERROR', 'Failed to load hand tracking model');
        return false;
      }
    }
  }

  /**
   * Starts camera capture and hand detection loop
   */
  public async startCamera(videoEl: HTMLVideoElement): Promise<boolean> {
    this.videoElement = videoEl;

    // First load model if not yet loaded
    if (!this.landmarker) {
      const modelReady = await this.initModel();
      if (!modelReady) return false;
    }

    try {
      this.setStatus('REQUESTING_CAMERA');

      // Request webcam with ideal resolution
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
          frameRate: { ideal: 30 }
        },
        audio: false
      });

      this.mediaStream = stream;
      this.videoElement.srcObject = stream;
      this.videoElement.playsInline = true;
      this.videoElement.muted = true;

      await new Promise<void>((resolve) => {
        if (!this.videoElement) return resolve();
        this.videoElement.onloadedmetadata = () => {
          this.videoElement?.play().then(() => resolve()).catch(() => resolve());
        };
      });

      this.setStatus('RUNNING');
      this.startDetectionLoop();
      return true;
    } catch (err: unknown) {
      console.error('Camera access error:', err);
      const isDenied = (err as Error)?.name === 'NotAllowedError' || (err as Error)?.name === 'PermissionDeniedError';
      this.setStatus(isDenied ? 'CAMERA_DENIED' : 'MODEL_ERROR', (err as Error)?.message || 'Camera access error');
      return false;
    }
  }

  private startDetectionLoop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }

    const processLoop = () => {
      if (this.status !== 'RUNNING') return;

      if (
        this.videoElement &&
        this.landmarker &&
        this.videoElement.readyState >= 2 &&
        !this.isProcessing
      ) {
        const currentTime = performance.now();
        if (this.videoElement.currentTime !== this.lastVideoTime) {
          this.lastVideoTime = this.videoElement.currentTime;
          this.isProcessing = true;

          try {
            const results = this.landmarker.detectForVideo(this.videoElement, currentTime);

            if (results && results.landmarks) {
              const detectedHands: DetectedHand[] = [];

              for (let i = 0; i < results.landmarks.length; i++) {
                const rawLandmarks = results.landmarks[i] as Landmark3D[];
                // Determine handedness if available
                let handednessLabel: 'Left' | 'Right' = 'Right';
                if (results.handedness && results.handedness[i] && results.handedness[i][0]) {
                  handednessLabel = (results.handedness[i][0].categoryName as 'Left' | 'Right') || 'Right';
                }

                const analyzed = this.gestureRecognizer.analyzeHand(
                  rawLandmarks,
                  handednessLabel,
                  this.sensitivity
                );
                detectedHands.push(analyzed);
              }

              this.callbacks.onHandsDetected?.(detectedHands);
            }
          } catch (e) {
            console.error('Detection frame error:', e);
          } finally {
            this.isProcessing = false;
          }
        }
      }

      this.animFrameId = requestAnimationFrame(processLoop);
    };

    this.animFrameId = requestAnimationFrame(processLoop);
  }

  public stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }

    this.setStatus('STOPPED');
  }
}
