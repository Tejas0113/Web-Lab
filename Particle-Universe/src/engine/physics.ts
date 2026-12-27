/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Particle, SimulationSettings, CursorState, Shockwave } from '../types';
import { getCurlNoise, noise2D } from './noise';
import { SpatialGrid } from './spatialGrid';
import { getRandomColor, hexToRgb } from './palettes';

export class PhysicsEngine {
  public particles: Particle[] = [];
  public shockwaves: Shockwave[] = [];
  public spatialGrid: SpatialGrid;
  private width = 1920;
  private height = 1080;
  private time = 0;
  private neighborBuffer: number[] = [];
  private shockwaveIdCounter = 0;

  constructor() {
    this.spatialGrid = new SpatialGrid(80);
  }

  public setDimensions(width: number, height: number) {
    this.width = Math.max(10, width);
    this.height = Math.max(10, height);
    this.spatialGrid.setDimensions(this.width, this.height, 80);
  }

  public initParticles(settings: SimulationSettings) {
    const targetCount = settings.particleCount;
    this.particles = [];
    for (let i = 0; i < targetCount; i++) {
      this.particles.push(this.createParticle(settings, true));
    }
  }

  public resizeParticleCount(targetCount: number, settings: SimulationSettings) {
    const current = this.particles.length;
    if (targetCount > current) {
      for (let i = current; i < targetCount; i++) {
        this.particles.push(this.createParticle(settings, false));
      }
    } else if (targetCount < current) {
      this.particles.length = targetCount;
    }
  }

  public createParticle(settings: SimulationSettings, randomizeSpread = true): Particle {
    let x = Math.random() * this.width;
    let y = Math.random() * this.height;
    let vx = (Math.random() - 0.5) * 1.5;
    let vy = (Math.random() - 0.5) * 1.5;

    // Special layout for galaxy or supernova initial state
    if (settings.mode === 'galaxy' && randomizeSpread) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.pow(Math.random(), 0.6) * (Math.min(this.width, this.height) * 0.45);
      const spiralOffset = radius * 0.015;
      x = this.width / 2 + Math.cos(angle + spiralOffset) * radius;
      y = this.height / 2 + Math.sin(angle + spiralOffset) * radius;
      const speed = Math.sqrt(Math.max(10, radius)) * 0.25;
      vx = -Math.sin(angle) * speed;
      vy = Math.cos(angle) * speed;
    }

    const { r, g, b } = getRandomColor(settings.colorPreset, settings.customColor);
    const sizeVar = (Math.random() - 0.5) * 2 * settings.sizeVariation;
    const baseSize = Math.max(0.5, settings.particleSize * (1 + sizeVar));
    const z = (Math.random() - 0.5) * 2; // -1 to 1 depth

    return {
      x,
      y,
      vx,
      vy,
      px: x,
      py: y,
      mass: Math.max(0.2, settings.particleMass * (0.8 + Math.random() * 0.4)),
      baseSize,
      size: baseSize,
      r,
      g,
      b,
      alpha: 0.3 + Math.random() * 0.7,
      baseAlpha: 0.4 + Math.random() * 0.6,
      life: 0,
      maxLife: 300 + Math.random() * 600,
      z,
      orbitalAngle: Math.atan2(y - this.height / 2, x - this.width / 2),
      orbitalRadius: Math.hypot(x - this.width / 2, y - this.height / 2),
      orbitalSpeed: 0.005 + Math.random() * 0.015,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.05,
      charge: Math.random() > 0.5 ? 1 : -1,
      hueOffset: (Math.random() - 0.5) * 30,
    };
  }

  public addShockwave(x: number, y: number, settings: SimulationSettings, type: Shockwave['type'] = 'pulse') {
    const isExplosion = type === 'explosion';
    const shockwave: Shockwave = {
      id: ++this.shockwaveIdCounter,
      x,
      y,
      radius: 5,
      maxRadius: isExplosion ? 450 : 320,
      strength: (settings.cursorForce / 100) * (isExplosion ? 35 : 20),
      speed: isExplosion ? 14 : 9,
      opacity: 1.0,
      color: settings.customColor || '#38bdf8',
      type,
    };
    this.shockwaves.push(shockwave);

    // If explosion mode, also burst dynamic particles around the point
    if (isExplosion) {
      const burstCount = Math.min(60, Math.floor(settings.particleCount * 0.05));
      for (let i = 0; i < burstCount; i++) {
        const p = this.createParticle(settings, false);
        p.x = x + (Math.random() - 0.5) * 20;
        p.y = y + (Math.random() - 0.5) * 20;
        const angle = Math.random() * Math.PI * 2;
        const speed = (4 + Math.random() * 12) * (settings.particleSpeed / 50);
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.alpha = 1.0;
        p.size = p.baseSize * 1.5;
        this.particles.push(p);
      }
    }
  }

  public paintParticles(cursor: CursorState, settings: SimulationSettings) {
    if (!cursor.isDown && cursor.speed < 10) return;
    const count = cursor.isDown ? 4 : 2;
    for (let i = 0; i < count; i++) {
      if (this.particles.length > settings.particleCount + 200) {
        // reuse oldest
        const p = this.particles[Math.floor(Math.random() * 50)];
        p.x = cursor.x + (Math.random() - 0.5) * 15;
        p.y = cursor.y + (Math.random() - 0.5) * 15;
        p.vx = cursor.vx * 0.2 + (Math.random() - 0.5) * 3;
        p.vy = cursor.vy * 0.2 + (Math.random() - 0.5) * 3;
        p.alpha = 1.0;
      } else {
        const p = this.createParticle(settings, false);
        p.x = cursor.x + (Math.random() - 0.5) * 15;
        p.y = cursor.y + (Math.random() - 0.5) * 15;
        p.vx = cursor.vx * 0.2 + (Math.random() - 0.5) * 3;
        p.vy = cursor.vy * 0.2 + (Math.random() - 0.5) * 3;
        p.alpha = 1.0;
        this.particles.push(p);
      }
    }
  }

  public update(
    dt: number,
    settings: SimulationSettings,
    cursor: CursorState
  ) {
    this.time += dt * 1000;
    const count = this.particles.length;

    // Build spatial grid if collision or connections are on
    if (settings.collisions || settings.connections) {
      this.spatialGrid.build(this.particles, count);
    }

    const speedMultiplier = (settings.particleSpeed / 50);
    const gravityY = (settings.gravity / 100) * 0.35;
    const turbScale = (settings.turbulence / 100) * 0.6;
    const flowScale = (settings.flowFieldStrength / 100) * 0.8;
    const damping = Math.max(0.8, Math.min(0.999, settings.damping));
    const cursorForceNorm = (settings.cursorForce / 100) * settings.mouseSensitivity;
    const cursorRad = settings.cursorRadius;
    const cursorRadSq = cursorRad * cursorRad;

    // Update Shockwaves
    for (let sIdx = this.shockwaves.length - 1; sIdx >= 0; sIdx--) {
      const sw = this.shockwaves[sIdx];
      sw.radius += sw.speed * (dt * 60);
      sw.opacity = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.radius >= sw.maxRadius || sw.opacity <= 0) {
        this.shockwaves.splice(sIdx, 1);
      }
    }

    // Paint mode trigger
    if (settings.mode === 'paint' && cursor.isInside) {
      this.paintParticles(cursor, settings);
    }

    const centerX = this.width / 2;
    const centerY = this.height / 2;

    for (let i = 0; i < count; i++) {
      const p = this.particles[i];

      // Save previous position for silky trails
      p.px = p.x;
      p.py = p.y;

      let fx = 0;
      let fy = gravityY * p.mass;

      // 1. Procedural Turbulence & Curl Flow Field
      if (turbScale > 0.01 || flowScale > 0.01) {
        const curl = getCurlNoise(p.x, p.y, this.time);
        fx += curl.vx * (turbScale + flowScale * 0.5) * speedMultiplier;
        fy += curl.vy * (turbScale + flowScale * 0.5) * speedMultiplier;
      }

      // 2. Cursor Force Field Calculations
      if (cursor.isInside) {
        const dx = cursor.x - p.x;
        const dy = cursor.y - p.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 0.001;

        if (dist < cursorRad) {
          const proximity = 1 - dist / cursorRad; // 1 at center, 0 at boundary
          const smoothProximity = proximity * proximity * (3 - 2 * proximity); // Hermite smoothstep

          switch (settings.mode) {
            case 'attract': {
              const str = (settings.attractionStrength / 100) * cursorForceNorm * 1.5;
              const force = (str * smoothProximity) / (p.mass);
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
              break;
            }

            case 'repulse': {
              const str = (settings.repulsionStrength / 100) * cursorForceNorm * 2.2;
              const force = (str * smoothProximity) / (p.mass);
              fx -= (dx / dist) * force;
              fy -= (dy / dist) * force;
              break;
            }

            case 'vortex': {
              // Tangential vortex acceleration + slight inward suction
              const vortexStr = cursorForceNorm * 2.0;
              const perpX = -dy / dist;
              const perpY = dx / dist;
              fx += perpX * vortexStr * smoothProximity;
              fy += perpY * vortexStr * smoothProximity;
              // centripetal pull
              fx += (dx / dist) * (vortexStr * 0.4 * smoothProximity);
              fy += (dy / dist) * (vortexStr * 0.4 * smoothProximity);
              break;
            }

            case 'flow': {
              // Directional fluid wake driven by cursor velocity
              const wakeStrength = Math.min(15, cursor.speed * 0.15) * cursorForceNorm;
              fx += (cursor.vx * 0.15 + (dx / dist) * 0.5) * wakeStrength * smoothProximity;
              fy += (cursor.vy * 0.15 + (dy / dist) * 0.5) * wakeStrength * smoothProximity;
              break;
            }

            case 'blackhole': {
              // Singular gravity well
              const bhStrength = cursorForceNorm * 4.5;
              const grav = Math.min(12, (bhStrength * 120) / (dist + 20));
              fx += (dx / dist) * grav;
              fy += (dy / dist) * grav;

              // Swirl around horizon
              fx += (-dy / dist) * (grav * 0.8);
              fy += (dx / dist) * (grav * 0.8);

              // Event horizon consumption threshold
              if (dist < 22) {
                // Respawn particle at screen boundary
                p.x = Math.random() > 0.5 ? (Math.random() > 0.5 ? 0 : this.width) : Math.random() * this.width;
                p.y = Math.random() > 0.5 ? (Math.random() > 0.5 ? 0 : this.height) : Math.random() * this.height;
                p.vx = (Math.random() - 0.5) * 2;
                p.vy = (Math.random() - 0.5) * 2;
                p.alpha = 0.1;
              }
              break;
            }

            case 'galaxy': {
              // Gravitational lens from cursor
              const lensForce = cursorForceNorm * 1.8 * smoothProximity;
              fx += (dx / dist) * lensForce;
              fy += (dy / dist) * lensForce;
              break;
            }

            case 'explosion': {
              // Repulsive outward blast
              const blastForce = cursorForceNorm * 3.5 * smoothProximity;
              fx -= (dx / dist) * blastForce;
              fy -= (dy / dist) * blastForce;
              break;
            }

            case 'wave': {
              // Oscillating ripple displacement
              const waveVal = Math.sin(dist * 0.08 - this.time * 0.008);
              const waveForce = waveVal * cursorForceNorm * 1.6 * smoothProximity;
              fx += (dx / dist) * waveForce;
              fy += (dy / dist) * waveForce;
              break;
            }

            case 'magnet': {
              // Polarity attraction & repulsion
              const chargeFactor = p.charge; // +1 or -1
              const magnetForce = chargeFactor * cursorForceNorm * 2.0 * smoothProximity;
              fx += (dx / dist) * magnetForce;
              fy += (dy / dist) * magnetForce;
              break;
            }

            case 'paint': {
              // Subtle follow
              fx += (dx / dist) * (cursorForceNorm * 0.5 * smoothProximity);
              fy += (dy / dist) * (cursorForceNorm * 0.5 * smoothProximity);
              break;
            }
          }
        }
      }

      // Galaxy Center Orbit Physics (when galaxy mode active)
      if (settings.mode === 'galaxy') {
        const cdx = centerX - p.x;
        const cdy = centerY - p.y;
        const cdist = Math.hypot(cdx, cdy) || 0.001;
        const orbitStr = (settings.particleSpeed / 50) * 1.2;
        const perpX = -cdy / cdist;
        const perpY = cdx / cdist;
        const grav = Math.min(2.5, 80 / (cdist + 40));

        fx += perpX * orbitStr + (cdx / cdist) * grav;
        fy += perpY * orbitStr + (cdy / cdist) * grav;
      }

      // 3. Shockwave Impulses
      for (let sIdx = 0; sIdx < this.shockwaves.length; sIdx++) {
        const sw = this.shockwaves[sIdx];
        const swDx = p.x - sw.x;
        const swDy = p.y - sw.y;
        const swDist = Math.hypot(swDx, swDy) || 0.001;
        const waveDist = Math.abs(swDist - sw.radius);

        if (waveDist < 35) {
          const waveImpulse = (1 - waveDist / 35) * sw.strength * sw.opacity;
          fx += (swDx / swDist) * waveImpulse;
          fy += (swDy / swDist) * waveImpulse;
        }
      }

      // 4. Elastic Particle Collisions (Spatial Grid optimization)
      if (settings.collisions) {
        const neighbors = this.spatialGrid.queryNeighbors(p.x, p.y, p.size * 3, this.neighborBuffer);
        for (let n = 0; n < neighbors.length; n++) {
          const otherIdx = neighbors[n];
          if (otherIdx <= i) continue; // avoid double check
          const other = this.particles[otherIdx];
          const cdx = other.x - p.x;
          const cdy = other.y - p.y;
          const minDist = p.size + other.size;
          const distSq = cdx * cdx + cdy * cdy;

          if (distSq < minDist * minDist && distSq > 0.001) {
            const actualDist = Math.sqrt(distSq);
            const nx = cdx / actualDist;
            const ny = cdy / actualDist;
            const overlap = (minDist - actualDist) * 0.5;

            // Displace apart
            p.x -= nx * overlap;
            p.y -= ny * overlap;
            other.x += nx * overlap;
            other.y += ny * overlap;

            // Elastic impulse
            const kx = p.vx - other.vx;
            const ky = p.vy - other.vy;
            const pVal = 2 * (nx * kx + ny * ky) / (p.mass + other.mass);

            p.vx -= pVal * other.mass * nx * 0.8;
            p.vy -= pVal * other.mass * ny * 0.8;
            other.vx += pVal * p.mass * nx * 0.8;
            other.vy += pVal * p.mass * ny * 0.8;
          }
        }
      }

      // Apply forces to velocity
      p.vx = (p.vx + fx) * damping;
      p.vy = (p.vy + fy) * damping;

      // Speed clamp for numerical stability
      const maxSpeed = 24 * speedMultiplier;
      const curSpeedSq = p.vx * p.vx + p.vy * p.vy;
      if (curSpeedSq > maxSpeed * maxSpeed) {
        const ratio = maxSpeed / Math.sqrt(curSpeedSq);
        p.vx *= ratio;
        p.vy *= ratio;
      }

      // Update position with timestep
      p.x += p.vx * (dt * 60);
      p.y += p.vy * (dt * 60);

      // Firefly / Star Twinkling Animation
      if (settings.particleType === 'fireflies') {
        p.twinklePhase += p.twinkleSpeed;
        p.alpha = Math.max(0.1, Math.min(1.0, p.baseAlpha + Math.sin(p.twinklePhase) * 0.35));
        p.size = p.baseSize * (0.8 + Math.sin(p.twinklePhase * 0.7) * 0.3);
      } else {
        p.alpha = Math.min(1.0, p.alpha + 0.02);
      }

      // 5. Boundary Handling
      switch (settings.boundaryMode) {
        case 'wrap': {
          const margin = 20;
          if (p.x < -margin) { p.x = this.width + margin; p.px = p.x; }
          else if (p.x > this.width + margin) { p.x = -margin; p.px = p.x; }
          if (p.y < -margin) { p.y = this.height + margin; p.py = p.y; }
          else if (p.y > this.height + margin) { p.y = -margin; p.py = p.y; }
          break;
        }
        case 'bounce': {
          const bounceRestitution = 0.82;
          if (p.x < p.size) {
            p.x = p.size;
            p.vx = -p.vx * bounceRestitution;
          } else if (p.x > this.width - p.size) {
            p.x = this.width - p.size;
            p.vx = -p.vx * bounceRestitution;
          }
          if (p.y < p.size) {
            p.y = p.size;
            p.vy = -p.vy * bounceRestitution;
          } else if (p.y > this.height - p.size) {
            p.y = this.height - p.size;
            p.vy = -p.vy * bounceRestitution;
          }
          break;
        }
        case 'open': {
          // Check if out of bounds -> respawn smoothly
          if (p.x < -100 || p.x > this.width + 100 || p.y < -100 || p.y > this.height + 100) {
            p.x = Math.random() * this.width;
            p.y = Math.random() * this.height;
            p.px = p.x;
            p.py = p.y;
            p.vx = (Math.random() - 0.5) * 1.5;
            p.vy = (Math.random() - 0.5) * 1.5;
            p.alpha = 0.05;
          }
          break;
        }
      }

      // Safety check against NaN / Infinity
      if (!isFinite(p.x) || !isFinite(p.y) || !isFinite(p.vx) || !isFinite(p.vy)) {
        p.x = Math.random() * this.width;
        p.y = Math.random() * this.height;
        p.vx = 0;
        p.vy = 0;
        p.px = p.x;
        p.py = p.y;
      }
    }
  }

  public randomize(settings: SimulationSettings): SimulationSettings {
    const modes: SimulationSettings['mode'][] = ['attract', 'repulse', 'vortex', 'flow', 'galaxy', 'wave', 'magnet'];
    const colorPresets: SimulationSettings['colorPreset'][] = ['cosmic', 'neon', 'ocean', 'fire', 'aurora'];
    const particleTypes: SimulationSettings['particleType'][] = ['stars', 'neon', 'dust', 'sparks', 'galaxy', 'fireflies', 'energy'];

    const newSettings: SimulationSettings = {
      ...settings,
      mode: modes[Math.floor(Math.random() * modes.length)],
      colorPreset: colorPresets[Math.floor(Math.random() * colorPresets.length)],
      particleType: particleTypes[Math.floor(Math.random() * particleTypes.length)],
      particleSpeed: Math.floor(25 + Math.random() * 55),
      turbulence: Math.floor(10 + Math.random() * 60),
      gravity: Math.floor((Math.random() - 0.5) * 40),
      glow: Math.floor(40 + Math.random() * 50),
      particleSize: Number((1.5 + Math.random() * 2.2).toFixed(1)),
      trails: Math.random() > 0.3,
      trailLength: Math.floor(40 + Math.random() * 45),
      connections: Math.random() > 0.7,
    };

    this.initParticles(newSettings);
    return newSettings;
  }
}
