import { useState } from 'react';
import { rgbToHex, type ColorReading, type LabColor } from '../lib/colorEngine';
import { translateFamily, UI_COPY, type AppLang } from '../lib/i18n';

interface ShadesCardProps {
  lockedColor: ColorReading | null;
  lang: AppLang;
}

function labToHex(lab: LabColor): string {
  const fy = (lab.l + 16) / 116;
  const fx = lab.a / 500 + fy;
  const fz = fy - lab.b / 200;

  const epsilon = 216 / 24389;
  const kappa = 24389 / 27;

  const xr = Math.pow(fx, 3) > epsilon ? Math.pow(fx, 3) : (116 * fx - 16) / kappa;
  const yr = lab.l > kappa * epsilon ? Math.pow((lab.l + 16) / 116, 3) : lab.l / kappa;
  const zr = Math.pow(fz, 3) > epsilon ? Math.pow(fz, 3) : (116 * fz - 16) / kappa;

  const X = xr * 0.95047;
  const Y = yr * 1.0;
  const Z = zr * 1.08883;

  const rLin = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314;
  const gLin = X * -0.9692660 + Y * 1.8760108 + Z * 0.0415560;
  const bLin = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252;

  const toSrgb = (c: number) => {
    const clamped = Math.max(0, Math.min(1, c));
    const v = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(v * 255);
  };

  return rgbToHex(toSrgb(rLin), toSrgb(gLin), toSrgb(bLin));
}

function buildLabShades(lab: LabColor): string[] {
  const targets = [16, 28, 40, 52, 66, 79, 91];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const targetL of targets) {
    // Scale chroma slightly at extreme lightness so colors stay natural
    const chromaScale = targetL < 25 || targetL > 82 ? 0.65 : 1.0;
    const hex = labToHex({
      l: targetL,
      a: lab.a * chromaScale,
      b: lab.b * chromaScale,
    });
    if (!seen.has(hex)) {
      seen.add(hex);
      result.push(hex);
    }
  }
  return result;
}

async function copyText(text: string): Promise<void> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall back to execCommand when Clipboard API is restricted
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

export function ShadesCard({ lockedColor, lang }: ShadesCardProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedCss, setCopiedCss] = useState<boolean>(false);
  const t = UI_COPY[lang];

  const shades = lockedColor ? buildLabShades(lockedColor.lab) : [];
  const cssGradient = lockedColor
    ? `linear-gradient(90deg, ${lockedColor.hex}, #FFFFFF)`
    : '';

  const handleCopyHex = async (hex: string) => {
    await copyText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleCopyCss = async () => {
    if (!cssGradient) return;
    await copyText(`background: ${cssGradient};`);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1500);
  };

  return (
    <details className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4">
      <summary className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] select-none">
        <span className="inline-flex items-center gap-2">
          <span>{t.shadesTitle}</span>
          {lockedColor && (
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] normal-case">
              <span
                aria-hidden="true"
                style={{ backgroundColor: lockedColor.hex }}
                className="w-3.5 h-3.5 border border-[var(--ink-primary)] inline-block"
              />
              {translateFamily(lockedColor.baseFamily, lang)}
            </span>
          )}
        </span>
      </summary>

      {!lockedColor ? (
        <p className="mt-3 text-xs text-[var(--ink-secondary)]">{t.shadesEmpty}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex gap-1.5">
            {shades.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => handleCopyHex(hex)}
                aria-label={`${t.copyAction} ${hex}`}
                style={{ backgroundColor: hex }}
                className="flex-1 min-h-[44px] border border-[var(--ink-primary)] hover:opacity-90"
              />
            ))}
          </div>

          {copiedHex && (
            <p className="text-xs font-bold tabular-mono text-[var(--ink-primary)]">
              {t.copied}: {copiedHex}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <div
              aria-hidden="true"
              style={{ background: cssGradient }}
              className="flex-1 h-10 border border-[var(--ink-primary)]"
            />
            <button
              type="button"
              onClick={handleCopyCss}
              className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] shrink-0"
            >
              {copiedCss ? t.copied : t.copyCss}
            </button>
          </div>
        </div>
      )}
    </details>
  );
}
