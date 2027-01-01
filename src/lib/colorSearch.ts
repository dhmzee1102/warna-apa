import { converter, parse } from 'culori';
import {
  COLOR_DICTIONARIES,
  type ColorDictionaryId,
  type ReferenceShade,
} from './colorDictionary';
import { rgbToHex } from './colorEngine';
import { translateFamily, translateShade, type AppLang } from './i18n';

const toRgb = converter('rgb');

export interface ColorSearchMatch {
  shade: string;
  baseFamily: string;
  hex: string;
  rgb: [number, number, number];
  sourceDict: ColorDictionaryId;
}

export interface ColorSearchResult {
  parsedRgb: [number, number, number] | null;
  parsedHex: string | null;
  matches: ColorSearchMatch[];
}

export function parseColorCode(raw: string): [number, number, number] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Support bare 3-digit or 6-digit hex without leading '#' (e.g. "6E1423" or "f0a")
  const bareHex = /^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(trimmed)
    ? `#${trimmed}`
    : trimmed;

  // Support plain comma-separated RGB numbers like "110, 20, 35"
  const bareRgbMatch = /^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/.exec(trimmed);
  if (bareRgbMatch) {
    const r = Number(bareRgbMatch[1]);
    const g = Number(bareRgbMatch[2]);
    const b = Number(bareRgbMatch[3]);
    if (r <= 255 && g <= 255 && b <= 255) {
      return [r, g, b];
    }
    return null;
  }

  // Only treat as direct code if it looks like hex, functional syntax, or exact CSS keyword
  const looksLikeCode =
    bareHex.startsWith('#') ||
    /^(rgb|rgba|hsl|hsla|oklch|lab|lch)\s*\(/i.test(bareHex);

  if (!looksLikeCode) return null;

  const parsed = parse(bareHex);
  if (!parsed) return null;
  const rgb = toRgb(parsed);
  if (!rgb) return null;

  return [
    Math.max(0, Math.min(255, Math.round((rgb.r ?? 0) * 255))),
    Math.max(0, Math.min(255, Math.round((rgb.g ?? 0) * 255))),
    Math.max(0, Math.min(255, Math.round((rgb.b ?? 0) * 255))),
  ];
}

export function searchColors(
  query: string,
  activeDictionary: ColorDictionaryId
): ColorSearchResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return { parsedRgb: null, parsedHex: null, matches: [] };
  }

  const parsedRgb = parseColorCode(trimmed);
  const parsedHex = parsedRgb ? rgbToHex(parsedRgb[0], parsedRgb[1], parsedRgb[2]) : null;

  const q = trimmed.toLowerCase();
  const orderedDicts: ColorDictionaryId[] = [
    activeDictionary,
    ...(['everyday', 'xkcd', 'css', 'ral'] as ColorDictionaryId[]).filter(
      (id) => id !== activeDictionary
    ),
  ];

  const scored: Array<{ score: number; item: ColorSearchMatch }> = [];
  const seenHex = new Set<string>();

  for (let dIdx = 0; dIdx < orderedDicts.length; dIdx++) {
    const dictId = orderedDicts[dIdx];
    const dict = COLOR_DICTIONARIES[dictId];
    if (!dict) continue;

    for (const shade of dict.shades) {
      const enShade = shade.shade.toLowerCase();
      const bmShade = translateShade(shade.shade, 'bm').toLowerCase();
      const enFamily = shade.baseFamily.toLowerCase();
      const bmFamily = translateFamily(shade.baseFamily, 'bm').toLowerCase();
      const hexLower = shade.hex.toLowerCase();

      let score = 0;
      if (enShade === q || bmShade === q || hexLower === q || hexLower === `#${q}`) {
        score = 100;
      } else if (enShade.startsWith(q) || bmShade.startsWith(q)) {
        score = 80;
      } else if (enFamily === q || bmFamily === q) {
        score = 70;
      } else if (enShade.includes(q) || bmShade.includes(q)) {
        score = 55;
      } else if (enFamily.includes(q) || bmFamily.includes(q)) {
        score = 40;
      } else if (hexLower.includes(q)) {
        score = 35;
      }

      if (score > 0 && !seenHex.has(shade.hex)) {
        seenHex.add(shade.hex);
        // Slightly prefer matches from the user's currently active dictionary
        const dictBonus = dIdx === 0 ? 5 : 0;
        scored.push({
          score: score + dictBonus,
          item: {
            shade: shade.shade,
            baseFamily: shade.baseFamily,
            hex: shade.hex,
            rgb: shade.rgb,
            sourceDict: dictId,
          },
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    parsedRgb,
    parsedHex,
    matches: scored.slice(0, 8).map((s) => s.item),
  };
}

export const QUICK_PICK_COLORS: ReferenceShade[] = [
  { shade: 'Burgundy', baseFamily: 'Dark Red', hex: '#6E1423', rgb: [110, 20, 35] },
  { shade: 'Sky Blue', baseFamily: 'Light Blue', hex: '#60A5FA', rgb: [96, 165, 250] },
  { shade: 'Forest Green', baseFamily: 'Dark Green', hex: '#1E5631', rgb: [30, 86, 49] },
  { shade: 'True Yellow', baseFamily: 'Yellow', hex: '#EAB308', rgb: [234, 179, 8] },
  { shade: 'Navy Blue', baseFamily: 'Dark Blue', hex: '#1B2E59', rgb: [27, 46, 89] },
  { shade: 'Coral', baseFamily: 'Orange', hex: '#FF7F50', rgb: [255, 127, 80] },
];

export function formatSearchLabel(
  shade: string,
  baseFamily: string,
  lang: AppLang
): string {
  const s = translateShade(shade, lang);
  const f = translateFamily(baseFamily, lang);
  return s.toLowerCase() === f.toLowerCase() ? s : s;
}
