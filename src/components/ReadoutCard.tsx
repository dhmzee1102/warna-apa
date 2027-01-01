import { useState, type ReactNode } from 'react';
import { copyText } from '../lib/clipboard';
import type { ColorReading } from '../lib/colorEngine';
import {
  translateDescriptor,
  translateFamily,
  translateShade,
  UI_COPY,
  type AppLang,
} from '../lib/i18n';
import { SpeakerIcon } from './Icons';

interface ReadoutCardProps {
  reading: ColorReading | null;
  lang: AppLang;
  isLiveCamera?: boolean;
  onSpeak?: () => void;
  toolbar?: ReactNode;
}

export function ReadoutCard({
  reading,
  lang,
  isLiveCamera = false,
  onSpeak,
  toolbar,
}: ReadoutCardProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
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
        <p className="text-sm text-[var(--ink-secondary)]">{t.waitingBody}</p>
      </section>
    );
  }

  const displayFamily = translateFamily(reading.baseFamily, lang);
  const displayShade = translateShade(reading.shade, lang);
  const displayDescriptor = translateDescriptor(reading.descriptor, lang);
  const isCopied = copiedHex === reading.hex;

  const handleCopySwatch = async () => {
    await copyText(reading.hex);
    setCopiedHex(reading.hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === reading.hex ? null : prev));
    }, 1500);
  };

  return (
    <section
      aria-label={t.baseFamily}
      aria-live="polite"
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5"
    >
      {toolbar}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
            {t.baseFamily}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] leading-tight break-words">
            {displayFamily}
          </h2>
          <p className="text-lg font-bold text-[var(--ink-secondary)] mt-1">
            {t.shadeLabel}:{' '}
            <span className="text-[var(--ink-primary)]">{displayShade}</span>
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            {displayDescriptor}
          </p>

          {onSpeak && (
            <button
              type="button"
              onClick={onSpeak}
              aria-label={t.speak}
              className="mt-3 min-h-[44px] px-4 py-2 bg-[var(--ink-primary)] text-[var(--bg-surface)] text-xs font-bold inline-flex items-center gap-2 hover:opacity-90 active:opacity-80"
            >
              <SpeakerIcon className="w-4 h-4" />
              <span>{t.speak}</span>
            </button>
          )}
        </div>

        {/* Clickable sampled color swatch & HEX button for 1-tap copy */}
        <button
          type="button"
          onClick={handleCopySwatch}
          aria-label={`${t.copyAction} ${reading.hex}`}
          title={`${t.copyAction} ${reading.hex}`}
          className="shrink-0 flex flex-col items-center gap-1.5 p-1.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--ink-primary)] active:opacity-80"
        >
          <span
            aria-hidden="true"
            style={{ backgroundColor: reading.hex }}
            className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[var(--ink-primary)] block"
          />
          <span className="tabular-mono text-xs font-bold text-[var(--ink-primary)]">
            {isCopied ? t.copied : reading.hex}
          </span>
          <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
            {isCopied ? reading.hex : t.tapToCopy}
          </span>
        </button>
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
