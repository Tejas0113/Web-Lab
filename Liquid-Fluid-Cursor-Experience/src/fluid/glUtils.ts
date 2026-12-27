export interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

export interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

export interface GLContextInfo {
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  isWebGL2: boolean;
  halfFloatTexType: number;
  formatRGBA: { internalFormat: number; format: number };
  formatRG: { internalFormat: number; format: number };
  formatR: { internalFormat: number; format: number };
  supportLinearFiltering: boolean;
}

export function getWebGLContext(canvas: HTMLCanvasElement): GLContextInfo | null {
  const params: WebGLContextAttributes = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  };

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = canvas.getContext('webgl2', params) as WebGL2RenderingContext;
  const isWebGL2 = Boolean(gl);

  if (!gl) {
    gl = (canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params)) as WebGLRenderingContext;
  }

  if (!gl) {
    console.error('WebGL is not supported on this device/browser.');
    return null;
  }

  let halfFloat: any;
  let supportLinearFiltering = false;
  let halfFloatTexType: number;

  if (isWebGL2) {
    const gl2 = gl as WebGL2RenderingContext;
    gl2.getExtension('EXT_color_buffer_float');
    supportLinearFiltering = Boolean(gl2.getExtension('OES_texture_float_linear'));
    halfFloatTexType = gl2.HALF_FLOAT;
  } else {
    const gl1 = gl as WebGLRenderingContext;
    halfFloat = gl1.getExtension('OES_texture_half_float');
    const halfFloatLinear = gl1.getExtension('OES_texture_half_float_linear');
    supportLinearFiltering = Boolean(halfFloatLinear);
    halfFloatTexType = halfFloat ? halfFloat.HALF_FLOAT_OES : gl1.UNSIGNED_BYTE;
  }

  let formatRGBA: { internalFormat: number; format: number };
  let formatRG: { internalFormat: number; format: number };
  let formatR: { internalFormat: number; format: number };

  if (isWebGL2) {
    const gl2 = gl as WebGL2RenderingContext;
    formatRGBA = { internalFormat: gl2.RGBA16F, format: gl2.RGBA };
    formatRG = { internalFormat: gl2.RG16F, format: gl2.RG };
    formatR = { internalFormat: gl2.R16F, format: gl2.RED };
  } else {
    formatRGBA = { internalFormat: gl.RGBA, format: gl.RGBA };
    formatRG = { internalFormat: gl.RGBA, format: gl.RGBA };
    formatR = { internalFormat: gl.RGBA, format: gl.RGBA };
  }

  return {
    gl,
    isWebGL2,
    halfFloatTexType,
    formatRGBA,
    formatRG,
    formatR,
    supportLinearFiltering,
  };
}

export class Program {
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation> = {};

  constructor(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    vertexShaderSource: string,
    fragmentShaderSource: string,
    keywords?: string[]
  ) {
    this.gl = gl;

    let modifiedFragSource = fragmentShaderSource;
    if (keywords && keywords.length > 0) {
      let defines = '';
      for (const kw of keywords) {
        defines += `#define ${kw}\n`;
      }
      modifiedFragSource = defines + fragmentShaderSource;
    }

    const vShader = this.compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fShader = this.compileShader(gl.FRAGMENT_SHADER, modifiedFragSource);

    const prg = gl.createProgram()!;
    gl.attachShader(prg, vShader);
    gl.attachShader(prg, fShader);
    gl.linkProgram(prg);

    if (!gl.getProgramParameter(prg, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prg));
    }

    this.program = prg;

    const uniformCount = gl.getProgramParameter(prg, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < uniformCount; i++) {
      const uniformInfo = gl.getActiveUniform(prg, i);
      if (uniformInfo) {
        this.uniforms[uniformInfo.name] = gl.getUniformLocation(prg, uniformInfo.name)!;
      }
    }
  }

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  bind(): void {
    this.gl.useProgram(this.program);
  }
}

export function createFBO(
  glInfo: GLContextInfo,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number
): FBO {
  const { gl } = glInfo;
  gl.activeTexture(gl.TEXTURE0);
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const texelSizeX = 1.0 / w;
  const texelSizeY = 1.0 / h;

  return {
    texture,
    fbo,
    width: w,
    height: h,
    texelSizeX,
    texelSizeY,
    attach(id: number) {
      gl.activeTexture(gl.TEXTURE0 + id);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return id;
    },
  };
}

export function createDoubleFBO(
  glInfo: GLContextInfo,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number
): DoubleFBO {
  let fbo1 = createFBO(glInfo, w, h, internalFormat, format, type, filter);
  let fbo2 = createFBO(glInfo, w, h, internalFormat, format, type, filter);

  return {
    width: w,
    height: h,
    texelSizeX: fbo1.texelSizeX,
    texelSizeY: fbo1.texelSizeY,
    get read() {
      return fbo1;
    },
    set read(value) {
      fbo1 = value;
    },
    get write() {
      return fbo2;
    },
    set write(value) {
      fbo2 = value;
    },
    swap() {
      const temp = fbo1;
      fbo1 = fbo2;
      fbo2 = temp;
    },
  };
}

export function resizeFBO(
  glInfo: GLContextInfo,
  target: FBO,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number
): FBO {
  const newFBO = createFBO(glInfo, w, h, internalFormat, format, type, filter);
  glInfo.gl.deleteTexture(target.texture);
  glInfo.gl.deleteFramebuffer(target.fbo);
  return newFBO;
}

export function resizeDoubleFBO(
  glInfo: GLContextInfo,
  target: DoubleFBO,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number
): DoubleFBO {
  if (target.width === w && target.height === h) return target;
  target.read = resizeFBO(glInfo, target.read, w, h, internalFormat, format, type, filter);
  target.write = resizeFBO(glInfo, target.write, w, h, internalFormat, format, type, filter);
  target.width = w;
  target.height = h;
  target.texelSizeX = 1.0 / w;
  target.texelSizeY = 1.0 / h;
  return target;
}
