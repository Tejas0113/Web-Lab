import { LiveWallpaperSettings } from '../types.ts';

export interface ExportProgress {
  progress: number; // 0 - 100
  elapsedSeconds: number;
  totalSeconds: number;
  state: 'preparing' | 'recording' | 'processing' | 'completed' | 'error';
  errorMessage?: string;
}

export class WallpaperVideoRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private timerId: number | null = null;
  private startTime: number = 0;
  private onProgressCallback?: (progress: ExportProgress) => void;
  private isAborted: boolean = false;

  constructor(onProgress?: (progress: ExportProgress) => void) {
    this.onProgressCallback = onProgress;
  }

  public async recordCanvas(
    canvas: HTMLCanvasElement,
    settings: LiveWallpaperSettings
  ): Promise<Blob | null> {
    this.isAborted = false;
    this.recordedChunks = [];

    // Check MediaRecorder and captureStream support
    if (typeof canvas.captureStream !== 'function') {
      this.onProgressCallback?.({
        progress: 0,
        elapsedSeconds: 0,
        totalSeconds: settings.duration,
        state: 'error',
        errorMessage: 'Canvas video capture is not supported in this browser.',
      });
      return null;
    }

    const fps = settings.fps || 60;
    const duration = settings.duration || 15;
    const stream = canvas.captureStream(fps);

    // Pick best available MIME format (prefer mp4, fallback webm)
    const mimeTypes = [
      'video/mp4;codecs=avc1.4d401f',
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];

    let selectedMimeType = '';
    for (const mime of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mime)) {
        selectedMimeType = mime;
        break;
      }
    }

    if (!selectedMimeType) {
      selectedMimeType = 'video/webm'; // fallback
    }

    const isMp4 = selectedMimeType.includes('mp4');
    const extension = isMp4 ? 'mp4' : 'webm';

    return new Promise((resolve) => {
      try {
        const recorderOptions: MediaRecorderOptions = {
          mimeType: selectedMimeType,
          videoBitsPerSecond: 16000000, // 16 Mbps for crisp fluid fidelity
        };

        const mediaRecorder = new MediaRecorder(stream, recorderOptions);
        this.mediaRecorder = mediaRecorder;

        mediaRecorder.ondataavailable = (event: BlobEvent) => {
          if (event.data && event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          if (this.timerId) {
            window.clearInterval(this.timerId);
            this.timerId = null;
          }

          if (this.isAborted) {
            resolve(null);
            return;
          }

          this.onProgressCallback?.({
            progress: 98,
            elapsedSeconds: duration,
            totalSeconds: duration,
            state: 'processing',
          });

          const blob = new Blob(this.recordedChunks, {
            type: selectedMimeType || 'video/webm',
          });

          // Trigger download
          const filename = `liquid-fluid-wallpaper-${settings.name.toLowerCase().replace(/\s+/g, '-')}-${settings.resolution}-${fps}fps.${extension}`;
          this.triggerDownload(blob, filename);

          this.onProgressCallback?.({
            progress: 100,
            elapsedSeconds: duration,
            totalSeconds: duration,
            state: 'completed',
          });

          resolve(blob);
        };

        mediaRecorder.onerror = (e) => {
          if (this.timerId) window.clearInterval(this.timerId);
          this.onProgressCallback?.({
            progress: 0,
            elapsedSeconds: 0,
            totalSeconds: duration,
            state: 'error',
            errorMessage: 'An error occurred during video recording.',
          });
          resolve(null);
        };

        // Start Recording
        this.startTime = Date.now();
        mediaRecorder.start(100); // 100ms timeslices

        this.onProgressCallback?.({
          progress: 0,
          elapsedSeconds: 0,
          totalSeconds: duration,
          state: 'recording',
        });

        // Interval to track progress
        this.timerId = window.setInterval(() => {
          if (this.isAborted) return;
          const elapsed = (Date.now() - this.startTime) / 1000;
          const progress = Math.min(Math.round((elapsed / duration) * 95), 95);

          this.onProgressCallback?.({
            progress,
            elapsedSeconds: Math.min(Math.round(elapsed), duration),
            totalSeconds: duration,
            state: 'recording',
          });

          if (elapsed >= duration) {
            if (this.timerId) {
              window.clearInterval(this.timerId);
              this.timerId = null;
            }
            if (mediaRecorder.state === 'recording') {
              mediaRecorder.stop();
            }
          }
        }, 200);
      } catch (err: any) {
        this.onProgressCallback?.({
          progress: 0,
          elapsedSeconds: 0,
          totalSeconds: duration,
          state: 'error',
          errorMessage: err?.message || 'Failed to start video recorder.',
        });
        resolve(null);
      }
    });
  }

  public abort(): void {
    this.isAborted = true;
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);
  }
}
