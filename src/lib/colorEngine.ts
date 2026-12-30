import { differenceCiede2000 } from 'culori';
import {
  COLOR_DICTIONARIES,
  type ColorDictionaryId,
  type ReferenceShade,
} from './colorDictionary';

export type SampleGridSize = 1 | 5 | 10;

export interface LabColor {
  l: number;
  a: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface ColorReading {
  rgb: [number, number, number];
  hex: string;
  hsl: HslColor;
  lab: LabColor;
  baseFamily: string;
  shade: string;
  matchedShadeHex: string;
  descriptor: string;
  deltaE: number;
  spokenSummary: string;
}

interface PrecomputedShade extends ReferenceShade {
  lab: LabColor;
}

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToLab(r: number, g: number, b: number): LabColor {
  const rl = srgbChannelToLinear(r);
  const gl = srgbChannelToLinear(g);
  const bl = srgbChannelToLinear(b);

  // sRGB D65 reference white
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750) / 1.0;
  const z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;

  const epsilon = 216 / 24389;
  const kappa = 24389 / 27;

  const fx = x > epsilon ? Math.cbrt(x) : (kappa * x + 16) / 116;
  const fy = y > epsilon ? Math.cbrt(y) : (kappa * y + 16) / 116;
  const fz = z > epsilon ? Math.cbrt(z) : (kappa * z + 16) / 116;

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) * 60;
        break;
      case gn:
        h = ((bn - rn) / delta + 2) * 60;
        break;
      default:
        h = ((rn - gn) / delta + 4) * 60;
        break;
    }
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// CIEDE2000 perceptual color difference for accurate red-brown, blue-purple, and neutral separation.
export function deltaE2000(lab1: LabColor, lab2: LabColor): number {
  const { l: L1, a: a1, b: b1 } = lab1;
  const { l: L2, a: a2, b: b2 } = lab2;

  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;

  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const meanC = (C1 + C2) / 2;

  const meanC7 = Math.pow(meanC, 7);
  const G = 0.5 * (1 - Math.sqrt(meanC7 / (meanC7 + 6103515625)));

  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;

  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);

  const h1p = C1p === 0 ? 0 : ((Math.atan2(b1, a1p) * rad2deg) + 360) % 360;
  const h2p = C2p === 0 ? 0 : ((Math.atan2(b2, a2p) * rad2deg) + 360) % 360;

  const dLp = L2 - L1;
  const dCp = C2p - C1p;

  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    if (Math.abs(diff) <= 180) {
      dhp = diff;
    } else if (diff > 180) {
      dhp = diff - 360;
    } else {
      dhp = diff + 360;
    }
  }

  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * deg2rad);

  const meanLp = (L1 + L2) / 2;
  const meanCp = (C1p + C2p) / 2;

  let meanhp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) {
      meanhp = (h1p + h2p) / 2;
    } else if (h1p + h2p < 360) {
      meanhp = (h1p + h2p + 360) / 2;
    } else {
      meanhp = (h1p + h2p - 360) / 2;
    }
  }

  const T =
    1 -
    0.17 * Math.cos((meanhp - 30) * deg2rad) +
    0.24 * Math.cos(2 * meanhp * deg2rad) +
    0.32 * Math.cos((3 * meanhp + 6) * deg2rad) -
    0.2 * Math.cos((4 * meanhp - 63) * deg2rad);

  const dTheta = 30 * Math.exp(-Math.pow((meanhp - 275) / 25, 2));
  const meanCp7 = Math.pow(meanCp, 7);
  const RC = 2 * Math.sqrt(meanCp7 / (meanCp7 + 6103515625));

  const meanLp50Sq = Math.pow(meanLp - 50, 2);
  const SL = 1 + (0.015 * meanLp50Sq) / Math.sqrt(20 + meanLp50Sq);
  const SC = 1 + 0.045 * meanCp;
  const SH = 1 + 0.015 * meanCp * T;
  const RT = -Math.sin(2 * dTheta * deg2rad) * RC;

  const lTerm = dLp / SL;
  const cTerm = dCp / SC;
  const hTerm = dHp / SH;

  return Math.sqrt(lTerm * lTerm + cTerm * cTerm + hTerm * hTerm + RT * cTerm * hTerm);
}


function buildDescriptor(lab: LabColor, hsl: HslColor): string {
  const chroma = Math.hypot(lab.a, lab.b);

  let lightnessWord = 'medium lightness';
  if (lab.l < 18) lightnessWord = 'very dark';
  else if (lab.l < 38) lightnessWord = 'dark';
  else if (lab.l < 65) lightnessWord = 'medium';
  else if (lab.l < 84) lightnessWord = 'light';
  else lightnessWord = 'very light';

  if (chroma < 7 || hsl.s < 8) {
    return `Neutral, ${lightnessWord}`;
  }

  let saturationWord = 'moderate';
  if (chroma < 18 || hsl.s < 24) saturationWord = 'muted';
  else if (chroma < 36 || hsl.s < 48) saturationWord = 'soft';
  else if (chroma < 60 && hsl.s < 78) saturationWord = 'rich';
  else saturationWord = 'vivid';

  return `${saturationWord.charAt(0).toUpperCase() + saturationWord.slice(1)}, ${lightnessWord}`;
}

const ciede2000 = differenceCiede2000();

const dictionaryCache = new Map<ColorDictionaryId, PrecomputedShade[]>();

function getPrecomputedShades(dictionaryId: ColorDictionaryId): PrecomputedShade[] {
  const cached = dictionaryCache.get(dictionaryId);
  if (cached) return cached;
  const meta = COLOR_DICTIONARIES[dictionaryId] ?? COLOR_DICTIONARIES.everyday;
  const computed: PrecomputedShade[] = meta.shades.map((s) => ({
    ...s,
    lab: rgbToLab(s.rgb[0], s.rgb[1], s.rgb[2]),
  }));
  dictionaryCache.set(dictionaryId, computed);
  return computed;
}

export function identifyColor(
  r: number,
  g: number,
  b: number,
  previousReading?: ColorReading | null,
  enableHysteresis = false,
  dictionaryId: ColorDictionaryId = 'everyday'
): ColorReading {
  const clampedR = Math.max(0, Math.min(255, Math.round(r)));
  const clampedG = Math.max(0, Math.min(255, Math.round(g)));
  const clampedB = Math.max(0, Math.min(255, Math.round(b)));

  const lab = rgbToLab(clampedR, clampedG, clampedB);
  const hex = rgbToHex(clampedR, clampedG, clampedB);
  const hsl = rgbToHsl(clampedR, clampedG, clampedB);

  const shades = getPrecomputedShades(dictionaryId);
  let bestMatch = shades[0];
  let bestDistance = Infinity;
  let previousShadeDistance = Infinity;
  let previousMatch: PrecomputedShade | null = null;

  const targetLab = { mode: 'lab' as const, l: lab.l, a: lab.a, b: lab.b };

  for (const candidate of shades) {
    const dist = ciede2000(targetLab, {
      mode: 'lab',
      l: candidate.lab.l,
      a: candidate.lab.a,
      b: candidate.lab.b,
    });
    if (dist < bestDistance) {
      bestDistance = dist;
      bestMatch = candidate;
    }
    if (previousReading && candidate.shade === previousReading.shade) {
      previousShadeDistance = dist;
      previousMatch = candidate;
    }
  }

  // Hysteresis margin prevents live sensor chroma noise from flickering across adjacent shade boundaries.
  if (
    enableHysteresis &&
    previousMatch &&
    previousMatch.shade !== bestMatch.shade &&
    previousShadeDistance - bestDistance < 2.2
  ) {
    bestMatch = previousMatch;
    bestDistance = previousShadeDistance;
  }

  const descriptor = buildDescriptor(lab, hsl);
  const spokenSummary =
    bestMatch.baseFamily.toLowerCase() === bestMatch.shade.toLowerCase()
      ? `${bestMatch.baseFamily}. ${descriptor}.`
      : `${bestMatch.baseFamily}, ${bestMatch.shade} shade. ${descriptor}.`;

  return {
    rgb: [clampedR, clampedG, clampedB],
    hex,
    hsl,
    lab: {
      l: Math.round(lab.l),
      a: Math.round(lab.a),
      b: Math.round(lab.b),
    },
    baseFamily: bestMatch.baseFamily,
    shade: bestMatch.shade,
    matchedShadeHex: bestMatch.hex,
    descriptor,
    deltaE: Math.round(bestDistance * 10) / 10,
    spokenSummary,
  };
}

export function sampleCanvasGrid(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  canvasWidth: number,
  canvasHeight: number,
  gridSize: SampleGridSize
): [number, number, number] {
  const half = Math.floor(gridSize / 2);
  const startX = Math.max(0, Math.min(canvasWidth - gridSize, Math.round(centerX) - half));
  const startY = Math.max(0, Math.min(canvasHeight - gridSize, Math.round(centerY) - half));
  const width = Math.max(1, Math.min(gridSize, canvasWidth - startX));
  const height = Math.max(1, Math.min(gridSize, canvasHeight - startY));

  const imageData = ctx.getImageData(startX, startY, width, height);
  const data = imageData.data;
  const pixelCount = width * height;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;

  for (let i = 0; i < data.length; i += 4) {
    rSum += data[i];
    gSum += data[i + 1];
    bSum += data[i + 2];
  }

  return [
    Math.round(rSum / pixelCount),
    Math.round(gSum / pixelCount),
    Math.round(bSum / pixelCount),
  ];
}
