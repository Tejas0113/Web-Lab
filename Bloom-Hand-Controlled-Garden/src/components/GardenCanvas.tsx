import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AppSettings, FlowerInstance, FlowerType, Point2D } from '../types';
import { audioManager } from '../utils/audio';
import { createFlowerInstance, getRandomFlowerType, renderFlower } from '../utils/flowerRenderer';
import { ParticleEngine } from '../utils/particleEngine';

interface GardenCanvasProps {
  settings: AppSettings;
  pointingPoint: Point2D | null;
  isClearingGarden: boolean;
  isDemoMode: boolean;
  onFlowerCountChange?: (count: number) => void;
  onTriggerManualClear?: () => void;
  triggerClearTimestamp: number;
}

export const GardenCanvas: React.FC<GardenCanvasProps> = ({
  settings,
  pointingPoint,
  isClearingGarden,
  isDemoMode,
  onFlowerCountChange,
  triggerClearTimestamp
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const flowersRef = useRef<FlowerInstance[]>([]);
  const particleEngineRef = useRef<ParticleEngine>(new ParticleEngine());

  const lastSpawnTimeRef = useRef<number>(0);
  const lastSpawnPosRef = useRef<Point2D>({ x: -999, y: -999 });
  const mousePosRef = useRef<Point2D | null>(null);
  const isMouseDownRef = useRef<boolean>(false);

  // Clearing shockwave effect state
  const clearAnimationRef = useRef<{
    active: boolean;
    progress: number;
    startTime: number;
    waves: { radius: number; maxRadius: number; alpha: number }[];
  }>({
    active: false,
    progress: 0,
    startTime: 0,
    waves: []
  });

  const [canvasDimensions, setCanvasDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  // Update canvas sizing with ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const { clientWidth, clientHeight } = container;
      const dpr = window.devicePixelRatio || 1;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = clientWidth * dpr;
        canvas.height = clientHeight * dpr;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(dpr, dpr);
        }
      }
      setCanvasDimensions({ width: clientWidth, height: clientHeight });
    };

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });

    resizeObserver.observe(container);
    updateSize();

    return () => resizeObserver.disconnect();
  }, []);

  /**
   * Spawn a new flower at target canvas coordinates
   */
  const spawnFlower = useCallback(
    (canvasX: number, canvasY: number) => {
      const { width, height } = canvasDimensions;
      if (canvasX < 20 || canvasX > width - 20 || canvasY < 50 || canvasY > height - 30) {
        return;
      }

      // Check max density limit (e.g. 200 or 300)
      const maxCount = settings.flowerDensity || 250;
      if (flowersRef.current.length >= maxCount) {
        // Find oldest active flower and mark it to dissolve
        const oldest = flowersRef.current.find((f) => f.state === 'BLOOMED');
        if (oldest) {
          oldest.state = 'DISSOLVING';
        }
      }

      const flowerType: FlowerType =
        settings.selectedFlowerType === 'RANDOM'
          ? getRandomFlowerType()
          : settings.selectedFlowerType;

      const newFlower = createFlowerInstance(canvasX, canvasY, height, flowerType);
      flowersRef.current.push(newFlower);

      // Trigger audio & particles
      audioManager.playSeedPlant(canvasX / width);
      if (settings.particleEffects) {
        particleEngineRef.current.emitBloomBurst(canvasX, canvasY, newFlower.primaryColor, 15);
      }

      onFlowerCountChange?.(flowersRef.current.filter((f) => f.state !== 'REMOVED').length);
    },
    [canvasDimensions, settings, onFlowerCountChange]
  );

  /**
   * Start garden clearing animation
   */
  const startClearGarden = useCallback(() => {
    if (flowersRef.current.length === 0) return;

    audioManager.playGardenClear();

    const { width, height } = canvasDimensions;
    clearAnimationRef.current = {
      active: true,
      progress: 0,
      startTime: performance.now(),
      waves: [
        { radius: 0, maxRadius: Math.max(width, height) * 0.9, alpha: 0.8 },
        { radius: 0, maxRadius: Math.max(width, height) * 0.7, alpha: 0.6 }
      ]
    };

    // Trigger dissolution for all flowers
    flowersRef.current.forEach((flower) => {
      if (flower.state !== 'REMOVED') {
        flower.state = 'DISSOLVING';
        if (settings.particleEffects) {
          particleEngineRef.current.emitFlowerDissolve(
            flower.x,
            flower.y,
            flower.primaryColor,
            flower.secondaryColor,
            settings.reducedMotion ? 10 : 25
          );
        }
      }
    });
  }, [canvasDimensions, settings]);

  // Handle external trigger for clearing (e.g. Both Palms or manual C key)
  useEffect(() => {
    if (isClearingGarden || triggerClearTimestamp > 0) {
      startClearGarden();
    }
  }, [isClearingGarden, triggerClearTimestamp, startClearGarden]);

  // Main Animation & Render Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const renderLoop = (currentTime: number) => {
      const dt = Math.max(0, Math.min(0.1, (currentTime - lastTime) / 1000));
      lastTime = currentTime;
      const timeInSec = currentTime / 1000;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const { width, height } = canvasDimensions;

      if (ctx && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        const isNight = settings.timeOfDay === 'NIGHT';

        // 1. Active pointer cursor position (either hand tracking or mouse demo)
        let activeCursor: Point2D | null = null;
        if (isDemoMode && mousePosRef.current) {
          activeCursor = mousePosRef.current;
        } else if (pointingPoint) {
          activeCursor = {
            x: pointingPoint.x * width,
            y: pointingPoint.y * height
          };
        }

        // 2. Update & Spawn flowers if pointing
        if (activeCursor && !clearAnimationRef.current.active) {
          const now = currentTime;
          const distMoved = Math.sqrt(
            Math.pow(activeCursor.x - lastSpawnPosRef.current.x, 2) +
            Math.pow(activeCursor.y - lastSpawnPosRef.current.y, 2)
          );

          const cooldown = settings.creationCooldown || 450;
          const shouldSpawn =
            (isDemoMode && isMouseDownRef.current && (now - lastSpawnTimeRef.current > cooldown || distMoved > 60)) ||
            (!isDemoMode && (now - lastSpawnTimeRef.current > cooldown || (distMoved > 45 && now - lastSpawnTimeRef.current > 200)));

          if (shouldSpawn) {
            spawnFlower(activeCursor.x, activeCursor.y);
            lastSpawnTimeRef.current = now;
            lastSpawnPosRef.current = { ...activeCursor };
          }

          // Emit finger trail
          if (settings.showFingerTrail && settings.particleEffects) {
            particleEngineRef.current.emitFingerTrail(
              activeCursor.x,
              activeCursor.y,
              isNight ? '#67E8F9' : '#F472B6'
            );
          }
        }

        // 4. Update Flowers Physics & Growth
        const flowers = flowersRef.current;
        for (let i = flowers.length - 1; i >= 0; i--) {
          const flower = flowers[i];

          // Growth progression
          if (flower.state === 'GROWING') {
            const growthRate = settings.reducedMotion ? 2.5 : flower.growthSpeed;
            flower.growthProgress += dt * growthRate;

            if (flower.growthProgress >= 1) {
              flower.growthProgress = 1;
              flower.state = 'BLOOMED';
              flower.scale = flower.targetScale;
              // Play full bloom harmonic chime
              audioManager.playBloomChime(i, flower.x / width);
            } else {
              flower.scale = flower.targetScale * Math.min(1, Math.max(0, flower.growthProgress * 1.2));
            }
          } else if (flower.state === 'DISSOLVING') {
            flower.dissolveProgress += dt * 0.9;
            if (flower.dissolveProgress >= 1) {
              flower.state = 'REMOVED';
              flowers.splice(i, 1);
              continue;
            }
          }

          // Proximity reaction to cursor
          if (activeCursor) {
            const dx = flower.x - activeCursor.x;
            const dy = flower.y - activeCursor.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 110) {
              const force = (1 - dist / 110);
              flower.hoverReaction = (dx > 0 ? 1 : -1) * force * 1.5;
            } else {
              flower.hoverReaction *= 0.9;
            }
          } else {
            flower.hoverReaction *= 0.9;
          }
        }

        // 5. Depth Sort Flowers (Flowers higher on screen / further back rendered first)
        const sortedFlowers = [...flowers].sort((a, b) => a.baseY - b.baseY);
        sortedFlowers.forEach((flower) => {
          renderFlower(ctx, flower, timeInSec, isNight);
        });

        // 6. Update & Render Particles
        if (settings.particleEffects) {
          particleEngineRef.current.updateAmbient(width, height, settings.timeOfDay);
          particleEngineRef.current.update(width, height, dt * 60);
          particleEngineRef.current.render(ctx, timeInSec, isNight);
        }

        // 7. Render Clearing Shockwaves
        if (clearAnimationRef.current.active) {
          const clearData = clearAnimationRef.current;
          const elapsed = Math.max(0, (currentTime - clearData.startTime) / 1000);
          clearData.progress = Math.min(1, Math.max(0, elapsed / 1.5));

          clearData.waves.forEach((w, idx) => {
            const waveProg = Math.min(1, Math.max(0, elapsed / (1.2 + idx * 0.3)));
            const currentRadius = Math.max(0, w.maxRadius * waveProg);
            const currentAlpha = Math.max(0, (1 - waveProg) * w.alpha);

            if (currentAlpha > 0 && currentRadius > 0.5) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(width / 2, height / 2, currentRadius, 0, Math.PI * 2);
              ctx.lineWidth = Math.max(0.1, 4 + (1 - waveProg) * 12);
              ctx.strokeStyle = `rgba(254, 240, 138, ${currentAlpha})`;
              ctx.stroke();

              // Secondary glow ring
              ctx.beginPath();
              ctx.arc(width / 2, height / 2, currentRadius, 0, Math.PI * 2);
              ctx.lineWidth = 20;
              ctx.strokeStyle = `rgba(244, 114, 182, ${currentAlpha * 0.3})`;
              ctx.stroke();
              ctx.restore();
            }
          });

          if (clearData.progress >= 1 && flowersRef.current.length === 0) {
            clearData.active = false;
            onFlowerCountChange?.(0);
          }
        }

        // 8. Render Glowing Cursor at Active Point
        if (activeCursor) {
          const cx = activeCursor.x;
          const cy = activeCursor.y;

          ctx.save();
          // Outer pulse
          const pulse = Math.sin(timeInSec * 6) * 4;
          const outerRad = Math.max(2, 18 + pulse);
          const outerGlowRad = Math.max(outerRad + 4, outerRad + 12);

          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, outerGlowRad);
          grad.addColorStop(0, isNight ? 'rgba(103, 232, 249, 0.9)' : 'rgba(244, 63, 94, 0.9)');
          grad.addColorStop(0.5, isNight ? 'rgba(56, 189, 248, 0.4)' : 'rgba(251, 113, 133, 0.4)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, outerGlowRad, 0, Math.PI * 2);
          ctx.fill();

          // Core Sparkle dot
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();

          // Subtle ring
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, outerRad, 0, Math.PI * 2);
          ctx.stroke();

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [canvasDimensions, settings, pointingPoint, isDemoMode, spawnFlower, onFlowerCountChange]);

  // Mouse & Touch events for Demo Mode
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    isMouseDownRef.current = true;
    mousePosRef.current = { x, y };

    if (isDemoMode) {
      spawnFlower(x, y);
      lastSpawnTimeRef.current = performance.now();
      lastSpawnPosRef.current = { x, y };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mousePosRef.current = { x, y };
  };

  const handlePointerUp = () => {
    isMouseDownRef.current = false;
  };

  const handlePointerLeave = () => {
    isMouseDownRef.current = false;
    if (isDemoMode) {
      mousePosRef.current = null;
    }
  };

  return (
    <div
      ref={containerRef}
      id="garden-canvas-container"
      className="absolute inset-0 w-full h-full overflow-hidden select-none touch-none cursor-crosshair"
    >
      <canvas
        ref={canvasRef}
        id="garden-main-canvas"
        className="w-full h-full block"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />
    </div>
  );
};
