import { useCallback, useEffect, useRef, useState } from 'react';
import { CompareCard } from './components/CompareCard';
import { ReadoutCard } from './components/ReadoutCard';
import { Viewport, type ViewportMode } from './components/Viewport';
import {
  PauseIcon,
  PlayIcon,
  SpeakerIcon,
  SunMoonIcon,
  UploadImageIcon,
} from './components/Icons';
import { identifyColor, type ColorReading, type SampleGridSize } from './lib/colorEngine';
import { translateFamily, UI_COPY, type AppLang } from './lib/i18n';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<AppLang>('en');
  const [showAbout, setShowAbout] = useState<boolean>(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('warna-apa-welcomed');
    } catch {
      return false;
    }
  });
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);
  const [mode, setMode] = useState<ViewportMode>('initial');
  const [gridSize, setGridSize] = useState<SampleGridSize>(5);
  const [reading, setReading] = useState<ColorReading | null>(null);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [whiteBalanceGain, setWhiteBalanceGain] = useState<[number, number, number]>([1, 1, 1]);
  const [colorA, setColorA] = useState<ColorReading | null>(null);
  const [colorB, setColorB] = useState<ColorReading | null>(null);
  const [history, setHistory] = useState<ColorReading[]>(() => {
    try {
      const saved = localStorage.getItem('warna-apa-history');
      return saved ? (JSON.parse(saved) as ColorReading[]) : [];
    } catch {
      return [];
    }
  });

  const addToHistory = useCallback((item: ColorReading) => {
    setHistory((prev) => {
      const next = [item, ...prev.filter((x) => x.hex !== item.hex)].slice(0, 8);
      try {
        localStorage.setItem('warna-apa-history', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;
  const isCalibrated =
    whiteBalanceGain[0] !== 1 || whiteBalanceGain[1] !== 1 || whiteBalanceGain[2] !== 1;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastSpokenFamilyRef = useRef<string | null>(null);
  const stableTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (uploadedImageUrl) {
        URL.revokeObjectURL(uploadedImageUrl);
      }
    };
  }, [uploadedImageUrl]);

  const speakText = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'bm' ? 'ms-MY' : 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }, [lang]);

  const handleSpeakNow = useCallback(() => {
    if (!reading) return;
    const text =
      lang === 'bm'
        ? `${translateFamily(reading.baseFamily, 'bm')}, tona ${reading.shade}.`
        : reading.spokenSummary;
    speakText(text);
  }, [lang, reading, speakText]);

  // Auto-speak only when the base color family changes and holds steady for ~600ms
  useEffect(() => {
    if (!autoSpeak || !reading) return;
    if (reading.baseFamily === lastSpokenFamilyRef.current) return;

    if (stableTimerRef.current !== null) {
      window.clearTimeout(stableTimerRef.current);
    }

    const candidateFamily = reading.baseFamily;
    const candidateSummary = reading.spokenSummary;

    stableTimerRef.current = window.setTimeout(() => {
      lastSpokenFamilyRef.current = candidateFamily;
      speakText(candidateSummary);
    }, 600);

    return () => {
      if (stableTimerRef.current !== null) {
        window.clearTimeout(stableTimerRef.current);
      }
    };
  }, [autoSpeak, reading, speakText]);

  const handleToggleFreeze = useCallback(() => {
    if (mode === 'live') {
      setMode('frozen');
    } else if (mode === 'frozen') {
      setMode('live');
    }
  }, [mode]);

  const handleRequestUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (uploadedImageUrl) {
      URL.revokeObjectURL(uploadedImageUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setUploadedImageUrl(nextUrl);
    setUploadedFileName(file.name);
    setMode('photo');
    event.target.value = '';
  };

  // Keyboard shortcuts: Space to freeze/resume when not focused on a button, Escape to return to live
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mode === 'frozen') {
        setMode('live');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode]);

  const handleCalibrateWhite = useCallback(() => {
    if (!reading) return;
    const [r, g, b] = reading.rgb;
    if (r < 20 || g < 20 || b < 20) return;
    const clampGain = (v: number) => Math.max(0.5, Math.min(2.0, v));
    setWhiteBalanceGain([
      clampGain(245 / r),
      clampGain(245 / g),
      clampGain(245 / b),
    ]);
  }, [reading]);

  const handleResetWhiteBalance = useCallback(() => {
    setWhiteBalanceGain([1, 1, 1]);
  }, []);

  const handleEyeDropper = useCallback(async () => {
    if (!('EyeDropper' in window)) return;
    try {
      const EyeDropperCtor = (window as unknown as {
        EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
      }).EyeDropper;
      const dropper = new EyeDropperCtor();
      const result = await dropper.open();
      const hex = result.sRGBHex.replace('#', '');
      const num = parseInt(hex, 16);
      const r = (num >> 16) & 255;
      const g = (num >> 8) & 255;
      const b = num & 255;
      const picked = identifyColor(r, g, b, null, false);
      setReading(picked);
      addToHistory(picked);
    } catch {
      // User cancelled EyeDropper
    }
  }, [addToHistory]);

  const dismissWelcome = useCallback(() => {
    setShowWelcome(false);
    try {
      localStorage.setItem('warna-apa-welcomed', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const canFreeze = mode === 'live' || mode === 'frozen';
  const t = UI_COPY[lang];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      {/* Top instrument bar */}
      <header className="border-b-2 border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
              Warna Apa
            </h1>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {supportsEyeDropper && (
              <button
                type="button"
                onClick={handleEyeDropper}
                className="min-h-[44px] px-3 py-2 border-2 border-[var(--border-control)] bg-[var(--ink-primary)] text-[var(--bg-surface)] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90"
              >
                <span>{t.pickColor}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'bm' : 'en'))}
              aria-label="Toggle language between English and Bahasa Melayu"
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold hover:bg-[var(--bg-subtle)]"
            >
              {lang === 'en' ? 'BM' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setShowAbout(true)}
              className="min-h-[44px] px-3 py-2 border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold hover:bg-[var(--bg-subtle)]"
            >
              {t.about}
            </button>
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold inline-flex items-center gap-2 hover:bg-[var(--bg-subtle)]"
            >
              <SunMoonIcon className="w-4 h-4" />
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main bench: single column on phone, 2-column optical bench on desktop */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 lg:py-6 pb-24 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Easy mode switcher: Camera vs Upload Photo */}
            <div
              role="tablist"
              aria-label="Input source"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'live' || mode === 'frozen' || mode === 'loading'}
                onClick={() => setCameraTrigger((n) => n + 1)}
                className={`min-h-[44px] px-4 py-2 text-sm font-bold border-2 ${
                  mode === 'live' || mode === 'frozen' || mode === 'loading'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {t.cameraTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'photo'}
                onClick={handleRequestUpload}
                className={`min-h-[44px] px-4 py-2 text-sm font-bold border-2 ${
                  mode === 'photo'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {t.uploadTab}
              </button>
            </div>

            <Viewport
              mode={mode}
              gridSize={gridSize}
              whiteBalanceGain={whiteBalanceGain}
              cameraTrigger={cameraTrigger}
              onModeChange={setMode}
              onReading={setReading}
              onRequestUpload={handleRequestUpload}
              uploadedImageUrl={uploadedImageUrl}
              uploadedFileName={uploadedFileName}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <ReadoutCard reading={reading} lang={lang} />

            {/* Sampling & Speech settings */}
            <section
              aria-label="Sampling and speech settings"
              className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4 flex flex-col gap-4"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-2">
                  Sampling Grid
                </p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Sampling grid size">
                  {([1, 5, 10] as SampleGridSize[]).map((size) => {
                    const active = gridSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGridSize(size)}
                        className={`min-h-[44px] px-3 py-2 text-sm font-bold border-2 ${
                          active
                            ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        {size}x{size} px
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <label
                  htmlFor="auto-speak-toggle"
                  className="text-sm font-bold text-[var(--ink-primary)]"
                >
                  Auto-Speak on Change
                </label>
                <button
                  id="auto-speak-toggle"
                  type="button"
                  role="switch"
                  aria-checked={autoSpeak}
                  onClick={() => setAutoSpeak((prev) => !prev)}
                  className={`min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 ${
                    autoSpeak
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {autoSpeak ? 'On' : 'Off'}
                </button>
              </div>

              {/* White Balance Calibration & Desktop EyeDropper */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  disabled={!reading}
                  onClick={handleCalibrateWhite}
                  className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                >
                  Calibrate White
                </button>
                {isCalibrated && (
                  <button
                    type="button"
                    onClick={handleResetWhiteBalance}
                    className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                  >
                    Reset WB
                  </button>
                )}
                {supportsEyeDropper && (
                  <button
                    type="button"
                    onClick={handleEyeDropper}
                    className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Pick Screen
                  </button>
                )}
              </div>
            </section>

            <CompareCard
              colorA={colorA}
              colorB={colorB}
              onPinA={() => reading && setColorA(reading)}
              onPinB={() => reading && setColorB(reading)}
              onClear={() => {
                setColorA(null);
                setColorB(null);
              }}
              canPin={Boolean(reading)}
            />

            {history.length > 0 && (
              <section
                aria-label="Recent color history"
                className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Recent Colors
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setHistory([]);
                      localStorage.removeItem('warna-apa-history');
                    }}
                    className="text-xs font-bold underline text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((item) => (
                    <button
                      key={item.hex}
                      type="button"
                      onClick={() => {
                        setReading(item);
                      }}
                      title={`${item.baseFamily} (${item.shade}) ${item.hex}`}
                      aria-label={`Select ${item.baseFamily} ${item.shade} ${item.hex}`}
                      style={{ backgroundColor: item.hex }}
                      className="w-9 h-9 border-2 border-[var(--ink-primary)] hover:scale-105"
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Desktop action bar */}
            <div className="hidden lg:grid grid-cols-3 gap-3">
              <button
                type="button"
                disabled={!canFreeze}
                onClick={handleToggleFreeze}
                className="min-h-[48px] px-4 py-3 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] disabled:opacity-40"
              >
                {mode === 'frozen' ? (
                  <>
                    <PlayIcon className="w-4 h-4" />
                    Resume
                  </>
                ) : (
                  <>
                    <PauseIcon className="w-4 h-4" />
                    Freeze
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!reading}
                onClick={handleSpeakNow}
                className="min-h-[48px] px-4 py-3 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40"
              >
                <SpeakerIcon className="w-4 h-4" />
                Speak
              </button>

              <button
                type="button"
                onClick={handleRequestUpload}
                className="min-h-[48px] px-4 py-3 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)]"
              >
                <UploadImageIcon className="w-4 h-4" />
                Upload
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile thumb-friendly bottom action bar */}
      <nav
        aria-label="Primary color actions"
        className="lg:hidden fixed bottom-0 inset-x-0 bg-[var(--bg-surface)] border-t-2 border-[var(--border-control)] px-3 py-2 z-30"
      >
        <div className="max-w-lg mx-auto grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!canFreeze}
            onClick={handleToggleFreeze}
            className="min-h-[48px] px-3 py-2 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold text-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {mode === 'frozen' ? (
              <>
                <PlayIcon className="w-4 h-4" />
                Resume
              </>
            ) : (
              <>
                <PauseIcon className="w-4 h-4" />
                Freeze
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!reading}
            onClick={handleSpeakNow}
            className="min-h-[48px] px-3 py-2 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <SpeakerIcon className="w-4 h-4" />
            Speak
          </button>

          <button
            type="button"
            onClick={handleRequestUpload}
            className="min-h-[48px] px-3 py-2 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <UploadImageIcon className="w-4 h-4" />
            Upload
          </button>
        </div>
      </nav>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {showWelcome && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-dialog-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] max-w-md w-full p-6 flex flex-col gap-4">
            <h2 id="welcome-dialog-title" className="text-xl font-bold text-[var(--ink-primary)]">
              {t.welcomeTitle}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {t.welcomeBody}
            </p>
            <button
              type="button"
              onClick={dismissWelcome}
              className="min-h-[48px] px-5 py-3 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm hover:opacity-90"
            >
              {t.welcomeCta}
            </button>
          </div>
        </div>
      )}

      {showAbout && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-dialog-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] max-w-md w-full p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h2 id="about-dialog-title" className="text-lg font-bold text-[var(--ink-primary)]">
                {t.aboutTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowAbout(false)}
                aria-label={t.close}
                className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {t.close}
              </button>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                {t.developerLabel}
              </p>
              <p className="text-sm font-bold text-[var(--ink-primary)]">
                {t.developerValue}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                {t.disclaimerLabel}
              </p>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {t.disclaimerBody}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
