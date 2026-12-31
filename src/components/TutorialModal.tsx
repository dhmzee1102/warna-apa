import { useState } from 'react';
import { UI_COPY, type AppLang } from '../lib/i18n';

interface TutorialModalProps {
  lang: AppLang;
  onClose: () => void;
}

export function TutorialModal({ lang, onClose }: TutorialModalProps) {
  const [step, setStep] = useState(0);
  const t = UI_COPY[lang];
  const steps = t.tutorialSteps;
  const current = steps[step];
  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-dialog-title"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    >
      <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] max-w-md w-full p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
            {t.tutorial} ({step + 1}/{steps.length})
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 py-2 border border-[var(--border-control)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {t.skip}
          </button>
        </div>

        <div>
          <h2 id="tutorial-dialog-title" className="text-lg font-bold text-[var(--ink-primary)] mb-2">
            {current.title}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            {current.body}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="min-h-[44px] px-4 py-2 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold hover:bg-[var(--bg-subtle)] disabled:opacity-40"
          >
            {t.back}
          </button>

          <button
            type="button"
            onClick={() => (isLast ? onClose() : setStep((s) => s + 1))}
            className="min-h-[44px] px-5 py-2 bg-[var(--ink-primary)] text-[var(--bg-surface)] text-xs font-bold hover:opacity-90"
          >
            {isLast ? t.done : t.next}
          </button>
        </div>
      </div>
    </div>
  );
}
