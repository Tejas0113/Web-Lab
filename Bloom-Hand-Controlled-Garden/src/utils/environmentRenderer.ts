import { TimeOfDay } from '../types';

export class EnvironmentRenderer {
  private stars: { x: number; y: number; size: number; alpha: number; speed: number }[] = [];
  private grassBlades: { x: number; height: number; curve: number; width: number; shade: string }[] = [];
  private clouds: { x: number; y: number; scale: number; speed: number; opacity: number }[] = [];

  constructor() {
    this.initStars(120);
    this.initClouds(5);
  }

  private initStars(count = 120) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.65,
        size: 0.8 + Math.random() * 1.8,
        alpha: 0.3 + Math.random() * 0.7,
        speed: 1 + Math.random() * 3
      });
    }
  }

  private initClouds(count = 5) {
    this.clouds = [];
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: Math.random() * 1.5 - 0.2,
        y: 0.08 + Math.random() * 0.25,
        scale: 0.6 + Math.random() * 0.8,
        speed: 0.00008 + Math.random() * 0.00015,
        opacity: 0.35 + Math.random() * 0.35
      });
    }
  }

  public initGrass(width: number, height: number) {
    this.grassBlades = [];
    const count = Math.floor(width / 6);
    const shades = ['#15803D', '#16A34A', '#22C55E', '#14532D', '#4D7C0F', '#65A30D'];

    for (let i = 0; i < count; i++) {
      this.grassBlades.push({
        x: i * 6 + (Math.random() * 4 - 2),
        height: 35 + Math.random() * 45,
        curve: (Math.random() * 14 - 7),
        width: 2 + Math.random() * 2,
        shade: shades[Math.floor(Math.random() * shades.length)]
      });
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    timeOfDay: TimeOfDay,
    swayEnabled: boolean = true
  ) {
    // 1. Draw Sky Gradient
    this.drawSky(ctx, width, height, timeOfDay, time);

    // 2. Draw Celestial bodies (Sun/Moon/Stars)
    if (timeOfDay === 'NIGHT') {
      this.drawNightElements(ctx, width, height, time);
    } else if (timeOfDay === 'SUNSET') {
      this.drawSunsetSun(ctx, width, height);
    } else if (timeOfDay === 'DAY' || timeOfDay === 'MORNING') {
      this.drawDaySun(ctx, width, height, timeOfDay === 'MORNING');
    }

    // 3. Draw Atmospheric Clouds
    this.drawClouds(ctx, width, height, timeOfDay);

    // 4. Draw Distant Rolling Hills
    this.drawHills(ctx, width, height, timeOfDay);

    // 5. Draw Foreground Lawn & Grass Blades
    this.drawGrass(ctx, width, height, time, swayEnabled, timeOfDay);
  }

  private drawSky(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeOfDay: TimeOfDay,
    time: number
  ) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);

    switch (timeOfDay) {
      case 'MORNING':
        skyGrad.addColorStop(0, '#7DD3FC');
        skyGrad.addColorStop(0.35, '#BAE6FD');
        skyGrad.addColorStop(0.7, '#FED7AA');
        skyGrad.addColorStop(1, '#FEF08A');
        break;
      case 'DAY':
        skyGrad.addColorStop(0, '#38BDF8');
        skyGrad.addColorStop(0.4, '#7DD3FC');
        skyGrad.addColorStop(0.8, '#BAE6FD');
        skyGrad.addColorStop(1, '#E0F2FE');
        break;
      case 'SUNSET':
        skyGrad.addColorStop(0, '#312E81');
        skyGrad.addColorStop(0.3, '#7C2D12');
        skyGrad.addColorStop(0.65, '#EA580C');
        skyGrad.addColorStop(0.85, '#F59E0B');
        skyGrad.addColorStop(1, '#FEF08A');
        break;
      case 'NIGHT':
      default:
        skyGrad.addColorStop(0, '#020617');
        skyGrad.addColorStop(0.4, '#0F172A');
        skyGrad.addColorStop(0.75, '#1E1B4B');
        skyGrad.addColorStop(1, '#090D16');
        break;
    }

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);
  }

  private drawNightElements(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number
  ) {
    // Twinkling stars
    this.stars.forEach((s) => {
      const alpha = Math.max(0, s.alpha * (0.5 + 0.5 * Math.sin(time * s.speed + s.x * 20)));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, Math.max(0.1, s.size), 0, Math.PI * 2);
      ctx.fill();
    });

    // Glowing Crescent Moon
    const moonX = width * 0.82;
    const moonY = height * 0.18;
    const moonRadius = 28;

    // Moon aura glow
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 80);
    moonGlow.addColorStop(0, 'rgba(224, 231, 255, 0.35)');
    moonGlow.addColorStop(0.5, 'rgba(199, 210, 254, 0.12)');
    moonGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 80, 0, Math.PI * 2);
    ctx.fill();

    // Crescent shape
    ctx.save();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    // Dark cutout for crescent
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 6, moonRadius * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSunsetSun(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const sunX = width * 0.5;
    const sunY = height * 0.65;

    // Giant horizon glow
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 180);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
    sunGlow.addColorStop(0.3, 'rgba(249, 115, 22, 0.5)');
    sunGlow.addColorStop(0.7, 'rgba(225, 29, 72, 0.2)');
    sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 180, 0, Math.PI * 2);
    ctx.fill();

    // Sun orb
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawDaySun(ctx: CanvasRenderingContext2D, width: number, height: number, isMorning: boolean) {
    const sunX = isMorning ? width * 0.25 : width * 0.78;
    const sunY = isMorning ? height * 0.26 : height * 0.16;

    const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 140);
    sunGlow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    sunGlow.addColorStop(0.3, isMorning ? 'rgba(254, 240, 138, 0.4)' : 'rgba(186, 230, 253, 0.4)');
    sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawClouds(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeOfDay: TimeOfDay
  ) {
    const isNight = timeOfDay === 'NIGHT';
    const isSunset = timeOfDay === 'SUNSET';

    this.clouds.forEach((cloud) => {
      cloud.x += cloud.speed;
      if (cloud.x > 1.3) cloud.x = -0.3;

      const cx = cloud.x * width;
      const cy = cloud.y * height;
      const s = Math.max(0.1, cloud.scale * 30);

      ctx.save();
      ctx.globalAlpha = Math.max(0, cloud.opacity * (isNight ? 0.25 : 0.8));
      ctx.fillStyle = isNight
        ? '#334155'
        : isSunset
        ? '#FDBA74'
        : '#FFFFFF';

      ctx.beginPath();
      ctx.arc(cx, cy, s, 0, Math.PI * 2);
      ctx.arc(cx + s * 0.8, cy - s * 0.3, s * 0.9, 0, Math.PI * 2);
      ctx.arc(cx + s * 1.7, cy, s * 0.8, 0, Math.PI * 2);
      ctx.arc(cx + s * 0.9, cy + s * 0.2, s * 0.7, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });
  }

  private drawHills(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeOfDay: TimeOfDay
  ) {
    const isNight = timeOfDay === 'NIGHT';
    const isSunset = timeOfDay === 'SUNSET';

    // Far hill
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.bezierCurveTo(width * 0.35, height * 0.64, width * 0.7, height * 0.76, width, height * 0.68);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    ctx.fillStyle = isNight
      ? '#064E3B'
      : isSunset
      ? '#701A75'
      : '#86EFAC';
    ctx.globalAlpha = isNight ? 0.35 : 0.6;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Mid hill
    ctx.beginPath();
    ctx.moveTo(0, height * 0.78);
    ctx.bezierCurveTo(width * 0.25, height * 0.85, width * 0.65, height * 0.72, width, height * 0.8);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    ctx.fillStyle = isNight
      ? '#022C22'
      : isSunset
      ? '#831843'
      : '#4ADE80';
    ctx.fill();
  }

  private drawGrass(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    swayEnabled: boolean,
    timeOfDay: TimeOfDay
  ) {
    if (this.grassBlades.length === 0) {
      this.initGrass(width, height);
    }

    const groundY = height - 15;
    const isNight = timeOfDay === 'NIGHT';
    const isSunset = timeOfDay === 'SUNSET';

    // Soil / base lawn ground bar
    const groundGrad = ctx.createLinearGradient(0, height - 50, 0, height);
    groundGrad.addColorStop(0, isNight ? '#052e16' : isSunset ? '#3f1519' : '#14532d');
    groundGrad.addColorStop(1, isNight ? '#02180c' : isSunset ? '#260c10' : '#052e16');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, height - 30, width, 30);

    // Blades of grass
    this.grassBlades.forEach((blade, idx) => {
      const sway = swayEnabled
        ? Math.sin(time * 2.2 + idx * 0.4) * (blade.height * 0.2)
        : 0;

      ctx.beginPath();
      ctx.moveTo(blade.x - blade.width / 2, groundY);
      ctx.quadraticCurveTo(
        blade.x + blade.curve * 0.5 + sway * 0.5,
        groundY - blade.height * 0.6,
        blade.x + blade.curve + sway,
        groundY - blade.height
      );
      ctx.quadraticCurveTo(
        blade.x + blade.curve * 0.5 + sway * 0.5,
        groundY - blade.height * 0.6,
        blade.x + blade.width / 2,
        groundY
      );
      ctx.closePath();

      ctx.fillStyle = isNight ? '#064e3b' : isSunset ? '#831843' : blade.shade;
      ctx.fill();
    });
  }
}
