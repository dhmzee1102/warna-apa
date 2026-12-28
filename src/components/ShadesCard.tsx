import { useState } from 'react';
import { rgbToHex, type ColorReading } from '../lib/colorEngine';
import { UI_COPY, type AppLang } from '../lib/i18n';

interface ShadesCardProps {
  reading: ColorReading | null;
  colorA: ColorReading | null;
  colorB: ColorReading | null;
  lang: AppLang;
}

function adjustLightness(rgb: [number, number, number], factor: number): string {
  // factor < 0 darkens toward black; factor > 0 lightens toward white
  const [r, g, b] = rgb;
  if (factor < 0) {
    const k = 1 + factor;
    return rgbToHex(r * k, g * k, b * k);
  }
  return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

export function ShadesCard({ reading, colorA, colorB, lang }: ShadesCardProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedCss, setCopiedCss] = useState<boolean>(false);
  const t = UI_COPY[lang];

  if (!reading && !(colorA && colorB)) return null;

  const shades = reading
    ? [
        adjustLightness(reading.rgb, -0.45),
        adjustLightness(reading.rgb, -0.22),
        reading.hex,
        adjustLightness(reading.rgb, 0.25),
        adjustLightness(reading.rgb, 0.5),
      ]
    : [];

  const gradStart = colorA ? colorA.hex : shades[1] ?? '#111113';
  const gradEnd = colorB ? colorB.hex : shades[3] ?? '#FAFAFA';
  const cssGradient = `linear-gradient(90deg, ${gradStart}, ${gradEnd})`;

  const handleCopyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1200);
  };

  const handleCopyCss = async () => {
    await navigator.clipboard.writeText(`background: ${cssGradient};`);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1200);
  };

  return (
    <section
      aria-label={t.shadesTitle}
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4 flex flex-col gap-3"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
        {t.shadesTitle}
      </p>

      {shades.length > 0 && (
        <div className="grid grid-cols-5 gap-1.5">
          {shades.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => handleCopyHex(hex)}
              aria-label={`Copy ${hex}`}
              className="min-h-[48px] flex flex-col items-center justify-end p-1 border border-[var(--ink-primary)]"
              style={{ backgroundColor: hex }}
            >
              <span className="tabular-mono text-[10px] font-bold px-1 bg-[var(--bg-surface)] text-[var(--ink-primary)]">
                {copiedHex === hex ? t.copied : hex}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <div
          aria-hidden="true"
          style={{ background: cssGradient }}
          className="flex-1 h-9 border border-[var(--ink-primary)]"
        />
        <button
          type="button"
          onClick={handleCopyCss}
          className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] shrink-0"
        >
          {copiedCss ? t.copied : t.copyCss}
        </button>
      </div>
    </section>
  );
}
