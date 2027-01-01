import type { ReactNode } from 'react';
import type { ColorReading } from '../lib/colorEngine';
import { translateDescriptor, translateFamily, translateShade, UI_COPY, type AppLang } from '../lib/i18n';

interface ReadoutCardProps {
  reading: ColorReading | null;
  lang: AppLang;
  isLiveCamera?: boolean;
  toolbar?: ReactNode;
}

export function ReadoutCard({ reading, lang, isLiveCamera = false, toolbar }: ReadoutCardProps) {
  const t = UI_COPY[lang];
  if (!reading) {
    return (
      <section
        aria-label={t.baseFamily}
        className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5"
      >
        {toolbar}
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-2">
          {t.baseFamily}
        </p>
        <p className="text-2xl font-bold text-[var(--ink-primary)] mb-1">
          {t.waitingTitle}
        </p>
        <p className="text-sm text-[var(--ink-secondary)]">
          {t.waitingBody}
        </p>
      </section>
    );
  }

  const displayFamily = translateFamily(reading.baseFamily, lang);
  const displayShade = translateShade(reading.shade, lang);
  const displayDescriptor = translateDescriptor(reading.descriptor, lang);

  return (
    <section
      aria-label={t.baseFamily}
      aria-live="polite"
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5"
    >
      {toolbar}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
            {t.baseFamily}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] leading-tight break-words">
            {displayFamily}
          </h2>
          <p className="text-lg font-bold text-[var(--ink-secondary)] mt-1">
            {t.shadeLabel}: <span className="text-[var(--ink-primary)]">{displayShade}</span>
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            {displayDescriptor}
          </p>
        </div>

        {/* Sampled color swatch aperture */}
        <div className="shrink-0 flex flex-col items-end gap-1.5">
          <div
            role="img"
            aria-label={`${reading.hex}`}
            style={{ backgroundColor: reading.hex }}
            className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[var(--ink-primary)]"
          />
          <span className="tabular-mono text-xs font-semibold text-[var(--ink-secondary)]">
            {reading.hex}
          </span>
        </div>
      </div>

      {isLiveCamera && reading.lab.l < 15 && (
        <p className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--ink-secondary)]">
          {t.lowLightHint}
        </p>
      )}
      {isLiveCamera && reading.lab.l > 70 && reading.lab.b > 28 && (
        <p className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] text-xs font-bold text-[var(--ink-secondary)]">
          {t.warmLightHint}
        </p>
      )}
    </section>
  );
}
