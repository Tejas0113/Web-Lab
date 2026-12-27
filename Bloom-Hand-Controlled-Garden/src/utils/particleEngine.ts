import { Butterfly, Particle, Point2D, TimeOfDay } from '../types';

export class ParticleEngine {
  private particles: Particle[] = [];
  private nextId = 1;
  private maxParticles = 600;

  constructor() {
    this.particles = [];
  }

  public initButterflies(_count = 0) {
    // Deprecated - butterflies removed for clean direct camera AR
  }

  /**
   * Spawns shimmering burst when a flower is created
   */
  public emitBloomBurst(x: number, y: number, color = '#FDE047', count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      this.addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 2 + Math.random() * 4,
        color,
        alpha: 1,
        maxLife: 40 + Math.random() * 30,
        life: 0,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        shape: Math.random() > 0.4 ? 'SPARKLE' : 'PETAL'
      });
    }
  }

  /**
   * Spawns finger trail particles
   */
  public emitFingerTrail(x: number, y: number, color = '#67E8F9') {
    for (let i = 0; i < 2; i++) {
      this.addParticle({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6 - 0.3,
        size: 2.5 + Math.random() * 3,
        color,
        alpha: 0.9,
        maxLife: 20 + Math.random() * 15,
        life: 0,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.1,
        shape: 'SPARKLE'
      });
    }
  }

  /**
   * Spawns flower petal burst when garden clear begins
   */
  public emitFlowerDissolve(x: number, y: number, primaryColor: string, secondaryColor: string, count = 25) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4.5;
      this.addParticle({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.5,
        vy: -Math.abs(Math.sin(angle) * speed) - 2.5, // Drift upward
        size: 4 + Math.random() * 6,
        color: Math.random() > 0.5 ? primaryColor : secondaryColor,
        alpha: 1,
        maxLife: 60 + Math.random() * 40,
        life: 0,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        shape: 'PETAL'
      });
    }
  }

  /**
   * Emits ambient drifting pollen spores & fireflies
   */
  public updateAmbient(width: number, height: number, timeOfDay: TimeOfDay) {
    // Maintain a steady ambient field
    if (this.particles.length < 70 && Math.random() < 0.3) {
      const isNight = timeOfDay === 'NIGHT';
      const isSunset = timeOfDay === 'SUNSET';
      const color = isNight
        ? (Math.random() > 0.3 ? '#A3E635' : '#FDE047')
        : isSunset
        ? '#FDBA74'
        : '#FEF08A';

      this.addParticle({
        x: Math.random() * width,
        y: height * 0.2 + Math.random() * height * 0.75,
        vx: (Math.random() - 0.5) * 0.8 + 0.2,
        vy: (Math.random() - 0.5) * 0.5 - 0.1,
        size: isNight ? 2.5 + Math.random() * 2 : 1.5 + Math.random() * 2,
        color,
        alpha: 0.2 + Math.random() * 0.6,
        maxLife: 180 + Math.random() * 120,
        life: 0,
        rotation: 0,
        vRot: 0,
        shape: isNight ? 'CIRCLE' : 'SPORE'
      });
    }
  }

  private addParticle(p: Omit<Particle, 'id'>) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift(); // remove oldest
    }
    this.particles.push({
      ...p,
      id: this.nextId++
    });
  }

  /**
   * Updates physics and life for all active particles and butterflies
   */
  public update(width: number, height: number, dt: number = 1) {
    // 1. Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;

      // Slight upward air turbulence
      if (p.shape === 'PETAL') {
        p.vx += Math.sin(p.life * 0.1) * 0.05;
        p.vy += 0.02; // slight gravity if floating down
      } else if (p.shape === 'SPORE') {
        p.vx += (Math.random() - 0.5) * 0.08;
        p.vy += (Math.random() - 0.5) * 0.06;
      }
    }
  }

  /**
   * Renders sparkling bloom particles and petal trails
   */
  public render(ctx: CanvasRenderingContext2D, _time: number, isNight = false) {
    // Render particles
    this.particles.forEach((p) => {
      const lifeRatio = p.life / p.maxLife;
      const currentAlpha = p.alpha * (1 - lifeRatio);
      if (currentAlpha <= 0) return;

      ctx.save();
      ctx.globalAlpha = currentAlpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      const pSize = Math.max(0.1, p.size);
      if (p.shape === 'SPARKLE') {
        ctx.fillStyle = p.color;
        const s = pSize;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      } else if (p.shape === 'PETAL') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pSize, Math.max(0.1, pSize * 0.5), 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Circle / Firefly / Spore
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, pSize, 0, Math.PI * 2);
        ctx.fill();

        if (isNight) {
          // Glow aura
          ctx.beginPath();
          ctx.arc(0, 0, pSize * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = p.color + '33';
          ctx.fill();
        }
      }

      ctx.restore();
    });
  }

  public clear() {
    this.particles = [];
  }
}
