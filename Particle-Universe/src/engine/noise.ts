/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Fast 2D/3D Simplex & Perlin Noise Generator
// Based on Stefan Gustavson's Simplex Noise with optimized lookups for 60fps real-time flow fields

const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;

const p = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  p[i] = Math.floor(Math.random() * 256);
}

// To remove the need for index wrapping, double the permutation table length
const perm = new Uint8Array(512);
const permMod12 = new Uint8Array(512);
for (let i = 0; i < 512; i++) {
  perm[i] = p[i & 255];
  permMod12[i] = (perm[i] % 12);
}

const grad3 = new Float32Array([
  1, 1, 0,
  -1, 1, 0,
  1, -1, 0,
  -1, -1, 0,
  1, 0, 1,
  -1, 0, 1,
  1, 0, -1,
  -1, 0, -1,
  0, 1, 1,
  0, -1, 1,
  0, 1, -1,
  0, -1, -1
]);

export function noise2D(xin: number, yin: number): number {
  let n0 = 0;
  let n1 = 0;
  let n2 = 0;

  // Skew the input space to determine which simplex cell we're in
  const s = (xin + yin) * F2;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const t = (i + j) * G2;
  const X0 = i - t; // Unskew the cell origin back to (x,y) space
  const Y0 = j - t;
  const x0 = xin - X0; // The x,y distances from the cell origin
  const y0 = yin - Y0;

  // For the 2D case, the simplex shape is an equilateral triangle.
  // Determine which simplex we are in.
  let i1: number;
  let j1: number;
  if (x0 > y0) {
    i1 = 1;
    j1 = 0;
  } else {
    i1 = 0;
    j1 = 1;
  }

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1.0 + 2.0 * G2;
  const y2 = y0 - 1.0 + 2.0 * G2;

  // Work out the hashed gradient indices of the three simplex corners
  const ii = i & 255;
  const jj = j & 255;
  const gi0 = permMod12[ii + perm[jj]] * 3;
  const gi1 = permMod12[ii + i1 + perm[jj + j1]] * 3;
  const gi2 = permMod12[ii + 1 + perm[jj + 1]] * 3;

  // Calculate the contribution from the three corners
  let t0 = 0.5 - x0 * x0 - y0 * y0;
  if (t0 >= 0) {
    t0 *= t0;
    n0 = t0 * t0 * (grad3[gi0] * x0 + grad3[gi0 + 1] * y0);
  }

  let t1 = 0.5 - x1 * x1 - y1 * y1;
  if (t1 >= 0) {
    t1 *= t1;
    n1 = t1 * t1 * (grad3[gi1] * x1 + grad3[gi1 + 1] * y1);
  }

  let t2 = 0.5 - x2 * x2 - y2 * y2;
  if (t2 >= 0) {
    t2 *= t2;
    n2 = t2 * t2 * (grad3[gi2] * x2 + grad3[gi2 + 1] * y2);
  }

  // Add contributions from each corner to get the final noise value.
  // The result is scaled to return values in the interval [-1,1].
  return 70.0 * (n0 + n1 + n2);
}

/**
 * Procedural Curl Noise for organic, divergence-free fluid vortices
 */
export function getCurlNoise(x: number, y: number, time: number, scale = 0.003): { vx: number; vy: number } {
  const eps = 0.01;
  const sx = x * scale;
  const sy = y * scale;
  const st = time * 0.0003;

  // Partial derivatives of noise potential
  const n1 = noise2D(sx, sy + eps + st);
  const n2 = noise2D(sx, sy - eps + st);
  const n3 = noise2D(sx + eps, sy + st);
  const n4 = noise2D(sx - eps, sy + st);

  const vx = (n1 - n2) / (2 * eps);
  const vy = -(n3 - n4) / (2 * eps);

  return { vx, vy };
}
