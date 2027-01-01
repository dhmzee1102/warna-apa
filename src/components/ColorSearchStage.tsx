import { useMemo, useState } from 'react';
import type { ColorDictionaryId } from '../lib/colorDictionary';
import { identifyColor, type ColorReading } from '../lib/colorEngine';
import {
  formatSearchLabel,
  QUICK_PICK_COLORS,
  searchColors,
} from '../lib/colorSearch';
import { translateFamily, UI_COPY, type AppLang } from '../lib/i18n';
import { SearchIcon } from './Icons';

interface ColorSearchStageProps {
  lang: AppLang;
  dictionaryId: ColorDictionaryId;
  activeReading: ColorReading | null;
  onSelectColor: (reading: ColorReading, commitHistory: boolean) => void;
}

export function ColorSearchStage({
  lang,
  dictionaryId,
  activeReading,
  onSelectColor,
}: ColorSearchStageProps) {
  const [query, setQuery] = useState('');
  const t = UI_COPY[lang];

  const result = useMemo(
    () => searchColors(query, dictionaryId),
    [query, dictionaryId]
  );

  const emitRgb = (rgb: [number, number, number], commitHistory: boolean) => {
    const identified = identifyColor(
      rgb[0],
      rgb[1],
      rgb[2],
      null,
      false,
      dictionaryId
    );
    onSelectColor(identified, commitHistory);
  };

  const handleInputChange = (nextValue: string) => {
    setQuery(nextValue);
    const nextRes = searchColors(nextValue, dictionaryId);
    if (nextRes.parsedRgb) {
      emitRgb(nextRes.parsedRgb, false);
    } else if (nextRes.matches.length > 0) {
      emitRgb(nextRes.matches[0].rgb, false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (result.parsedRgb) {
      emitRgb(result.parsedRgb, true);
    } else if (result.matches.length > 0) {
      emitRgb(result.matches[0].rgb, true);
    }
  };

  const previewHex =
    result.parsedHex ??
    result.matches[0]?.hex ??
    activeReading?.hex ??
    '#F4F4F5';

  const hasQuery = query.trim().length > 0;
  const noMatch = hasQuery && !result.parsedRgb && result.matches.length === 0;

  return (
    <section
      aria-label={t.searchStageAria}
      className="relative w-full min-h-[340px] lg:min-h-[420px] bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-5 flex flex-col gap-4"
    >
      {/* Optical corner metering brackets matching Viewport identity motif */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[var(--ink-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[var(--ink-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[var(--ink-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[var(--ink-primary)]"
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 pt-1">
        <label
          htmlFor="color-search-input"
          className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]"
        >
          {t.searchLabel}
        </label>
        <div className="flex items-stretch gap-2">
          <div className="relative flex-1 min-w-0">
            <SearchIcon className="w-4 h-4 text-[var(--ink-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="color-search-input"
              type="text"
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              autoComplete="off"
              className="w-full min-h-[48px] pl-9 pr-3 py-2 text-sm font-bold bg-[var(--bg-subtle)] text-[var(--ink-primary)] border-2 border-[var(--border-control)] placeholder:text-[var(--ink-secondary)] placeholder:font-normal"
            />
          </div>
          {hasQuery && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.searchClearAria}
              className="min-h-[48px] min-w-[48px] px-3 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-sm font-bold hover:bg-[var(--bg-subtle)] shrink-0"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {/* Large live color preview stage */}
      <div
        role="img"
        aria-label={activeReading ? `${translateFamily(activeReading.baseFamily, lang)} ${previewHex}` : previewHex}
        style={{ backgroundColor: previewHex }}
        className="relative flex-1 min-h-[120px] border-2 border-[var(--ink-primary)] flex items-end p-3"
      >
        <span className="px-2.5 py-1 bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--ink-primary)] text-xs font-bold tabular-mono">
          {activeReading
            ? `${translateFamily(activeReading.baseFamily, lang)} · ${previewHex}`
            : previewHex}
        </span>
      </div>

      {/* Results or quick examples */}
      {noMatch ? (
        <p role="status" className="text-xs font-bold text-[var(--ink-secondary)]">
          {t.searchNoMatch}
        </p>
      ) : (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-2">
            {hasQuery ? t.searchMatches : t.searchQuickPicks}
          </p>
          <div className="flex flex-wrap gap-2">
            {(hasQuery ? result.matches : QUICK_PICK_COLORS).map((item) => {
              const label = formatSearchLabel(item.shade, item.baseFamily, lang);
              return (
                <button
                  key={`${item.hex}-${item.shade}`}
                  type="button"
                  onClick={() => {
                    setQuery(label);
                    emitRgb(item.rgb, true);
                  }}
                  className="min-h-[44px] px-3 py-1.5 border border-[var(--border-control)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-bold inline-flex items-center gap-2 hover:bg-[var(--bg-page)]"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.hex }}
                    className="w-4 h-4 shrink-0 border border-[var(--ink-primary)]"
                  />
                  <span>{label}</span>
                  <span className="tabular-mono font-normal text-[var(--ink-secondary)]">
                    {item.hex}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
