/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Particle, SimulationSettings, CursorState, Shockwave } from '../types';
import { SpatialGrid } from './spatialGrid';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 1920;
  private height = 1080;
  private dpr = 1;
  private neighborBuffer: number[] = [];
  private cursorPulsePhase = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
  }

  public resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
  }

  public clear(settings: SimulationSettings) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (settings.trails) {
      // Semi-transparent overlay to produce soft particle trails without memory leaks
      const fadeAlpha = Math.max(0.04, (100 - settings.trailLength) / 100);
      ctx.fillStyle = `rgba(5, 6, 10, ${fadeAlpha})`;
      ctx.fillRect(0, 0, this.width * this.dpr, this.height * this.dpr);
    } else {
      ctx.fillStyle = '#05060a';
      ctx.fillRect(0, 0, this.width * this.dpr, this.height * this.dpr);
    }

    ctx.restore();
  }

  public render(
    particles: Particle[],
    shockwaves: Shockwave[],
    settings: SimulationSettings,
    cursor: CursorState,
    spatialGrid: SpatialGrid,
    time: number
  ) {
    const ctx = this.ctx;
    const count = particles.length;

    this.cursorPulsePhase += 0.05;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Apply Camera Zoom and Pan
    if (settings.zoom !== 1 || settings.panX !== 0 || settings.panY !== 0) {
      ctx.translate(this.width / 2 + settings.panX, this.height / 2 + settings.panY);
      ctx.scale(settings.zoom, settings.zoom);
      ctx.translate(-this.width / 2, -this.height / 2);
    }

    // 1. Render Black Hole Center Singularities
    if (settings.mode === 'blackhole' && cursor.isInside) {
      this.renderBlackHoleEffect(cursor.x, cursor.y, time);
    }

    // 2. Render Particle-to-Particle Connections (Constellation Web)
    if (settings.connections && !settings.performanceMode) {
      this.renderConnections(particles, count, settings, spatialGrid);
    }

    // 3. Render Particles with Additive Glow
    ctx.globalCompositeOperation = 'lighter';

    const glowStrength = settings.performanceMode ? 0 : settings.glow / 100;
    const depthEffect = settings.depthEffect && !settings.performanceMode;

    for (let i = 0; i < count; i++) {
      const p = particles[i];

      // Depth calculations (2.5D)
      let displaySize = p.size;
      let alpha = p.alpha;

      if (depthEffect) {
        // z varies from -1 (far) to 1 (near)
        const depthScale = 0.65 + (p.z + 1) * 0.35; // 0.65 to 1.35
        displaySize *= depthScale;
        alpha *= (0.5 + (p.z + 1) * 0.3);
      }

      displaySize = Math.max(0.5, displaySize);
      alpha = Math.max(0.02, Math.min(1.0, alpha));

      // Draw particle dot or streak
      ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha})`;

      if (settings.trails && Math.hypot(p.x - p.px, p.y - p.py) > 1.5) {
        // Draw directional line streak connecting previous position
        ctx.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha * 0.8})`;
        ctx.lineWidth = displaySize;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else {
        // Draw circular particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, displaySize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft glow corona for prominent particles
      if (glowStrength > 0.1 && (displaySize > 1.8 || p.z > 0.3)) {
        const glowRadius = displaySize * (2.2 + glowStrength * 2.5);
        const glowGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        glowGrad.addColorStop(0, `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha * 0.4 * glowStrength})`);
        glowGrad.addColorStop(1, `rgba(${p.r}, ${p.g}, ${p.b}, 0)`);
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Render Shockwaves & Expanding Energy Pulses
    ctx.globalCompositeOperation = 'screen';
    for (let s = 0; s < shockwaves.length; s++) {
      const sw = shockwaves[s];
      const swGrad = ctx.createRadialGradient(sw.x, sw.y, Math.max(0, sw.radius - 20), sw.x, sw.y, sw.radius + 15);
      swGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      swGrad.addColorStop(0.7, `rgba(56, 189, 248, ${sw.opacity * 0.7})`);
      swGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');

      ctx.strokeStyle = swGrad;
      ctx.lineWidth = 3 + sw.opacity * 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Render Interactive Custom Force Cursor
    if (settings.customCursor && cursor.isInside) {
      this.renderInteractiveCursor(cursor, settings, time);
    }

    ctx.restore();
  }

  private renderConnections(
    particles: Particle[],
    count: number,
    settings: SimulationSettings,
    spatialGrid: SpatialGrid
  ) {
    const ctx = this.ctx;
    const maxDist = settings.connectionDistance;
    const maxDistSq = maxDist * maxDist;
    const baseOpacity = (settings.connectionOpacity / 100);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 0.8;

    // Check up to 1200 particles to keep 60 FPS performance smooth
    const step = count > 2000 ? 2 : 1;

    for (let i = 0; i < count; i += step) {
      const p = particles[i];
      const neighbors = spatialGrid.queryNeighbors(p.x, p.y, maxDist, this.neighborBuffer);
      let connectionsCount = 0;

      for (let n = 0; n < neighbors.length; n++) {
        const j = neighbors[n];
        if (j <= i) continue; // draw line once

        const other = particles[j];
        const dx = other.x - p.x;
        const dy = other.y - p.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / maxDist) * baseOpacity * Math.min(p.alpha, other.alpha);

          ctx.strokeStyle = `rgba(${(p.r + other.r) >> 1}, ${(p.g + other.g) >> 1}, ${(p.b + other.b) >> 1}, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();

          connectionsCount++;
          if (connectionsCount > 3) break; // Limit connections per node
        }
      }
    }
  }

  private renderBlackHoleEffect(x: number, y: number, time: number) {
    const ctx = this.ctx;

    // Accretion disk glow
    ctx.globalCompositeOperation = 'screen';
    const diskRadius = 110;
    const diskGrad = ctx.createRadialGradient(x, y, 15, x, y, diskRadius);
    diskGrad.addColorStop(0, 'rgba(255, 140, 0, 0.9)');
    diskGrad.addColorStop(0.3, 'rgba(255, 60, 120, 0.6)');
    diskGrad.addColorStop(0.7, 'rgba(120, 40, 255, 0.25)');
    diskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(x, y, diskRadius, 0, Math.PI * 2);
    ctx.fill();

    // Rotating accretion rays
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 0.002);
    for (let i = 0; i < 6; i++) {
      ctx.rotate((Math.PI * 2) / 6);
      ctx.strokeStyle = 'rgba(255, 200, 100, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(diskRadius * 0.8, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Event Horizon Shadow (Pure Black Core)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#05060a';
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();

    // Photon ring bright rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 18.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  private renderInteractiveCursor(
    cursor: CursorState,
    settings: SimulationSettings,
    time: number
  ) {
    const ctx = this.ctx;
    const { x, y } = cursor;
    const radius = settings.cursorRadius;
    const isDown = cursor.isDown;

    ctx.globalCompositeOperation = 'screen';

    // 1. Force field influence outer boundary ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Center dynamic cursor glyph based on active mode
    const pulse = Math.sin(this.cursorPulsePhase) * 3;
    const coreRadius = isDown ? 18 : 12;

    switch (settings.mode) {
      case 'attract': {
        // Inward magnetic rings
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, coreRadius + pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Inward arrows/ticks
        ctx.save();
        ctx.translate(x, y);
        for (let a = 0; a < 4; a++) {
          ctx.rotate(Math.PI / 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
          ctx.beginPath();
          ctx.moveTo(coreRadius + 14, 0);
          ctx.lineTo(coreRadius + 4, 0);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'repulse': {
        // Outward dispersal rings
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, coreRadius + pulse * 1.5, 0, Math.PI * 2);
        ctx.stroke();

        // Outward arrows/ticks
        ctx.save();
        ctx.translate(x, y);
        for (let a = 0; a < 4; a++) {
          ctx.rotate(Math.PI / 2);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
          ctx.beginPath();
          ctx.moveTo(coreRadius + 4, 0);
          ctx.lineTo(coreRadius + 14, 0);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'vortex': {
        // Rotating orbital spiral ring
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * 0.003);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, coreRadius + 6, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'flow': {
        // Directional velocity arrow
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, coreRadius, 0, Math.PI * 2);
        ctx.stroke();

        if (cursor.speed > 1) {
          const angle = Math.atan2(cursor.vy, cursor.vx);
          const len = Math.min(30, cursor.speed * 1.5);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.9)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(len, 0);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'explosion': {
        // Sparkle blast reticle
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, coreRadius + pulse * 2, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'wave': {
        // Concentric ripple rings
        for (let r = 1; r <= 3; r++) {
          const ringRad = ((time * 0.04 + r * 10) % 35) + 5;
          const alpha = 1 - ringRad / 40;
          ctx.strokeStyle = `rgba(129, 140, 248, ${alpha * 0.7})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, ringRad, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }

      default: {
        // Sleek minimalist glowing dot
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, coreRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Glowing center dot
    ctx.fillStyle = isDown ? '#ffffff' : 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(x, y, isDown ? 4 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
