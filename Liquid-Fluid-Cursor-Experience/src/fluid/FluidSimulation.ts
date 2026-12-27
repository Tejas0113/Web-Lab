import { ColorPreset, ColorRGB, FluidConfig, PointerState } from '../types.ts';
import {
  baseVertexShader,
} from './shaders/vertex.ts';
import { clearShader } from './shaders/clear.ts';
import { splatShader } from './shaders/splat.ts';
import { advectionShader } from './shaders/advection.ts';
import { divergenceShader } from './shaders/divergence.ts';
import { curlShader } from './shaders/curl.ts';
import { vorticityShader } from './shaders/vorticity.ts';
import { pressureShader } from './shaders/pressure.ts';
import { gradientSubtractShader } from './shaders/gradientSubtract.ts';
import { displayShader } from './shaders/display.ts';
import {
  createDoubleFBO,
  createFBO,
  DoubleFBO,
  FBO,
  getWebGLContext,
  GLContextInfo,
  Program,
  resizeDoubleFBO,
  resizeFBO,
} from './glUtils.ts';

export class FluidSimulation {
  private canvas: HTMLCanvasElement;
  private glInfo: GLContextInfo | null = null;
  private config: FluidConfig;
  private currentPreset: ColorPreset;

  // WebGL Resources
  private blitBuffer!: WebGLBuffer;
  private velocity!: DoubleFBO;
  private density!: DoubleFBO;
  private divergence!: FBO;
  private curl!: FBO;
  private pressure!: DoubleFBO;

  // Shader Programs
  private clearProgram!: Program;
  private splatProgram!: Program;
  private advectionProgram!: Program;
  private divergenceProgram!: Program;
  private curlProgram!: Program;
  private vorticityProgram!: Program;
  private pressureProgram!: Program;
  private gradientSubtractProgram!: Program;
  private displayProgram!: Program;

  // Simulation State
  private lastUpdateTime: number = 0;
  private animationFrameId: number | null = null;
  private isRunning: boolean = false;
  private pointers: Map<number, PointerState> = new Map();
  private defaultPointer: PointerState;
  private idleTimer: number = 0;
  private autonomousTimer: number = 0;
  private colorCycleProgress: number = 0;
  private colorIndex: number = 0;

  // Listeners
  private onFrameCallback?: (fps: number) => void;
  private fpsCounter: { frames: number; lastTime: number; currentFps: number } = {
    frames: 0,
    lastTime: performance.now(),
    currentFps: 60,
  };

  constructor(
    canvas: HTMLCanvasElement,
    config: FluidConfig,
    preset: ColorPreset,
    onFrame?: (fps: number) => void
  ) {
    this.canvas = canvas;
    this.config = { ...config };
    this.currentPreset = preset;
    this.onFrameCallback = onFrame;

    this.defaultPointer = {
      id: -1,
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      vx: 0,
      vy: 0,
      speed: 0,
      down: false,
      moved: false,
      colorIndex: 0,
      colorProgress: 0,
      active: false,
    };
    this.pointers.set(-1, this.defaultPointer);

    this.init();
  }

  public init(): boolean {
    const glInfo = getWebGLContext(this.canvas);
    if (!glInfo) {
      console.warn('Unable to initialize WebGL for fluid simulation.');
      return false;
    }
    this.glInfo = glInfo;

    this.initBlitQuad();
    this.initShaders();
    this.initFramebuffers();
    this.setupPointerListeners();

    // Initial gentle splash in the center to welcome the user
    this.splatCenterWelcome();

    this.start();
    return true;
  }

  private initBlitQuad(): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    this.blitBuffer = buffer;
  }

  private blit(target: FBO | null = null, clear: boolean = false): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;

    if (target === null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }

    if (clear) {
      gl.clearColor(0.0, 0.0, 0.0, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.blitBuffer);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  }

  private initShaders(): void {
    if (!this.glInfo) return;
    const { gl, supportLinearFiltering } = this.glInfo;

    this.clearProgram = new Program(gl, baseVertexShader, clearShader);
    this.splatProgram = new Program(gl, baseVertexShader, splatShader);
    this.advectionProgram = new Program(
      gl,
      baseVertexShader,
      advectionShader,
      supportLinearFiltering ? undefined : ['MANUAL_FILTERING']
    );
    this.divergenceProgram = new Program(gl, baseVertexShader, divergenceShader);
    this.curlProgram = new Program(gl, baseVertexShader, curlShader);
    this.vorticityProgram = new Program(gl, baseVertexShader, vorticityShader);
    this.pressureProgram = new Program(gl, baseVertexShader, pressureShader);
    this.gradientSubtractProgram = new Program(gl, baseVertexShader, gradientSubtractShader);
    this.displayProgram = new Program(gl, baseVertexShader, displayShader);
  }

  private getSimResolution(): { width: number; height: number } {
    const aspect = this.canvas.width / this.canvas.height;
    let w = this.config.simResolution;
    let h = Math.round(this.config.simResolution / aspect);
    if (aspect < 1) {
      h = this.config.simResolution;
      w = Math.round(this.config.simResolution * aspect);
    }
    return { width: Math.max(w, 32), height: Math.max(h, 32) };
  }

  private getDyeResolution(): { width: number; height: number } {
    const aspect = this.canvas.width / this.canvas.height;
    let w = this.config.dyeResolution;
    let h = Math.round(this.config.dyeResolution / aspect);
    if (aspect < 1) {
      h = this.config.dyeResolution;
      w = Math.round(this.config.dyeResolution * aspect);
    }
    return { width: Math.max(w, 64), height: Math.max(h, 64) };
  }

  private initFramebuffers(): void {
    if (!this.glInfo) return;
    const { gl, halfFloatTexType, formatRGBA, formatRG, formatR } = this.glInfo;
    const texType = halfFloatTexType;
    const filter = this.glInfo.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    const simRes = this.getSimResolution();
    const dyeRes = this.getDyeResolution();

    this.velocity = createDoubleFBO(
      this.glInfo,
      simRes.width,
      simRes.height,
      formatRG.internalFormat,
      formatRG.format,
      texType,
      filter
    );

    this.density = createDoubleFBO(
      this.glInfo,
      dyeRes.width,
      dyeRes.height,
      formatRGBA.internalFormat,
      formatRGBA.format,
      texType,
      filter
    );

    this.divergence = createFBO(
      this.glInfo,
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      texType,
      gl.NEAREST
    );

    this.curl = createFBO(
      this.glInfo,
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      texType,
      gl.NEAREST
    );

    this.pressure = createDoubleFBO(
      this.glInfo,
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      texType,
      gl.NEAREST
    );
  }

  public resize(): void {
    if (!this.glInfo) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayWidth = Math.floor(this.canvas.clientWidth * dpr);
    const displayHeight = Math.floor(this.canvas.clientHeight * dpr);

    if (this.canvas.width !== displayWidth || this.canvas.height !== displayHeight) {
      this.canvas.width = displayWidth;
      this.canvas.height = displayHeight;

      const simRes = this.getSimResolution();
      const dyeRes = this.getDyeResolution();
      const { gl, halfFloatTexType, formatRGBA, formatRG, formatR } = this.glInfo;
      const texType = halfFloatTexType;
      const filter = this.glInfo.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

      this.velocity = resizeDoubleFBO(
        this.glInfo,
        this.velocity,
        simRes.width,
        simRes.height,
        formatRG.internalFormat,
        formatRG.format,
        texType,
        filter
      );

      this.density = resizeDoubleFBO(
        this.glInfo,
        this.density,
        dyeRes.width,
        dyeRes.height,
        formatRGBA.internalFormat,
        formatRGBA.format,
        texType,
        filter
      );

      this.divergence = resizeFBO(
        this.glInfo,
        this.divergence,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        texType,
        gl.NEAREST
      );

      this.curl = resizeFBO(
        this.glInfo,
        this.curl,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        texType,
        gl.NEAREST
      );

      this.pressure = resizeDoubleFBO(
        this.glInfo,
        this.pressure,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        texType,
        gl.NEAREST
      );
    }
  }

  // Pointer Event Tracking
  private setupPointerListeners(): void {
    const onPointerDown = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;

      let p = this.pointers.get(e.pointerId);
      if (!p) {
        p = {
          id: e.pointerId,
          x,
          y,
          prevX: x,
          prevY: y,
          targetX: x,
          targetY: y,
          vx: 0,
          vy: 0,
          speed: 0,
          down: true,
          moved: true,
          colorIndex: (this.colorIndex++) % this.currentPreset.colors.length,
          colorProgress: 0,
          active: true,
        };
        this.pointers.set(e.pointerId, p);
      } else {
        p.down = true;
        p.targetX = x;
        p.targetY = y;
        p.active = true;
      }

      // Initial touch injection
      this.splatPointer(p, 1.8);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;

      let p = this.pointers.get(e.pointerId);
      if (!p) {
        p = {
          id: e.pointerId,
          x,
          y,
          prevX: x,
          prevY: y,
          targetX: x,
          targetY: y,
          vx: 0,
          vy: 0,
          speed: 0,
          down: false,
          moved: true,
          colorIndex: this.colorIndex % this.currentPreset.colors.length,
          colorProgress: 0,
          active: true,
        };
        this.pointers.set(e.pointerId, p);
      } else {
        p.targetX = x;
        p.targetY = y;
        p.active = true;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const p = this.pointers.get(e.pointerId);
      if (p) {
        p.down = false;
      }
    };

    const onPointerLeave = (e: PointerEvent) => {
      const p = this.pointers.get(e.pointerId);
      if (p) {
        p.active = false;
        p.down = false;
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  // Smooth Interpolated Pigment Generator
  private getCurrentColor(progressOffset: number = 0): ColorRGB {
    const colors = this.currentPreset.colors;
    if (!colors || colors.length === 0) return { r: 1, g: 0.2, b: 0.6 };

    const total = colors.length;
    const continuousIndex = (this.colorCycleProgress + progressOffset) % total;
    const idxA = Math.floor(continuousIndex);
    const idxB = (idxA + 1) % total;
    const factor = continuousIndex - idxA;

    // Cosine smoothing for silky harmonic color transition
    const smoothFactor = (1 - Math.cos(factor * Math.PI)) * 0.5;

    const cA = colors[idxA];
    const cB = colors[idxB];

    return {
      r: cA.r + (cB.r - cA.r) * smoothFactor,
      g: cA.g + (cB.g - cA.g) * smoothFactor,
      b: cA.b + (cB.b - cA.b) * smoothFactor,
    };
  }

  // Primary Splat Injection into Simulation Field
  public splat(
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: ColorRGB,
    radiusMultiplier: number = 1.0
  ): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;

    const radius = (this.config.splatRadius / 100.0) * radiusMultiplier;
    const aspect = this.canvas.width / this.canvas.height;

    // 1. Inject Velocity Impulse
    this.splatProgram.bind();
    gl.uniform1i(this.splatProgram.uniforms.uTarget, this.velocity.read.attach(0));
    gl.uniform1f(this.splatProgram.uniforms.aspectRatio, aspect);
    gl.uniform2f(this.splatProgram.uniforms.point, x, y);
    gl.uniform3f(this.splatProgram.uniforms.color, dx, dy, 0.0);
    gl.uniform1f(this.splatProgram.uniforms.radius, radius);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 2. Inject Dye Color Pigment
    gl.uniform1i(this.splatProgram.uniforms.uTarget, this.density.read.attach(0));
    gl.uniform3f(
      this.splatProgram.uniforms.color,
      color.r * this.config.colorIntensity,
      color.g * this.config.colorIntensity,
      color.b * this.config.colorIntensity
    );
    this.blit(this.density.write);
    this.density.swap();
  }

  private splatPointer(p: PointerState, multiplier: number = 1.0): void {
    const dx = p.vx * this.config.splatForce * this.config.velocityScale * multiplier;
    const dy = p.vy * this.config.splatForce * this.config.velocityScale * multiplier;
    const color = this.getCurrentColor(p.colorProgress);
    const radiusMultiplier = p.down ? 1.4 : 1.0;
    this.splat(p.x, p.y, dx, dy, color, radiusMultiplier);
  }

  public splatCenterWelcome(): void {
    const colors = this.currentPreset.colors;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + 0.3;
      const dist = 0.08;
      const x = 0.5 + Math.cos(angle) * dist;
      const y = 0.5 + Math.sin(angle) * dist;
      const vx = Math.cos(angle + Math.PI / 2) * 1400;
      const vy = Math.sin(angle + Math.PI / 2) * 1400;
      const c = colors[i % colors.length] || { r: 0.8, g: 0.3, b: 0.9 };
      this.splat(x, y, vx, vy, c, 1.8);
    }
  }

  // Update & Physics Solver Steps
  private updatePointers(dt: number): void {
    const smoothing = Math.min(Math.max(this.config.pointerSmoothing, 0.05), 0.95);

    this.pointers.forEach((p) => {
      if (!p.active) return;

      p.prevX = p.x;
      p.prevY = p.y;

      // Exponential moving average for liquid-smooth pointer tracking without snapping
      p.x += (p.targetX - p.x) * smoothing;
      p.y += (p.targetY - p.y) * smoothing;

      const rawVx = (p.x - p.prevX) / Math.max(dt, 0.001);
      const rawVy = (p.y - p.prevY) / Math.max(dt, 0.001);

      p.vx = rawVx;
      p.vy = rawVy;
      p.speed = Math.sqrt(rawVx * rawVx + rawVy * rawVy);

      // Advance pigment cycling upon pointer movement
      if (p.speed > 0.02) {
        p.colorProgress += p.speed * dt * 1.5;
        this.colorCycleProgress += p.speed * dt * 0.8;
        this.splatPointer(p);
      }
    });
  }

  // Gentle procedural idle motion when untouched
  private applyIdleMotion(dt: number, time: number): void {
    if (this.config.idleMotionStrength <= 0) return;

    this.idleTimer += dt * this.config.idleMotionSpeed;
    const t = this.idleTimer;

    // Check if any pointer is actively moving
    let isUserInteracting = false;
    this.pointers.forEach((p) => {
      if (p.active && p.speed > 0.05) isUserInteracting = true;
    });

    // When the user is idle, inject subtle harmonic vortex whispers
    const idleFactor = isUserInteracting ? 0.15 : 1.0;
    const strength = this.config.idleMotionStrength * idleFactor;

    // Harmonic orbit 1
    const x1 = 0.5 + Math.sin(t * 0.7) * 0.28;
    const y1 = 0.5 + Math.cos(t * 0.5) * 0.24;
    const vx1 = Math.cos(t * 0.7) * 220 * strength;
    const vy1 = -Math.sin(t * 0.5) * 220 * strength;
    const c1 = this.getCurrentColor(0.2);

    this.splat(x1, y1, vx1, vy1, c1, 0.6);

    // Harmonic orbit 2 (counter-rotating eddy)
    const x2 = 0.5 + Math.sin(t * 0.4 + 2.5) * 0.32;
    const y2 = 0.5 + Math.cos(t * 0.6 + 1.2) * 0.28;
    const vx2 = Math.cos(t * 0.4 + 2.5) * 180 * strength;
    const vy2 = -Math.sin(t * 0.6 + 1.2) * 180 * strength;
    const c2 = this.getCurrentColor(0.7);

    this.splat(x2, y2, vx2, vy2, c2, 0.5);

    // Slow ambient color cycle
    this.colorCycleProgress += dt * 0.08 * this.config.idleMotionSpeed;
  }

  // Autonomous continuous flowing motion for live wallpaper
  private applyAutonomousMotion(dt: number): void {
    const speed = this.config.autonomousSpeed || 1.0;
    const intensity = this.config.autonomousIntensity || 1.0;
    this.autonomousTimer += dt * speed * 0.9;
    const t = this.autonomousTimer;

    // Harmonic Flow Path 1: Primary sweeping liquid stream with natural phase shifts
    const x1 = 0.5 + Math.sin(t * 0.72) * 0.32 + Math.sin(t * 1.54) * 0.09;
    const y1 = 0.5 + Math.cos(t * 0.58) * 0.28 + Math.cos(t * 1.22) * 0.08;
    const vx1 = (Math.cos(t * 0.72) * 0.72 * 0.32 + Math.cos(t * 1.54) * 1.54 * 0.09) * 1100 * intensity;
    const vy1 = (-Math.sin(t * 0.58) * 0.58 * 0.28 - Math.sin(t * 1.22) * 1.22 * 0.08) * 1100 * intensity;
    const c1 = this.getCurrentColor(0.0);
    this.splat(x1, y1, vx1, vy1, c1, 0.85);

    // Harmonic Flow Path 2: Counter-rotating orbital ribbon
    const x2 = 0.5 + Math.sin(t * 0.48 + 2.4) * 0.35 + Math.cos(t * 1.08) * 0.07;
    const y2 = 0.5 + Math.cos(t * 0.68 + 1.6) * 0.27 + Math.sin(t * 1.42) * 0.07;
    const vx2 = (Math.cos(t * 0.48 + 2.4) * 0.48 * 0.35 - Math.sin(t * 1.08) * 1.08 * 0.07) * 950 * intensity;
    const vy2 = (-Math.sin(t * 0.68 + 1.6) * 0.68 * 0.27 + Math.cos(t * 1.42) * 1.42 * 0.07) * 950 * intensity;
    const c2 = this.getCurrentColor(0.35);
    this.splat(x2, y2, vx2, vy2, c2, 0.75);

    // Harmonic Flow Path 3: Organic center-crossing eddy swirl
    const x3 = 0.5 + Math.cos(t * 0.38 + 4.1) * 0.26;
    const y3 = 0.5 + Math.sin(t * 0.82 + 3.0) * 0.24;
    const vx3 = -Math.sin(t * 0.38 + 4.1) * 0.38 * 0.26 * 850 * intensity;
    const vy3 = Math.cos(t * 0.82 + 3.0) * 0.82 * 0.24 * 850 * intensity;
    const c3 = this.getCurrentColor(0.7);
    this.splat(x3, y3, vx3, vy3, c3, 0.65);

    // Steady color progression
    this.colorCycleProgress += dt * 0.22 * speed;
  }

  // Navier-Stokes GPU Steps
  private step(dt: number): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;

    gl.disable(gl.BLEND);

    // 1. Curl / Vorticity Calculation Pass
    this.curlProgram.bind();
    gl.uniform2f(this.curlProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform1i(this.curlProgram.uniforms.uVelocity, this.velocity.read.attach(0));
    this.blit(this.curl);

    // 2. Vorticity Confinement Force Pass (Adds micro-eddies and organic curls)
    if (this.config.curl > 0) {
      this.vorticityProgram.bind();
      gl.uniform2f(this.vorticityProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
      gl.uniform1i(this.vorticityProgram.uniforms.uVelocity, this.velocity.read.attach(0));
      gl.uniform1i(this.vorticityProgram.uniforms.uCurl, this.curl.attach(1));
      gl.uniform1f(this.vorticityProgram.uniforms.curl, this.config.curl);
      gl.uniform1f(this.vorticityProgram.uniforms.dt, dt);
      this.blit(this.velocity.write);
      this.velocity.swap();
    }

    // 3. Divergence Pass (Calculates volume expansion/compression)
    this.divergenceProgram.bind();
    gl.uniform2f(this.divergenceProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform1i(this.divergenceProgram.uniforms.uVelocity, this.velocity.read.attach(0));
    this.blit(this.divergence);

    // 4. Clear Pressure Field
    this.clearProgram.bind();
    gl.uniform1i(this.clearProgram.uniforms.uTexture, this.pressure.read.attach(0));
    gl.uniform1f(this.clearProgram.uniforms.value, this.config.pressure);
    this.blit(this.pressure.write);
    this.pressure.swap();

    // 5. Pressure Poisson Solver (Jacobi Iterations for Incompressibility)
    this.pressureProgram.bind();
    gl.uniform2f(this.pressureProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform1i(this.pressureProgram.uniforms.uDivergence, this.divergence.attach(0));

    const iterations = Math.min(Math.max(this.config.pressureIterations, 10), 50);
    for (let i = 0; i < iterations; i++) {
      gl.uniform1i(this.pressureProgram.uniforms.uPressure, this.pressure.read.attach(1));
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    // 6. Gradient Subtraction Pass (Projects velocity to divergence-free field)
    this.gradientSubtractProgram.bind();
    gl.uniform2f(this.gradientSubtractProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform1i(this.gradientSubtractProgram.uniforms.uPressure, this.pressure.read.attach(0));
    gl.uniform1i(this.gradientSubtractProgram.uniforms.uVelocity, this.velocity.read.attach(1));
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 7. Velocity Advection Pass (Transports velocity field along itself with viscous dissipation)
    this.advectionProgram.bind();
    gl.uniform2f(this.advectionProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform2f(this.advectionProgram.uniforms.dyeTexelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    const velId = this.velocity.read.attach(0);
    gl.uniform1i(this.advectionProgram.uniforms.uVelocity, velId);
    gl.uniform1i(this.advectionProgram.uniforms.uSource, velId);
    gl.uniform1f(this.advectionProgram.uniforms.dt, dt);
    gl.uniform1f(this.advectionProgram.uniforms.dissipation, (1.0 - this.config.velocityDissipation) * 10.0);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 8. Dye Density Advection Pass (Transports pigment field along velocity field with silky dissipation)
    gl.uniform2f(this.advectionProgram.uniforms.texelSize, this.velocity.read.texelSizeX, this.velocity.read.texelSizeY);
    gl.uniform2f(this.advectionProgram.uniforms.dyeTexelSize, this.density.read.texelSizeX, this.density.read.texelSizeY);
    gl.uniform1i(this.advectionProgram.uniforms.uVelocity, this.velocity.read.attach(0));
    gl.uniform1i(this.advectionProgram.uniforms.uSource, this.density.read.attach(1));
    gl.uniform1f(this.advectionProgram.uniforms.dissipation, (1.0 - this.config.densityDissipation) * 10.0);
    this.blit(this.density.write);
    this.density.swap();
  }

  // Final Render Pass onto Screen
  private render(): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);

    this.displayProgram.bind();
    gl.uniform2f(
      this.displayProgram.uniforms.texelSize,
      1.0 / gl.drawingBufferWidth,
      1.0 / gl.drawingBufferHeight
    );
    gl.uniform1i(this.displayProgram.uniforms.uTexture, this.density.read.attach(0));
    gl.uniform1i(this.displayProgram.uniforms.uVelocity, this.velocity.read.attach(1));
    gl.uniform1f(this.displayProgram.uniforms.brightness, this.config.brightness);
    gl.uniform1f(this.displayProgram.uniforms.contrast, this.config.contrast);
    gl.uniform1f(this.displayProgram.uniforms.colorIntensity, this.config.colorIntensity);
    gl.uniform1f(this.displayProgram.uniforms.backgroundDarkness, this.config.backgroundDarkness);
    gl.uniform1f(this.displayProgram.uniforms.bloomStrength, this.config.bloomStrength);
    gl.uniform1f(this.displayProgram.uniforms.specularSheen, this.config.specularSheen);
    gl.uniform1i(this.displayProgram.uniforms.dithering, this.config.dithering ? 1 : 0);

    this.blit(null);
  }

  // Animation Loop
  private loop = (currentTime: number): void => {
    if (!this.isRunning) return;

    if (this.lastUpdateTime === 0) {
      this.lastUpdateTime = currentTime;
    }

    const rawDt = (currentTime - this.lastUpdateTime) / 1000;
    this.lastUpdateTime = currentTime;

    // Clamp dt to avoid simulation explosion on tab switch
    const dt = Math.min(rawDt, 0.0333);

    // FPS Meter calculation
    this.fpsCounter.frames++;
    if (currentTime - this.fpsCounter.lastTime >= 500) {
      this.fpsCounter.currentFps = Math.round(
        (this.fpsCounter.frames * 1000) / (currentTime - this.fpsCounter.lastTime)
      );
      this.fpsCounter.frames = 0;
      this.fpsCounter.lastTime = currentTime;
      if (this.onFrameCallback) {
        this.onFrameCallback(this.fpsCounter.currentFps);
      }
    }

    this.resize();
    this.updatePointers(dt);
    if (this.config.autonomousMotion) {
      this.applyAutonomousMotion(dt);
    } else {
      this.applyIdleMotion(dt, currentTime / 1000);
    }
    this.step(dt);
    this.render();

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastUpdateTime = 0;
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getConfig(): FluidConfig {
    return { ...this.config };
  }

  public getPreset(): ColorPreset {
    return { ...this.currentPreset };
  }

  public updateConfig(newConfig: Partial<FluidConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public setPreset(preset: ColorPreset): void {
    this.currentPreset = preset;
    if (preset.darkness !== undefined) {
      this.config.backgroundDarkness = preset.darkness;
    }
    if (preset.bloom !== undefined) {
      this.config.bloomStrength = preset.bloom;
    }
  }

  public triggerPulse(): void {
    this.splatCenterWelcome();
  }

  public clear(): void {
    if (!this.glInfo) return;
    const { gl } = this.glInfo;
    this.clearProgram.bind();

    gl.uniform1i(this.clearProgram.uniforms.uTexture, this.density.read.attach(0));
    gl.uniform1f(this.clearProgram.uniforms.value, 0.0);
    this.blit(this.density.write);
    this.density.swap();

    gl.uniform1i(this.clearProgram.uniforms.uTexture, this.velocity.read.attach(0));
    gl.uniform1f(this.clearProgram.uniforms.value, 0.0);
    this.blit(this.velocity.write);
    this.velocity.swap();
  }

  public destroy(): void {
    this.stop();
    // Cleanup WebGL textures & buffers
    if (this.glInfo) {
      const { gl } = this.glInfo;
      if (this.blitBuffer) gl.deleteBuffer(this.blitBuffer);
      if (this.velocity) {
        gl.deleteTexture(this.velocity.read.texture);
        gl.deleteTexture(this.velocity.write.texture);
        gl.deleteFramebuffer(this.velocity.read.fbo);
        gl.deleteFramebuffer(this.velocity.write.fbo);
      }
      if (this.density) {
        gl.deleteTexture(this.density.read.texture);
        gl.deleteTexture(this.density.write.texture);
        gl.deleteFramebuffer(this.density.read.fbo);
        gl.deleteFramebuffer(this.density.write.fbo);
      }
    }
  }
}
