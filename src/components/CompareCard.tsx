import { deltaE2000, type ColorReading } from '../lib/colorEngine';

interface CompareCardProps {
  colorA: ColorReading | null;
  colorB: ColorReading | null;
  onPinA: () => void;
  onPinB: () => void;
  onClear: () => void;
  canPin: boolean;
}

function describeComparison(a: ColorReading, b: ColorReading): string {
  const delta = deltaE2000(a.lab, b.lab);
  if (delta < 5) {
    return `Very close match: both are ${a.baseFamily}.`;
  }
  if (a.baseFamily === b.baseFamily) {
    return `Same family (${a.baseFamily}), different shades: ${a.shade} vs ${b.shade}.`;
  }
  if (delta < 18) {
    return `Similar tone: ${a.baseFamily} vs ${b.baseFamily}.`;
  }
  return `Distinct colors: ${a.baseFamily} vs ${b.baseFamily}.`;
}

export function CompareCard({
  colorA,
  colorB,
  onPinA,
  onPinB,
  onClear,
  canPin,
}: CompareCardProps) {
  return (
    <section
      aria-label="Compare two colors"
      className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
          Compare Two Colors
        </p>
        {(colorA || colorB) && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-bold underline text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
              Color A
            </span>
            <button
              type="button"
              disabled={!canPin}
              onClick={onPinA}
              className="min-h-[36px] px-2.5 py-1 text-xs font-bold border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
            >
              Pin A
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
                  {colorA.baseFamily}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] truncate">
                  {colorA.shade}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-secondary)]">Not pinned</p>
          )}
        </div>

        <div className="border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
              Color B
            </span>
            <button
              type="button"
              disabled={!canPin}
              onClick={onPinB}
              className="min-h-[36px] px-2.5 py-1 text-xs font-bold border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
            >
              Pin B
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
                  {colorB.baseFamily}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] truncate">
                  {colorB.shade}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-secondary)]">Not pinned</p>
          )}
        </div>
      </div>

      {colorA && colorB && (
        <p className="text-sm font-bold text-[var(--ink-primary)] pt-2 border-t border-[var(--border-subtle)]">
          {describeComparison(colorA, colorB)}
        </p>
      )}
    </section>
  );
}
