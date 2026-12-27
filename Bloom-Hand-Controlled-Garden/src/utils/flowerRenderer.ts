import { FlowerInstance, FlowerLeaf, FlowerPetal, FlowerType } from '../types';

export const FLOWER_PALETTES: Record<FlowerType, { primary: string[]; secondary: string[]; center: string[] }> = {
  TULIP: {
    primary: ['#E11D48', '#F43F5E', '#FB7185', '#D946EF', '#C026D3', '#F97316', '#EA580C'],
    secondary: ['#FDA4AF', '#FBCFE8', '#FDE047', '#FEF08A', '#FECDD3'],
    center: ['#FACC15', '#EAB308', '#713F12']
  },
  DAISY: {
    primary: ['#FFFFFF', '#F8FAFC', '#F1F5F9', '#FEF08A', '#E0F2FE'],
    secondary: ['#E2E8F0', '#CBD5E1', '#FEF9C3', '#BAE6FD'],
    center: ['#EAB308', '#CA8A04', '#A16207']
  },
  SUNFLOWER: {
    primary: ['#FACC15', '#EAB308', '#F59E0B', '#D97706'],
    secondary: ['#FEF08A', '#FDE047', '#FB923C'],
    center: ['#451A03', '#78350F', '#92400E', '#B45309']
  },
  ROSE: {
    primary: ['#BE123C', '#E11D48', '#9F1239', '#881337', '#DB2777'],
    secondary: ['#FB7185', '#FDA4AF', '#F472B6', '#FBCFE8'],
    center: ['#881337', '#4C0519', '#FDE047']
  },
  CHERRY_BLOSSOM: {
    primary: ['#F472B6', '#EC4899', '#FB7185', '#F9A8D4'],
    secondary: ['#FCE7F3', '#FDF2F8', '#FFFFFF', '#FEE2E2'],
    center: ['#BE185D', '#9D174D', '#FDE047']
  },
  FANTASY_LOTUS: {
    primary: ['#06B6D4', '#0EA5E9', '#8B5CF6', '#A855F7', '#EC4899'],
    secondary: ['#67E8F9', '#38BDF8', '#C084FC', '#F472B6', '#FFFFFF'],
    center: ['#F0ABFC', '#67E8F9', '#FEF08A']
  },
  LAVENDER: {
    primary: ['#8B5CF6', '#7C3AED', '#6D28D9', '#A78BFA'],
    secondary: ['#C4B5FD', '#DDD6FE', '#EDE9FE'],
    center: ['#5B21B6', '#4C1D95']
  },
  COSMOS: {
    primary: ['#EC4899', '#DB2777', '#BE185D', '#F43F5E', '#A855F7'],
    secondary: ['#FBCFE8', '#FCE7F3', '#FFFFFF', '#FED7AA'],
    center: ['#EAB308', '#CA8A04', '#713F12']
  }
};

const FLOWER_TYPES: FlowerType[] = [
  'TULIP',
  'DAISY',
  'SUNFLOWER',
  'ROSE',
  'CHERRY_BLOSSOM',
  'FANTASY_LOTUS',
  'LAVENDER',
  'COSMOS'
];

export function getRandomFlowerType(): FlowerType {
  return FLOWER_TYPES[Math.floor(Math.random() * FLOWER_TYPES.length)];
}

export function createFlowerInstance(
  x: number,
  y: number,
  canvasHeight: number,
  type: FlowerType = getRandomFlowerType()
): FlowerInstance {
  const palette = FLOWER_PALETTES[type];
  const primaryColor = palette.primary[Math.floor(Math.random() * palette.primary.length)];
  const secondaryColor = palette.secondary[Math.floor(Math.random() * palette.secondary.length)];
  const centerColor = palette.center[Math.floor(Math.random() * palette.center.length)];

  // Ground base is either bottom edge or slightly below the plant
  const baseY = Math.min(canvasHeight, y + 120 + Math.random() * 100);
  const stemHeight = baseY - y;

  const leavesCount = Math.floor(Math.random() * 2) + 2;
  const leaves: FlowerLeaf[] = [];
  for (let i = 0; i < leavesCount; i++) {
    leaves.push({
      position: 0.25 + (i / leavesCount) * 0.5 + (Math.random() * 0.1 - 0.05),
      side: i % 2 === 0 ? 1 : -1,
      size: 16 + Math.random() * 14,
      angle: (Math.PI / 4) + (Math.random() * 0.2 - 0.1),
      curve: 0.3 + Math.random() * 0.3
    });
  }

  // Petals generation
  let petalCount = 8;
  if (type === 'DAISY') petalCount = 16 + Math.floor(Math.random() * 8);
  else if (type === 'SUNFLOWER') petalCount = 20 + Math.floor(Math.random() * 6);
  else if (type === 'CHERRY_BLOSSOM') petalCount = 5;
  else if (type === 'TULIP') petalCount = 6;
  else if (type === 'ROSE') petalCount = 18;
  else if (type === 'FANTASY_LOTUS') petalCount = 12;
  else if (type === 'COSMOS') petalCount = 8;
  else if (type === 'LAVENDER') petalCount = 24;

  const petals: FlowerPetal[] = [];
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * (Math.PI * 2) + (Math.random() * 0.08 - 0.04);
    petals.push({
      angle,
      length: 22 + Math.random() * 12,
      width: 10 + Math.random() * 6,
      color: primaryColor,
      accentColor: secondaryColor
    });
  }

  const stemColors = ['#15803D', '#16A34A', '#22C55E', '#4D7C0F', '#65A30D'];
  const stemColor = stemColors[Math.floor(Math.random() * stemColors.length)];

  return {
    id: `flower_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    x,
    y,
    baseY,
    type,
    primaryColor,
    secondaryColor,
    centerColor,
    stemColor,
    scale: 0,
    targetScale: 0.8 + Math.random() * 0.45,
    rotation: (Math.random() * 0.4 - 0.2),
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 1.2 + Math.random() * 1.5,
    stemHeight,
    stemCurvature: (Math.random() * 40 - 20),
    leaves,
    petalCount,
    petals,
    growthProgress: 0,
    growthSpeed: 1.2 + Math.random() * 0.5,
    state: 'GROWING',
    birthTime: performance.now(),
    dissolveProgress: 0,
    glowIntensity: type === 'FANTASY_LOTUS' ? 0.8 : 0.2,
    hoverReaction: 0
  };
}

/**
 * Draws a stylized procedural flower bloom directly at the target coordinate (AR / Face Cam)
 */
export function renderFlower(
  ctx: CanvasRenderingContext2D,
  flower: FlowerInstance,
  time: number,
  isNight: boolean = false
) {
  if (flower.state === 'REMOVED') return;

  ctx.save();

  // Gentle organic floating sway and subtle breathing pulse
  const swayAmount = 0.04;
  const dynamicSway = Math.sin(time * flower.swaySpeed + flower.swayPhase) * swayAmount + flower.hoverReaction * 0.12;
  const currentScale = flower.scale * (flower.state === 'DISSOLVING' ? Math.max(0, 1 - flower.dissolveProgress * 0.8) : 1);
  const alpha = flower.state === 'DISSOLVING' ? Math.max(0, 1 - flower.dissolveProgress) : 1;

  ctx.globalAlpha = alpha;

  const posX = flower.x + Math.sin(time * flower.swaySpeed + flower.swayPhase) * 3;
  const posY = flower.y + Math.cos(time * flower.swaySpeed + flower.swayPhase) * 2;

  // Smooth blossom expansion from seed point directly at fingertip/cursor
  const bloomProg = Math.min(1, Math.max(0, flower.growthProgress));
  const easedBloom = Math.max(0.001, easeOutBack(bloomProg));
  const flowerSize = Math.max(0.001, currentScale * easedBloom);

  ctx.save();
  ctx.translate(posX, posY);
  ctx.rotate(flower.rotation + dynamicSway);
  ctx.scale(flowerSize, flowerSize);

  // Radiant botanical glow / aura around the blooming flower
  const glowRad = Math.max(10, 38 * (flower.glowIntensity || 0.6));
  const outerGlow = Math.max(15, glowRad + 22);
  const glowGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, outerGlow);
  glowGrad.addColorStop(0, flower.primaryColor + (isNight ? 'B3' : '88'));
  glowGrad.addColorStop(0.5, flower.secondaryColor + (isNight ? '4D' : '26'));
  glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, 0, outerGlow, 0, Math.PI * 2);
  ctx.fill();

  // Render species petal geometry directly
  switch (flower.type) {
    case 'TULIP':
      drawTulip(ctx, flower);
      break;
    case 'DAISY':
      drawDaisy(ctx, flower);
      break;
    case 'SUNFLOWER':
      drawSunflower(ctx, flower);
      break;
    case 'ROSE':
      drawRose(ctx, flower);
      break;
    case 'CHERRY_BLOSSOM':
      drawCherryBlossom(ctx, flower);
      break;
    case 'FANTASY_LOTUS':
      drawFantasyLotus(ctx, flower);
      break;
    case 'LAVENDER':
      drawLavender(ctx, flower);
      break;
    case 'COSMOS':
    default:
      drawCosmos(ctx, flower);
      break;
  }

  ctx.restore();
  ctx.restore();
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawTulip(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Base receptacle
  ctx.beginPath();
  ctx.arc(0, 10, 6, 0, Math.PI * 2);
  ctx.fillStyle = flower.stemColor;
  ctx.fill();

  // Outer cup petals
  const grad = ctx.createLinearGradient(0, 15, 0, -35);
  grad.addColorStop(0, flower.primaryColor);
  grad.addColorStop(0.7, flower.secondaryColor);
  grad.addColorStop(1, '#FFFFFF');

  // Back petals
  ctx.fillStyle = flower.primaryColor;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-18, -10, -22, -32, 0, -38);
  ctx.bezierCurveTo(22, -32, 18, -10, 0, 5);
  ctx.fill();

  // Left petal
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-5, 8);
  ctx.bezierCurveTo(-26, -5, -24, -30, -8, -35);
  ctx.bezierCurveTo(-4, -15, -2, 0, -5, 8);
  ctx.fill();

  // Right petal
  ctx.beginPath();
  ctx.moveTo(5, 8);
  ctx.bezierCurveTo(26, -5, 24, -30, 8, -35);
  ctx.bezierCurveTo(4, -15, 2, 0, 5, 8);
  ctx.fill();

  // Center overlap petal
  ctx.fillStyle = flower.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.bezierCurveTo(-12, -15, -10, -32, 0, -36);
  ctx.bezierCurveTo(10, -32, 12, -15, 8, 8);
  ctx.closePath();
  ctx.fill();
}

function drawDaisy(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Radiating petals
  const petalLength = 26;
  const petalWidth = 6;
  const count = flower.petalCount;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);

    const petalGrad = ctx.createLinearGradient(0, 0, 0, petalLength);
    petalGrad.addColorStop(0, flower.secondaryColor);
    petalGrad.addColorStop(0.5, flower.primaryColor);
    petalGrad.addColorStop(1, '#FFFFFF');

    ctx.fillStyle = petalGrad;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-petalWidth, petalLength * 0.4, -petalWidth * 0.8, petalLength * 0.9, 0, petalLength);
    ctx.bezierCurveTo(petalWidth * 0.8, petalLength * 0.9, petalWidth, petalLength * 0.4, 0, 4);
    ctx.fill();

    ctx.restore();
  }

  // Golden disk stamen center
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  const centerGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 9);
  centerGrad.addColorStop(0, '#FEF08A');
  centerGrad.addColorStop(0.7, flower.centerColor);
  centerGrad.addColorStop(1, '#854D0E');
  ctx.fillStyle = centerGrad;
  ctx.fill();

  // Stippled texture
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  for (let r = 2; r < 8; r += 2.5) {
    const dotCount = Math.floor(r * 3.5);
    for (let d = 0; d < dotCount; d++) {
      const a = (d / dotCount) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSunflower(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Dual tier golden petals
  const count = flower.petalCount;
  
  // Layer 1 (back dark golden)
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = flower.primaryColor;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(-7, 24);
    ctx.lineTo(0, 36);
    ctx.lineTo(7, 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Layer 2 (front bright amber)
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.PI / count);
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = flower.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.lineTo(-5.5, 22);
    ctx.lineTo(0, 32);
    ctx.lineTo(5.5, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Large Seed Disk with Phyllotaxis pattern
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fillStyle = flower.centerColor;
  ctx.fill();

  ctx.fillStyle = '#FDE047';
  const phi = 137.5 * (Math.PI / 180);
  for (let n = 0; n < 45; n++) {
    const r = Math.sqrt(n) * 1.9;
    const theta = n * phi;
    ctx.beginPath();
    ctx.arc(Math.cos(theta) * r, Math.sin(theta) * r, 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRose(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Velvety swirling multi-layer petals
  const layers = [
    { count: 7, radius: 24, width: 14, color: flower.primaryColor },
    { count: 6, radius: 18, width: 12, color: flower.secondaryColor },
    { count: 5, radius: 12, width: 10, color: flower.primaryColor },
    { count: 4, radius: 6, width: 8, color: flower.centerColor }
  ];

  layers.forEach((layer, lIdx) => {
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2 + lIdx * 0.6;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.arc(0, layer.radius * 0.7, layer.width, 0, Math.PI);
      ctx.fill();

      // Delicate petal rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }
  });

  // Tight rosebud center spiral
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#4C0519';
  ctx.fill();
}

function drawCherryBlossom(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // 5 Notched Sakura Petals
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, 26);
    grad.addColorStop(0, flower.primaryColor);
    grad.addColorStop(0.6, flower.secondaryColor);
    grad.addColorStop(1, '#FFFFFF');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-12, 10, -11, 22, -3, 26);
    // V-notch at petal tip
    ctx.lineTo(0, 23);
    ctx.lineTo(3, 26);
    ctx.bezierCurveTo(11, 22, 12, 10, 0, 4);
    ctx.fill();

    ctx.restore();
  }

  // Filament stamens & anthers
  ctx.strokeStyle = flower.centerColor;
  ctx.lineWidth = 1;
  ctx.fillStyle = '#FEF08A';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const len = 7 + (i % 2) * 2;
    const x = Math.cos(a) * len;
    const y = Math.sin(a) * len;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center star
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = flower.centerColor;
  ctx.fill();
}

function drawFantasyLotus(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Ethereal bioluminescent lotus with pointed crystalline petals
  const rings = [
    { count: 8, len: 32, w: 10, color: flower.primaryColor },
    { count: 6, len: 24, w: 8, color: flower.secondaryColor },
    { count: 4, len: 16, w: 6, color: '#FFFFFF' }
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + (rIdx * Math.PI) / 8;
      ctx.save();
      ctx.rotate(angle);

      const grad = ctx.createLinearGradient(0, 0, 0, ring.len);
      grad.addColorStop(0, ring.color);
      grad.addColorStop(0.8, flower.secondaryColor);
      grad.addColorStop(1, '#FFFFFF');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-ring.w, ring.len * 0.5, 0, ring.len);
      ctx.quadraticCurveTo(ring.w, ring.len * 0.5, 0, 2);
      ctx.fill();

      // Shimmer spine
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.lineTo(0, ring.len * 0.9);
      ctx.stroke();

      ctx.restore();
    }
  });

  // Glowing magical center pearl
  const pearlGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 8);
  pearlGrad.addColorStop(0, '#FFFFFF');
  pearlGrad.addColorStop(0.5, flower.centerColor);
  pearlGrad.addColorStop(1, flower.primaryColor);
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = pearlGrad;
  ctx.fill();
}

function drawLavender(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // Tall spike with dense whorls of miniature blossoms
  const whorls = 9;
  for (let w = 0; w < whorls; w++) {
    const yOff = -w * 5 - 4;
    const whorlScale = (1 - (w / whorls) * 0.5);
    const floretCount = 5;

    for (let f = 0; f < floretCount; f++) {
      const a = (f / floretCount) * Math.PI * 2 + w * 0.7;
      ctx.save();
      ctx.translate(Math.cos(a) * 5 * whorlScale, yOff);
      ctx.rotate(a);

      ctx.fillStyle = (w + f) % 2 === 0 ? flower.primaryColor : flower.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5 * whorlScale, 2 * whorlScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}

function drawCosmos(ctx: CanvasRenderingContext2D, flower: FlowerInstance) {
  // 8 fluted notched petals
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, 26);
    grad.addColorStop(0, flower.primaryColor);
    grad.addColorStop(0.7, flower.secondaryColor);
    grad.addColorStop(1, '#FFFFFF');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(-6, 20);
    // 3 subtle crenellations at edge
    ctx.lineTo(-4, 25);
    ctx.lineTo(-1, 23);
    ctx.lineTo(2, 25);
    ctx.lineTo(4, 22);
    ctx.lineTo(6, 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Golden fuzzy center
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = flower.centerColor;
  ctx.fill();
}
