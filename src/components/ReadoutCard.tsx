import type { ColorReading } from '../lib/colorEngine';
import { translateFamily, UI_COPY, type AppLang } from '../lib/i18n';

interface ReadoutCardProps {
  reading: ColorReading | null;
  lang: AppLang;
}

export function ReadoutCard({ reading, lang }: ReadoutCardProps) {
  const t = UI_COPY[lang];
  if (!reading) {
    return (
      <section
        aria-label="Color readout"
        className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5"
      >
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

  return (
    <section
      aria-label="Color readout"
      aria-live="polite"
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
            {t.baseFamily}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] leading-tight break-words">
            {displayFamily}
          </h2>
          <p className="text-lg font-bold text-[var(--ink-secondary)] mt-1">
            {t.shadeLabel}: <span className="text-[var(--ink-primary)]">{reading.shade}</span>
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            {reading.descriptor}
          </p>
        </div>

        {/* Sampled color swatch aperture */}
        <div className="shrink-0 flex flex-col items-end gap-1.5">
          <div
            role="img"
            aria-label={`Sampled color swatch ${reading.hex}`}
            style={{ backgroundColor: reading.hex }}
            className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[var(--ink-primary)]"
          />
          <span className="tabular-mono text-xs font-semibold text-[var(--ink-secondary)]">
            {reading.hex}
          </span>
        </div>
      </div>

      {/* Tabular technical values */}
      <dl className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[var(--border-subtle)] text-xs">
        <div className="bg-[var(--bg-subtle)] p-2.5">
          <dt className="text-[var(--ink-secondary)] font-bold uppercase mb-0.5">RGB</dt>
          <dd className="tabular-mono font-semibold text-[var(--ink-primary)]">
            {reading.rgb[0]}, {reading.rgb[1]}, {reading.rgb[2]}
          </dd>
        </div>
        <div className="bg-[var(--bg-subtle)] p-2.5">
          <dt className="text-[var(--ink-secondary)] font-bold uppercase mb-0.5">HSL</dt>
          <dd className="tabular-mono font-semibold text-[var(--ink-primary)]">
            {reading.hsl.h}°, {reading.hsl.s}%, {reading.hsl.l}%
          </dd>
        </div>
        <div className="bg-[var(--bg-subtle)] p-2.5">
          <dt className="text-[var(--ink-secondary)] font-bold uppercase mb-0.5">CIELAB</dt>
          <dd className="tabular-mono font-semibold text-[var(--ink-primary)]">
            {reading.lab.l}, {reading.lab.a}, {reading.lab.b}
          </dd>
        </div>
      </dl>
    </section>
  );
}
