import { ColorPreset, ColorRGB } from '../types.ts';

// Helper to convert hex to normalized ColorRGB (0 - 1)
export function hexToRGB(hex: string): ColorRGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  const r = ((bigint >> 16) & 255) / 255;
  const g = ((bigint >> 8) & 255) / 255;
  const b = (bigint & 255) / 255;
  return { r, g, b };
}

// Helper to convert ColorRGB back to hex
export function rgbToHex(rgb: ColorRGB): string {
  const r = Math.round(Math.min(Math.max(rgb.r, 0), 1) * 255).toString(16).padStart(2, '0');
  const g = Math.round(Math.min(Math.max(rgb.g, 0), 1) * 255).toString(16).padStart(2, '0');
  const b = Math.round(Math.min(Math.max(rgb.b, 0), 1) * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'elc-dark-luxury',
    name: 'ELC Obsidian Silk',
    subtitle: 'Signature reference aesthetic',
    description: 'Deep obsidian surface infused with fluid rose quartz, electric violet, and molten amber.',
    accentHex: '#d946ef',
    customHexes: ['#e11d48', '#9333ea', '#3b82f6', '#f59e0b', '#ec4899'],
    colors: [
      hexToRGB('#e11d48'), // Deep Rose
      hexToRGB('#9333ea'), // Ethereal Violet
      hexToRGB('#3b82f6'), // Electric Cobalt
      hexToRGB('#f59e0b'), // Warm Amber
      hexToRGB('#ec4899'), // Luminous Pink
    ],
    darkness: 0.95,
    bloom: 0.25,
  },
  {
    id: 'lavender',
    name: 'Lavender',
    subtitle: 'Wisteria & amethyst mist',
    description: 'Soft luminous lavender, deep wisteria, amethyst velvet, and subtle lilac glow.',
    accentHex: '#c084fc',
    customHexes: ['#a855f7', '#c084fc', '#818cf8', '#e879f9', '#6366f1'],
    colors: [
      hexToRGB('#a855f7'), // Royal Violet
      hexToRGB('#c084fc'), // Soft Lavender
      hexToRGB('#818cf8'), // Periwinkle
      hexToRGB('#e879f9'), // Lilac Bloom
      hexToRGB('#6366f1'), // Indigo Accent
    ],
    darkness: 0.95,
    bloom: 0.32,
  },
  {
    id: 'aurora',
    name: 'Aurora',
    subtitle: 'Boreal lights & ionosphere',
    description: 'Bioluminescent boreal cyan, polar emerald, celestial indigo, and twilight violet.',
    accentHex: '#00f2fe',
    customHexes: ['#00f2fe', '#10b981', '#6366f1', '#06b6d4', '#8b5cf6'],
    colors: [
      hexToRGB('#00f2fe'), // Polar Cyan
      hexToRGB('#10b981'), // Boreal Green
      hexToRGB('#6366f1'), // Indigo Sky
      hexToRGB('#06b6d4'), // Electric Teal
      hexToRGB('#8b5cf6'), // Violet Ribbon
    ],
    darkness: 0.95,
    bloom: 0.38,
  },
  {
    id: 'ocean',
    name: 'Ocean',
    subtitle: 'Abyssal currents & sapphire',
    description: 'Deep oceanic trench sapphire, swirling aquamarine, turquoise currents, and seafoam.',
    accentHex: '#0ea5e9',
    customHexes: ['#0284c7', '#06b6d4', '#38bdf8', '#1e40af', '#67e8f9'],
    colors: [
      hexToRGB('#0284c7'), // Sapphire
      hexToRGB('#06b6d4'), // Deep Cyan
      hexToRGB('#38bdf8'), // Bright Azure
      hexToRGB('#1e40af'), // Abyss Blue
      hexToRGB('#67e8f9'), // Seafoam Sheen
    ],
    darkness: 0.96,
    bloom: 0.28,
  },
  {
    id: 'sunset',
    name: 'Sunset',
    subtitle: 'Molten dusk & golden horizon',
    description: 'Radiant magenta, burning coral, molten gold, and dusky peach blending like liquid velvet.',
    accentHex: '#f43f5e',
    customHexes: ['#f43f5e', '#fb923c', '#fbbf24', '#d946ef', '#f97316'],
    colors: [
      hexToRGB('#f43f5e'), // Coral Flame
      hexToRGB('#fb923c'), // Peach Orange
      hexToRGB('#fbbf24'), // Molten Gold
      hexToRGB('#d946ef'), // Orchid Pink
      hexToRGB('#f97316'), // Amber Dusk
    ],
    darkness: 0.94,
    bloom: 0.35,
  },
  {
    id: 'emerald',
    name: 'Emerald',
    subtitle: 'Lush jade & bioluminescence',
    description: 'Deep emerald pool, radiant mint, crystalline jade, and bioluminescent seafoam.',
    accentHex: '#10b981',
    customHexes: ['#10b981', '#059669', '#14b8a6', '#34d399', '#047857'],
    colors: [
      hexToRGB('#10b981'), // Emerald
      hexToRGB('#059669'), // Jade
      hexToRGB('#14b8a6'), // Deep Teal
      hexToRGB('#34d399'), // Mint Sheen
      hexToRGB('#047857'), // Forest Depth
    ],
    darkness: 0.97,
    bloom: 0.28,
  },
  {
    id: 'monochrome',
    name: 'Monochrome',
    subtitle: 'Liquid mercury & specular silver',
    description: 'Silvery specular liquid metallic ripples, pure pearlescent white highlights, and slate steel.',
    accentHex: '#e2e8f0',
    customHexes: ['#ffffff', '#cbd5e1', '#94a3b8', '#64748b', '#475569'],
    colors: [
      hexToRGB('#ffffff'), // Pure White Sheen
      hexToRGB('#cbd5e1'), // Liquid Silver
      hexToRGB('#94a3b8'), // Slate
      hexToRGB('#64748b'), // Deep Steel
      hexToRGB('#475569'), // Carbon Charcoal
    ],
    darkness: 0.98,
    bloom: 0.2,
  },
];

