import { deltaE2000, type ColorReading } from '../lib/colorEngine';
import { translateFamily, translateShade, UI_COPY, type AppLang } from '../lib/i18n';

interface CompareCardProps {
  lang: AppLang;
  colorA: ColorReading | null;
  colorB: ColorReading | null;
  onPinA: () => void;
  onPinB: () => void;
  onClear: () => void;
  canPin: boolean;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function describeComparison(a: ColorReading, b: ColorReading, lang: AppLang): string {
  const delta = deltaE2000(a.lab, b.lab);
  const famA = translateFamily(a.baseFamily, lang);
  const famB = translateFamily(b.baseFamily, lang);
  const shadeA = translateShade(a.shade, lang);
  const shadeB = translateShade(b.shade, lang);

  if (lang === 'bm') {
    if (delta < 5) return `Padanan sangat dekat: kedua-duanya ${famA}.`;
    if (a.baseFamily === b.baseFamily) {
      return `Keluarga sama (${famA}), tona berbeza: ${shadeA} vs ${shadeB}.`;
    }
    if (delta < 18) return `Tona hampir sama: ${famA} vs ${famB}.`;
    return `Warna berbeza: ${famA} vs ${famB}.`;
  }

  if (delta < 5) return `Very close match: both are ${famA}.`;
  if (a.baseFamily === b.baseFamily) {
    return `Same family (${famA}), different shades: ${shadeA} vs ${shadeB}.`;
  }
  if (delta < 18) return `Similar tone: ${famA} vs ${famB}.`;
  return `Distinct colors: ${famA} vs ${famB}.`;
}

export function CompareCard({
  lang,
  colorA,
  colorB,
  onPinA,
  onPinB,
  onClear,
  canPin,
}: CompareCardProps) {
  const t = UI_COPY[lang];
  return (
    <section
      aria-label={t.compareTitle}
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
          {t.compareTitle}
        </p>
        {(colorA || colorB) && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-[44px] px-3 text-xs font-bold underline text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            {t.clear}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
              {t.colorA}
            </span>
            <button
              type="button"
              disabled={!canPin}
              onClick={onPinA}
              className="min-h-[44px] px-3 py-1 text-xs font-bold border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
            >
              {t.pinA}
            </button>
          </div>
          {colorA ? (
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                style={{ backgroundColor: colorA.hex }}
                className="w-7 h-7 shrink-0 border border-[var(--ink-primary)]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--ink-primary)] truncate">
                  {translateFamily(colorA.baseFamily, lang)}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] truncate">
                  {translateShade(colorA.shade, lang)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-secondary)]">{t.notPinned}</p>
          )}
        </div>

        <div className="border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
              {t.colorB}
            </span>
            <button
              type="button"
              disabled={!canPin}
              onClick={onPinB}
              className="min-h-[44px] px-3 py-1 text-xs font-bold border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
            >
              {t.pinB}
            </button>
          </div>
          {colorB ? (
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                style={{ backgroundColor: colorB.hex }}
                className="w-7 h-7 shrink-0 border border-[var(--ink-primary)]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--ink-primary)] truncate">
                  {translateFamily(colorB.baseFamily, lang)}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] truncate">
                  {translateShade(colorB.shade, lang)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-secondary)]">{t.notPinned}</p>
          )}
        </div>
      </div>

      {colorA && colorB && (() => {
        const ratio = contrastRatio(colorA.rgb, colorB.rgb);
        const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : lang === 'bm' ? 'Rendah' : 'Low';
        return (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col gap-1">
            <p className="text-sm font-bold text-[var(--ink-primary)]">
              {describeComparison(colorA, colorB, lang)}
            </p>
            <p className="text-xs font-bold tabular-mono text-[var(--ink-secondary)]">
              {lang === 'bm' ? 'Kontras' : 'Contrast'}: {ratio.toFixed(1)}:1 ({level})
            </p>
          </div>
        );
      })()}
    </section>
  );
}
