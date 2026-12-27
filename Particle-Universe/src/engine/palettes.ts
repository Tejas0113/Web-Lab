/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ColorPreset, ColorStop } from '../types';

export const COLOR_PALETTES: Record<ColorPreset, ColorStop[]> = {
  cosmic: [
    { r: 99, g: 102, b: 241 }, // Indigo
    { r: 168, g: 85, b: 247 }, // Purple
    { r: 236, g: 72, b: 153 }, // Pink
    { r: 56, g: 189, b: 248 }, // Sky blue
    { r: 255, g: 255, b: 255 }, // Star white
  ],
  neon: [
    { r: 6, g: 255, b: 165 },  // Electric Mint
    { r: 0, g: 240, b: 255 },  // Cyber Cyan
    { r: 255, g: 0, b: 128 },  // Hot Magenta
    { r: 255, g: 220, b: 0 },  // Laser Yellow
    { r: 176, g: 38, b: 255 }, // Neon Violet
  ],
  ocean: [
    { r: 14, g: 165, b: 233 }, // Sky
    { r: 6, g: 182, b: 212 },  // Cyan
    { r: 20, g: 184, b: 166 }, // Teal
    { r: 59, g: 130, b: 246 }, // Blue
    { r: 186, g: 230, b: 253 }, // Seafoam white
  ],
  fire: [
    { r: 239, g: 68, b: 68 },  // Red
    { r: 249, g: 115, b: 22 }, // Orange
    { r: 245, g: 158, b: 11 }, // Amber
    { r: 253, g: 224, b: 71 }, // Yellow
    { r: 255, g: 255, b: 240 }, // Core white
  ],
  aurora: [
    { r: 52, g: 211, b: 153 }, // Emerald green
    { r: 45, g: 212, b: 191 }, // Teal
    { r: 129, g: 140, b: 248 }, // Indigo
    { r: 192, g: 132, b: 252 }, // Lavender
    { r: 244, g: 114, b: 182 }, // Rose
  ],
  monochrome: [
    { r: 255, g: 255, b: 255 }, // Pure White
    { r: 226, g: 232, b: 240 }, // Slate 200
    { r: 203, g: 213, b: 225 }, // Slate 300
    { r: 148, g: 163, b: 184 }, // Slate 400
    { r: 100, g: 116, b: 139 }, // Slate 500
  ],
  custom: [
    { r: 56, g: 189, b: 248 },
    { r: 129, g: 140, b: 248 },
    { r: 255, g: 255, b: 255 },
  ],
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return { r: 56, g: 189, b: 248 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function getRandomColor(preset: ColorPreset, customColorHex: string): { r: number; g: number; b: number } {
  if (preset === 'custom') {
    const base = hexToRgb(customColorHex);
    // Add subtle variation
    const variation = (Math.random() - 0.5) * 40;
    return {
      r: Math.max(0, Math.min(255, Math.floor(base.r + variation))),
      g: Math.max(0, Math.min(255, Math.floor(base.g + variation))),
      b: Math.max(0, Math.min(255, Math.floor(base.b + variation))),
    };
  }

  const palette = COLOR_PALETTES[preset] || COLOR_PALETTES.cosmic;
  const stop = palette[Math.floor(Math.random() * palette.length)];
  return { r: stop.r, g: stop.g, b: stop.b };
}
