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

// CIEDE2000 perceptual color difference powered by culori.
export function deltaE2000(lab1: LabColor, lab2: LabColor): number {
  return ciede2000(
    { mode: 'lab', l: lab1.l, a: lab1.a, b: lab1.b },
    { mode: 'lab', l: lab2.l, a: lab2.a, b: lab2.b }
  );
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
  gridSize: SampleGridSize,
  ledHaloMode = false
): [number, number, number] {
  const effectiveSize = ledHaloMode ? 15 : gridSize;
  const half = Math.floor(effectiveSize / 2);
  const startX = Math.max(0, Math.min(canvasWidth - effectiveSize, Math.round(centerX) - half));
  const startY = Math.max(0, Math.min(canvasHeight - effectiveSize, Math.round(centerY) - half));
  const width = Math.max(1, Math.min(effectiveSize, canvasWidth - startX));
  const height = Math.max(1, Math.min(effectiveSize, canvasHeight - startY));

  const imageData = ctx.getImageData(startX, startY, width, height);
  const data = imageData.data;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // In LED Halo mode, skip overexposed white-clipped core pixels
    if (ledHaloMode && r > 238 && g > 238 && b > 238) {
      continue;
    }
    rSum += r;
    gSum += g;
    bSum += b;
    count++;
  }

  if (count === 0) {
    const fallbackCount = width * height;
    for (let i = 0; i < data.length; i += 4) {
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
    }
    return [
      Math.round(rSum / fallbackCount),
      Math.round(gSum / fallbackCount),
      Math.round(bSum / fallbackCount),
    ];
  }

  return [
    Math.round(rSum / count),
    Math.round(gSum / count),
    Math.round(bSum / count),
  ];
}
