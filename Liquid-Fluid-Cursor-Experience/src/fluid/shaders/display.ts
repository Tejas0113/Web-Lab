export const displayShader = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform sampler2D uVelocity;
  uniform vec2 texelSize;
  uniform float brightness;
  uniform float contrast;
  uniform float colorIntensity;
  uniform float backgroundDarkness;
  uniform float bloomStrength;
  uniform float specularSheen;
  uniform int dithering;

  // Triangular noise dithering to eliminate 8-bit banding in dark gradients
  float dither(vec2 uv) {
    return fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453) * (1.0 / 255.0);
  }

  void main () {
    vec4 dye = texture2D(uTexture, vUv);

    // Multi-tap soft bloom diffusion sample
    vec4 bloom = (
      texture2D(uTexture, vL) +
      texture2D(uTexture, vR) +
      texture2D(uTexture, vT) +
      texture2D(uTexture, vB)
    ) * 0.25;

    // Blend main dye with soft luminous bloom
    vec3 c = mix(dye.rgb, bloom.rgb, bloomStrength * 0.5) + bloom.rgb * (bloomStrength * 0.6);
    c *= colorIntensity;

    // Specular liquid surface sheen calculation based on density curvature
    if (specularSheen > 0.0) {
      float dL = length(texture2D(uTexture, vL).rgb);
      float dR = length(texture2D(uTexture, vR).rgb);
      float dT = length(texture2D(uTexture, vT).rgb);
      float dB = length(texture2D(uTexture, vB).rgb);
      
      vec3 normal = normalize(vec3(dL - dR, dB - dT, 0.04));
      vec3 lightDir = normalize(vec3(0.3, 0.5, 0.8));
      float spec = pow(max(dot(normal, lightDir), 0.0), 12.0) * specularSheen;
      c += vec3(spec * 0.5);
    }

    // Dynamic contrast & brightness adjustment
    c = pow(c, vec3(1.0 / contrast));
    c *= brightness;

    // Obsidian base background (e.g., #08080a with subtle dark tint)
    vec3 bg = vec3(0.031, 0.031, 0.039) * (1.0 - backgroundDarkness * 0.6);
    
    // Soft organic blending into dark canvas
    float alpha = clamp(max(max(c.r, c.g), c.b) * 1.5, 0.0, 1.0);
    vec3 finalColor = mix(bg, c, alpha);

    // Dithering pass
    if (dithering == 1) {
      finalColor += dither(vUv) - (0.5 / 255.0);
    }

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;
