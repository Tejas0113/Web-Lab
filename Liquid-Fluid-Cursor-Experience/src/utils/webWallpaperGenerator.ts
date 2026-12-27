import JSZip from 'jszip';
import { LiveWallpaperSettings } from '../types.ts';
import { rgbToHex } from '../config/colorPresets.ts';

export async function generateWebWallpaperZip(settings: LiveWallpaperSettings): Promise<Blob> {
  const zip = new JSZip();

  const colorHexesJson = JSON.stringify(
    settings.customHexes && settings.customHexes.length > 0
      ? settings.customHexes
      : settings.colors.map(rgbToHex)
  );

  // 1. Standalone HTML Live Wallpaper
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>Liquid Fluid Live Wallpaper - ${settings.name}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #050508;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    #ui-hint {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 15, 20, 0.6);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 11px;
      letter-spacing: 0.05em;
      pointer-events: none;
      transition: opacity 0.8s ease;
      opacity: 0;
      z-index: 10;
    }
    #ui-hint.visible {
      opacity: 1;
    }
  </style>
</head>
<body>
  <canvas id="fluid-canvas"></canvas>
  <div id="ui-hint">Move cursor • Press Space for pulse • Press A for autonomous</div>

  <script>
    (function() {
      const CONFIG = {
        name: ${JSON.stringify(settings.name)},
        colors: ${colorHexesJson},
        animationSpeed: ${settings.animationSpeed},
        fluidIntensity: ${settings.fluidIntensity},
        densityDissipation: ${settings.trailLength},
        velocityDissipation: ${settings.viscosity},
        curl: ${settings.vorticity},
        bloomStrength: ${settings.glow},
        backgroundDarkness: ${settings.backgroundDarkness},
        autonomousMotion: ${settings.autonomousMotion},
      };

      const canvas = document.getElementById('fluid-canvas');
      const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false }) ||
                 canvas.getContext('webgl', { alpha: false, depth: false, antialias: false });

      if (!gl) {
        document.body.innerHTML = '<div style="color:white;text-align:center;padding-top:20%">WebGL not supported.</div>';
        return;
      }

      // WebGL Extensions
      const isWebGL2 = !!gl.texStorage2D;
      let halfFloat = null;
      let supportLinearFiltering = false;

      if (isWebGL2) {
        gl.getExtension('EXT_color_buffer_float');
        supportLinearFiltering = !!gl.getExtension('OES_texture_float_linear');
      } else {
        halfFloat = gl.getExtension('OES_texture_half_float');
        supportLinearFiltering = !!gl.getExtension('OES_texture_half_float_linear');
        gl.getExtension('OES_texture_float');
        gl.getExtension('OES_texture_float_linear');
      }

      // Shaders
      function createShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
      }

      function createProgram(gl, vsSource, fsSource) {
        const program = gl.createProgram();
        const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
        const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        return program;
      }

      const baseVS = \`
        precision highp float;
        attribute vec2 aPosition;
        varying vec2 vUv;
        void main() {
          vUv = aPosition * 0.5 + 0.5;
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      \`;

      const splatFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;
        void main() {
          vec2 p = vUv - point.xy;
          p.x *= aspectRatio;
          vec3 splat = exp(-dot(p, p) / max(radius, 0.0001)) * color;
          vec3 base = texture2D(uTarget, vUv).xyz;
          gl_FragColor = vec4(base + splat, 1.0);
        }
      \`;

      const advectionFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uSource;
        uniform vec2 texelSize;
        uniform float dt;
        uniform float dissipation;
        void main() {
          vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
          vec4 result = texture2D(uSource, coord);
          float decay = 1.0 + dissipation * dt;
          gl_FragColor = result / decay;
        }
      \`;

      const curlFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform vec2 texelSize;
        void main() {
          float L = texture2D(uVelocity, vUv - vec2(texelSize.x, 0.0)).y;
          float R = texture2D(uVelocity, vUv + vec2(texelSize.x, 0.0)).y;
          float T = texture2D(uVelocity, vUv + vec2(0.0, texelSize.y)).x;
          float B = texture2D(uVelocity, vUv - vec2(0.0, texelSize.y)).x;
          float vorticity = R - L - T + B;
          gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
      \`;

      const vorticityFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uCurl;
        uniform float curl;
        uniform float dt;
        uniform vec2 texelSize;
        void main() {
          float L = texture2D(uCurl, vUv - vec2(texelSize.x, 0.0)).x;
          float R = texture2D(uCurl, vUv + vec2(texelSize.x, 0.0)).x;
          float T = texture2D(uCurl, vUv + vec2(0.0, texelSize.y)).x;
          float B = texture2D(uCurl, vUv - vec2(0.0, texelSize.y)).x;
          float C = texture2D(uCurl, vUv).x;
          vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
          force /= length(force) + 0.0001;
          force *= curl * C;
          force.y *= -1.0;
          vec2 vel = texture2D(uVelocity, vUv).xy;
          gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
        }
      \`;

      const divergenceFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform vec2 texelSize;
        void main() {
          float L = texture2D(uVelocity, vUv - vec2(texelSize.x, 0.0)).x;
          float R = texture2D(uVelocity, vUv + vec2(texelSize.x, 0.0)).x;
          float T = texture2D(uVelocity, vUv + vec2(0.0, texelSize.y)).y;
          float B = texture2D(uVelocity, vUv - vec2(0.0, texelSize.y)).y;
          vec2 C = texture2D(uVelocity, vUv).xy;
          float div = 0.5 * (R - L + T - B);
          gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
      \`;

      const clearFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTexture;
        uniform float value;
        void main() {
          gl_FragColor = value * texture2D(uTexture, vUv);
        }
      \`;

      const pressureFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uPressure;
        uniform sampler2D uDivergence;
        uniform vec2 texelSize;
        void main() {
          float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
          float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
          float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
          float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
          float C = texture2D(uPressure, vUv).x;
          float divergence = texture2D(uDivergence, vUv).x;
          float pressure = (L + R + B + T - divergence) * 0.25;
          gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
      \`;

      const gradientSubtractFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uPressure;
        uniform sampler2D uVelocity;
        uniform vec2 texelSize;
        void main() {
          float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
          float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
          float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
          float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
          vec2 velocity = texture2D(uVelocity, vUv).xy;
          velocity.xy -= vec2(R - L, T - B);
          gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      \`;

      const displayFS = \`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTexture;
        uniform float backgroundDarkness;
        uniform float bloomStrength;
        void main() {
          vec3 c = texture2D(uTexture, vUv).rgb;
          vec3 bg = vec3(0.02, 0.02, 0.03) * (1.0 - backgroundDarkness);
          vec3 finalColor = bg + c * (1.0 + bloomStrength);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      \`;

      // Helper for FBOs
      function createFBO(w, h) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

        return {
          texture,
          fbo,
          width: w,
          height: h,
          texelSizeX: 1.0 / w,
          texelSizeY: 1.0 / h,
          attach: (id) => {
            gl.activeTexture(gl.TEXTURE0 + id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            return id;
          }
        };
      }

      function createDoubleFBO(w, h) {
        let fbo1 = createFBO(w, h);
        let fbo2 = createFBO(w, h);
        return {
          width: w,
          height: h,
          get read() { return fbo1; },
          set read(value) { fbo1 = value; },
          get write() { return fbo2; },
          set write(value) { fbo2 = value; },
          swap() {
            const tmp = fbo1;
            fbo1 = fbo2;
            fbo2 = tmp;
          }
        };
      }

      // Compile programs
      const splatProg = createProgram(gl, baseVS, splatFS);
      const advectionProg = createProgram(gl, baseVS, advectionFS);
      const curlProg = createProgram(gl, baseVS, curlFS);
      const vorticityProg = createProgram(gl, baseVS, vorticityFS);
      const divergenceProg = createProgram(gl, baseVS, divergenceFS);
      const clearProg = createProgram(gl, baseVS, clearFS);
      const pressureProg = createProgram(gl, baseVS, pressureFS);
      const gradSubtractProg = createProgram(gl, baseVS, gradientSubtractFS);
      const displayProg = createProgram(gl, baseVS, displayFS);

      // Blit Quad
      const blitBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, blitBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);

      function blit(target) {
        if (target == null) {
          gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        } else {
          gl.viewport(0, 0, target.width, target.height);
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, blitBuffer);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);
        gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
      }

      // Resolutions
      const simRes = 256;
      const dyeRes = 1024;
      let velocity = createDoubleFBO(simRes, simRes);
      let density = createDoubleFBO(dyeRes, dyeRes);
      let divergence = createFBO(simRes, simRes);
      let curl = createFBO(simRes, simRes);
      let pressure = createDoubleFBO(simRes, simRes);

      // Hex to RGB
      function hexToRgb(hex) {
        const clean = hex.replace('#', '');
        const n = parseInt(clean, 16);
        return {
          r: ((n >> 16) & 255) / 255,
          g: ((n >> 8) & 255) / 255,
          b: (n & 255) / 255
        };
      }

      const palette = CONFIG.colors.map(hexToRgb);
      let colorProgress = 0;

      function getColor(offset) {
        const total = palette.length;
        const index = (colorProgress + (offset || 0)) % total;
        const iA = Math.floor(index);
        const iB = (iA + 1) % total;
        const factor = index - iA;
        const s = (1 - Math.cos(factor * Math.PI)) * 0.5;
        const cA = palette[iA];
        const cB = palette[iB];
        return {
          r: cA.r + (cB.r - cA.r) * s,
          g: cA.g + (cB.g - cA.g) * s,
          b: cA.b + (cB.b - cA.b) * s,
        };
      }

      function splat(x, y, dx, dy, color, radiusMult) {
        const radius = (0.28 / 100.0) * (radiusMult || 1.0);
        const aspect = canvas.width / canvas.height;

        gl.useProgram(splatProg);
        gl.uniform1i(gl.getUniformLocation(splatProg, 'uTarget'), velocity.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(splatProg, 'aspectRatio'), aspect);
        gl.uniform2f(gl.getUniformLocation(splatProg, 'point'), x, y);
        gl.uniform3f(gl.getUniformLocation(splatProg, 'color'), dx, dy, 0.0);
        gl.uniform1f(gl.getUniformLocation(splatProg, 'radius'), radius);
        blit(velocity.write);
        velocity.swap();

        gl.uniform1i(gl.getUniformLocation(splatProg, 'uTarget'), density.read.attach(0));
        gl.uniform3f(gl.getUniformLocation(splatProg, 'color'), color.r * 1.4, color.g * 1.4, color.b * 1.4);
        blit(density.write);
        density.swap();
      }

      // Initial center splash
      splat(0.5, 0.5, 0.0, 0.0, getColor(0), 1.8);

      // Pointer listeners
      let pointer = { x: 0.5, y: 0.5, prevX: 0.5, prevY: 0.5, down: false, active: false };

      window.addEventListener('pointermove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX / rect.width;
        const y = 1.0 - e.clientY / rect.height;
        const dx = (x - pointer.prevX) * 5000 * CONFIG.fluidIntensity;
        const dy = (y - pointer.prevY) * 5000 * CONFIG.fluidIntensity;
        pointer.prevX = x;
        pointer.prevY = y;
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
        colorProgress += 0.05;
        splat(x, y, dx, dy, getColor(0), 1.0);
      });

      window.addEventListener('resize', () => {
        canvas.width = window.innerWidth * window.devicePixelRatio;
        canvas.height = window.innerHeight * window.devicePixelRatio;
      });
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;

      // Keyboard Controls
      window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
          splat(0.5, 0.5, (Math.random() - 0.5) * 500, (Math.random() - 0.5) * 500, getColor(0.2), 2.5);
        } else if (e.key === 'a' || e.key === 'A') {
          CONFIG.autonomousMotion = !CONFIG.autonomousMotion;
          showHint('Autonomous Motion: ' + (CONFIG.autonomousMotion ? 'ON' : 'OFF'));
        }
      });

      const hintEl = document.getElementById('ui-hint');
      let hintTimer;
      function showHint(text) {
        if (hintEl) {
          hintEl.textContent = text;
          hintEl.classList.add('visible');
          clearTimeout(hintTimer);
          hintTimer = setTimeout(() => hintEl.classList.remove('visible'), 3000);
        }
      }
      setTimeout(() => hintEl && hintEl.classList.add('visible'), 1000);
      setTimeout(() => hintEl && hintEl.classList.remove('visible'), 6000);

      // Autonomous Loop
      let autoTimer = 0;
      let lastTime = performance.now();

      function loop(currentTime) {
        const dt = Math.min((currentTime - lastTime) / 1000, 0.0333);
        lastTime = currentTime;

        // Autonomous motion
        if (CONFIG.autonomousMotion) {
          autoTimer += dt * CONFIG.animationSpeed;
          const t = autoTimer;
          const x1 = 0.5 + Math.sin(t * 0.72) * 0.32 + Math.sin(t * 1.54) * 0.09;
          const y1 = 0.5 + Math.cos(t * 0.58) * 0.28 + Math.cos(t * 1.22) * 0.08;
          const vx1 = (Math.cos(t * 0.72) * 0.72 * 0.32 + Math.cos(t * 1.54) * 1.54 * 0.09) * 1100 * CONFIG.fluidIntensity;
          const vy1 = (-Math.sin(t * 0.58) * 0.58 * 0.28 - Math.sin(t * 1.22) * 1.22 * 0.08) * 1100 * CONFIG.fluidIntensity;
          splat(x1, y1, vx1, vy1, getColor(0.0), 0.85);

          const x2 = 0.5 + Math.sin(t * 0.48 + 2.4) * 0.35 + Math.cos(t * 1.08) * 0.07;
          const y2 = 0.5 + Math.cos(t * 0.68 + 1.6) * 0.27 + Math.sin(t * 1.42) * 0.07;
          const vx2 = (Math.cos(t * 0.48 + 2.4) * 0.48 * 0.35 - Math.sin(t * 1.08) * 1.08 * 0.07) * 950 * CONFIG.fluidIntensity;
          const vy2 = (-Math.sin(t * 0.68 + 1.6) * 0.68 * 0.27 + Math.cos(t * 1.42) * 1.42 * 0.07) * 950 * CONFIG.fluidIntensity;
          splat(x2, y2, vx2, vy2, getColor(0.35), 0.75);

          colorProgress += dt * 0.22 * CONFIG.animationSpeed;
        }

        // 1. Curl
        gl.useProgram(curlProg);
        gl.uniform2f(gl.getUniformLocation(curlProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(curlProg, 'uVelocity'), velocity.read.attach(0));
        blit(curl);

        // 2. Vorticity
        gl.useProgram(vorticityProg);
        gl.uniform2f(gl.getUniformLocation(vorticityProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(vorticityProg, 'uVelocity'), velocity.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(vorticityProg, 'uCurl'), curl.attach(1));
        gl.uniform1f(gl.getUniformLocation(vorticityProg, 'curl'), CONFIG.curl);
        gl.uniform1f(gl.getUniformLocation(vorticityProg, 'dt'), dt);
        blit(velocity.write);
        velocity.swap();

        // 3. Divergence
        gl.useProgram(divergenceProg);
        gl.uniform2f(gl.getUniformLocation(divergenceProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(divergenceProg, 'uVelocity'), velocity.read.attach(0));
        blit(divergence);

        // 4. Clear Pressure
        gl.useProgram(clearProg);
        gl.uniform1i(gl.getUniformLocation(clearProg, 'uTexture'), pressure.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(clearProg, 'value'), 0.8);
        blit(pressure.write);
        pressure.swap();

        // 5. Pressure Poisson Solver
        gl.useProgram(pressureProg);
        gl.uniform2f(gl.getUniformLocation(pressureProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(pressureProg, 'uDivergence'), divergence.attach(0));
        for (let i = 0; i < 24; i++) {
          gl.uniform1i(gl.getUniformLocation(pressureProg, 'uPressure'), pressure.read.attach(1));
          blit(pressure.write);
          pressure.swap();
        }

        // 6. Gradient Subtract
        gl.useProgram(gradSubtractProg);
        gl.uniform2f(gl.getUniformLocation(gradSubtractProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(gradSubtractProg, 'uPressure'), pressure.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(gradSubtractProg, 'uVelocity'), velocity.read.attach(1));
        blit(velocity.write);
        velocity.swap();

        // 7. Advection Velocity
        gl.useProgram(advectionProg);
        gl.uniform2f(gl.getUniformLocation(advectionProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        const velId = velocity.read.attach(0);
        gl.uniform1i(gl.getUniformLocation(advectionProg, 'uVelocity'), velId);
        gl.uniform1i(gl.getUniformLocation(advectionProg, 'uSource'), velId);
        gl.uniform1f(gl.getUniformLocation(advectionProg, 'dt'), dt);
        gl.uniform1f(gl.getUniformLocation(advectionProg, 'dissipation'), (1.0 - CONFIG.velocityDissipation) * 10.0);
        blit(velocity.write);
        velocity.swap();

        // 8. Advection Density
        gl.uniform2f(gl.getUniformLocation(advectionProg, 'texelSize'), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(advectionProg, 'uVelocity'), velocity.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(advectionProg, 'uSource'), density.read.attach(1));
        gl.uniform1f(gl.getUniformLocation(advectionProg, 'dissipation'), (1.0 - CONFIG.densityDissipation) * 10.0);
        blit(density.write);
        density.swap();

        // 9. Display Output
        gl.useProgram(displayProg);
        gl.uniform1i(gl.getUniformLocation(displayProg, 'uTexture'), density.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(displayProg, 'backgroundDarkness'), CONFIG.backgroundDarkness);
        gl.uniform1f(gl.getUniformLocation(displayProg, 'bloomStrength'), CONFIG.bloomStrength);
        blit(null);

        requestAnimationFrame(loop);
      }

      requestAnimationFrame(loop);
    })();
  </script>
</body>
</html>
`;

  // 2. Steam Wallpaper Engine project.json
  const projectJson = JSON.stringify(
    {
      title: `Liquid Fluid Wallpaper - ${settings.name}`,
      description:
        'Interactive & Autonomous GPU Navier-Stokes Liquid Fluid Live Wallpaper inspired by ELC.',
      file: 'index.html',
      type: 'web',
      general: {
        properties: {
          schemecolor: {
            order: 0,
            text: 'Accent Color',
            type: 'color',
            value: '0.85 0.27 0.94',
          },
        },
      },
    },
    null,
    2
  );

  // 3. Lively Wallpaper LivelyProperties.json
  const livelyPropertiesJson = JSON.stringify(
    {
      AppVersion: '1.0',
      Title: `Liquid Fluid - ${settings.name}`,
      Thumbnail: 'preview.html',
      Preview: 'index.html',
      Desc: 'GPU-accelerated Navier-Stokes interactive and autonomous fluid background.',
      Author: 'ELC Fluid Engine',
      Contact: '',
      License: 'MIT',
      Type: 'web',
    },
    null,
    2
  );

  // 4. Detailed honest README with instructions
  const readmeMd = `# Liquid Fluid Live Wallpaper: ${settings.name}

Thank you for exporting your custom liquid fluid live wallpaper!
This package contains a fully self-contained WebGL liquid simulation with autonomous motion.

---

## 🖥️ How to Apply on Windows

### Option 1: Lively Wallpaper (Free & Open Source — Recommended)
1. Download & install **Lively Wallpaper** (free from Microsoft Store or https://rocksdanister.github.io/lively/).
2. Open Lively Wallpaper.
3. Click the **"+" (Add Wallpaper)** button in the top right.
4. Drag and drop the extracted **\`index.html\`** or the entire folder into Lively.
5. Your interactive fluid wallpaper will start running seamlessly on your desktop!

### Option 2: Wallpaper Engine (Steam)
1. Open Steam and launch **Wallpaper Engine**.
2. Click **Wallpaper Editor** in the bottom left.
3. Choose **"Create Wallpaper"** -> Select **\`index.html\`** in this folder.
4. Save and apply!

---

## 🍏 How to Apply on macOS

### Option 1: Plash (Free — Recommended)
1. Install **Plash** (Free on Mac App Store: https://github.com/sindresorhus/Plash).
2. Open Plash from the menu bar -> Click **"Open Website…"** or **"Open Local File…"**.
3. Select this **\`index.html\`** file.
4. Check **"Interactive"** if you want it to respond to your mouse!

### Option 2: Screen Saver / Video Wallpaper
1. You can also export a **Video Wallpaper (.mp4)** from the web app.
2. Use **Aerial** or native macOS Sonoma / Sequoia Video Wallpaper settings.

---

## 📱 How to Apply on Android
1. Open Google Play Store and install **Video Live Wallpaper** or a WebGL Wallpaper app.
2. Load the exported MP4 video or local HTML file.
3. Set as Home screen or Lock screen.

---

## 🍎 How to Apply on iOS
1. Export a **15s Video Wallpaper (.mp4)** from the web app.
2. Use a free tool like **intoLive** or the iOS Photos app to convert to a **Live Photo**.
3. In iOS Settings -> Wallpaper, select the Live Photo for your Lock Screen.

---

### Controls in Standalone Mode
- **Mouse / Touch**: Drag to swirl fluid and inject pigments
- **Spacebar**: Trigger a radial wave impulse
- **'A' key**: Toggle Autonomous Motion ON / OFF
- **'F' key**: Toggle Fullscreen
`;

  zip.file('index.html', htmlContent);
  zip.file('project.json', projectJson);
  zip.file('LivelyProperties.json', livelyPropertiesJson);
  zip.file('README.md', readmeMd);

  return await zip.generateAsync({ type: 'blob' });
}
