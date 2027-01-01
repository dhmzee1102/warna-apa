import { useEffect, useState } from 'react';
import type { ColorReading } from '../lib/colorEngine';
import { toSimpleColorName, UI_COPY, type AppLang } from '../lib/i18n';
import { SpeakerIcon } from './Icons';

interface KidsPanelProps {
  reading: ColorReading | null;
  lang: AppLang;
  onSpeak: (text: string) => void;
}

const TARGET_COLORS = [
  { en: 'Red', hex: '#DC2626' },
  { en: 'Blue', hex: '#2563EB' },
  { en: 'Green', hex: '#16A34A' },
  { en: 'Yellow', hex: '#EAB308' },
  { en: 'Orange', hex: '#EA580C' },
  { en: 'Purple', hex: '#7C3AED' },
  { en: 'Pink', hex: '#EC4899' },
  { en: 'Brown', hex: '#78350F' },
];

export function KidsPanel({ reading, lang, onSpeak }: KidsPanelProps) {
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const t = UI_COPY[lang];

  const simpleName = reading ? toSimpleColorName(reading.baseFamily, lang) : null;
  const simpleEn = reading ? toSimpleColorName(reading.baseFamily, 'en') : null;
  const target = TARGET_COLORS[targetIdx];
  const targetDisplay = toSimpleColorName(target.en, lang);
  const isMatch = simpleEn === target.en;

  useEffect(() => {
    if (isMatch) {
      onSpeak(`${t.kidsFoundIt} ${targetDisplay}!`);
    }
  }, [isMatch, onSpeak, t.kidsFoundIt, targetDisplay]);

  const handleNextTarget = () => {
    setTargetIdx((prev) => (prev + 1) % TARGET_COLORS.length);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Giant kid-friendly readout */}
      <section
        aria-label={t.baseFamily}
        aria-live="polite"
        className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] rounded-2xl p-6 flex flex-col items-center text-center gap-4"
      >
        <div
          role="img"
          aria-label={simpleName ?? t.waitingTitle}
          style={{ backgroundColor: reading ? reading.hex : 'var(--bg-subtle)' }}
          className="w-24 h-24 rounded-2xl border-2 border-[var(--ink-primary)]"
        />

        <div>
          <h2 className="text-4xl sm:text-5xl font-bold text-[var(--ink-primary)]">
            {simpleName ?? t.waitingTitle}
          </h2>
          {!reading && (
            <p className="text-sm text-[var(--ink-secondary)] mt-2">{t.waitingBody}</p>
          )}
        </div>

        <button
          type="button"
          disabled={!simpleName}
          onClick={() => simpleName && onSpeak(simpleName)}
          className="w-full min-h-[56px] px-6 py-3 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-lg inline-flex items-center justify-center gap-2.5 hover:opacity-90 disabled:opacity-40"
        >
          <SpeakerIcon className="w-6 h-6" />
          <span>{t.speak}</span>
        </button>
      </section>

      {/* Playful "Find This Color!" mini-game */}
      <section
        aria-label={t.kidsFindTitle}
        className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] rounded-2xl p-5 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            style={{ backgroundColor: target.hex }}
            className="w-12 h-12 rounded-xl border-2 border-[var(--ink-primary)] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
              {isMatch ? t.kidsFoundIt : t.kidsFindTitle}
            </p>
            <p className="text-2xl font-bold text-[var(--ink-primary)] truncate">
              {targetDisplay}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextTarget}
          className="min-h-[48px] px-4 py-2 rounded-xl border-2 border-[var(--border-control)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-bold hover:bg-[var(--bg-page)] shrink-0"
        >
          {t.kidsNextColor}
        </button>
      </section>
    </div>
  );
}
