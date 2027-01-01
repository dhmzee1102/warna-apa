import { useCallback, useEffect, useRef, useState } from 'react';
import { ColorSearchStage } from './components/ColorSearchStage';
import { CompareCard } from './components/CompareCard';
import { KidsPanel } from './components/KidsPanel';
import { ReadoutCard } from './components/ReadoutCard';
import { ShadesCard } from './components/ShadesCard';
import { TutorialModal } from './components/TutorialModal';
import { Viewport, type ViewportMode } from './components/Viewport';
import {
  CameraIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  SunMoonIcon,
  UploadImageIcon,
} from './components/Icons';
import { identifyColor, type ColorReading, type SampleGridSize } from './lib/colorEngine';
import { COLOR_DICTIONARIES, type ColorDictionaryId } from './lib/colorDictionary';
import {
  translateDictionaryLabel,
  translateFamily,
  translateShade,
  toSimpleColorName,
  UI_COPY,
  type AppLang,
} from './lib/i18n';

const APP_VERSION = '1.6.0';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<AppLang>('en');
  const [showAbout, setShowAbout] = useState<boolean>(false);
  const [showInstall, setShowInstall] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [kidsMode, setKidsMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('warna-apa-kids') === '1';
    } catch {
      return false;
    }
  });
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('warna-apa-welcomed');
    } catch {
      return false;
    }
  });
  const [showWhatsNew, setShowWhatsNew] = useState<boolean>(() => {
    try {
      const welcomed = localStorage.getItem('warna-apa-welcomed');
      const seenVer = localStorage.getItem('warna-apa-version');
      return Boolean(welcomed && seenVer !== APP_VERSION);
    } catch {
      return false;
    }
  });
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);
  const [mode, setMode] = useState<ViewportMode>('initial');
  const [gridSize, setGridSize] = useState<SampleGridSize>(5);
  const [dictionaryId, setDictionaryId] = useState<ColorDictionaryId>(() => {
    try {
      const saved = localStorage.getItem('warna-apa-dictionary') as ColorDictionaryId | null;
      return saved && saved in COLOR_DICTIONARIES ? saved : 'everyday';
    } catch {
      return 'everyday';
    }
  });
  const [reading, setReading] = useState<ColorReading | null>(null);
  const [lockedColor, setLockedColor] = useState<ColorReading | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [whiteBalanceGain, setWhiteBalanceGain] = useState<[number, number, number]>([1, 1, 1]);
  const [wbNotice, setWbNotice] = useState<boolean>(false);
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

  const speakText = useCallback(
    (text: string) => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'bm' ? 'ms-MY' : 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    },
    [lang]
  );

  const formatSpoken = useCallback(
    (r: ColorReading) =>
      lang === 'bm'
        ? `${translateFamily(r.baseFamily, 'bm')}, tona ${translateShade(r.shade, 'bm')}.`
        : r.spokenSummary,
    [lang]
  );

  const handleSpeakNow = useCallback(() => {
    if (!reading) return;
    speakText(formatSpoken(reading));
  }, [formatSpoken, reading, speakText]);

  const handleToggleFreeze = useCallback(() => {
    if (mode === 'live') {
      setMode('frozen');
      if (reading) setLockedColor(reading);
    } else if (mode === 'frozen') {
      setMode('live');
    }
  }, [mode, reading]);

  const handleStartCamera = useCallback(() => {
    if (mode === 'search') {
      setMode('initial');
    }
    setCameraTrigger((n) => n + 1);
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

  const handleCalibrateWhite = useCallback(() => {
    if (!reading) return;
    const [r, g, b] = reading.rgb;
    if (r < 20 || g < 20 || b < 20) return;
    const clampGain = (v: number) => Math.max(0.5, Math.min(2.0, v));
    setWhiteBalanceGain([clampGain(245 / r), clampGain(245 / g), clampGain(245 / b)]);
    setWbNotice(true);
    window.setTimeout(() => setWbNotice(false), 2500);
  }, [reading]);

  const handleResetWhiteBalance = useCallback(() => {
    setWhiteBalanceGain([1, 1, 1]);
    setWbNotice(false);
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
      const picked = identifyColor(r, g, b, null, false, dictionaryId);
      setReading(picked);
      setLockedColor(picked);
      addToHistory(picked);
    } catch {
      // User cancelled EyeDropper
    }
  }, [addToHistory]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  // Load image shared via Android Web Share Target (?shared=1)
  useEffect(() => {
    if (!window.location.search.includes('shared=1') || !('caches' in window)) return;
    (async () => {
      try {
        const cache = await caches.open('warna-apa-shared');
        const res = await cache.match('./shared-image');
        if (res) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          setUploadedImageUrl(url);
          setUploadedFileName('Shared Photo');
          setMode('photo');
          await cache.delete('./shared-image');
        }
      } catch {
        // Ignore cache read errors
      } finally {
        window.history.replaceState({}, '', './');
      }
    })();
  }, []);

  const handleInstallApp = useCallback(async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else {
      window.alert(UI_COPY[lang].installHint);
    }
  }, [installPrompt, lang]);

  const toggleKidsMode = useCallback(() => {
    setKidsMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('warna-apa-kids', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const dismissWelcome = useCallback(() => {
    setShowWelcome(false);
    setShowTutorial(true);
    try {
      localStorage.setItem('warna-apa-welcomed', '1');
      localStorage.setItem('warna-apa-version', APP_VERSION);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dismissWhatsNew = useCallback(() => {
    setShowWhatsNew(false);
    try {
      localStorage.setItem('warna-apa-version', APP_VERSION);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showWelcome) dismissWelcome();
        else if (showTutorial) setShowTutorial(false);
        else if (showWhatsNew) dismissWhatsNew();
        else if (showInstall) setShowInstall(false);
        else if (showAbout) setShowAbout(false);
        else if (showMenu) setShowMenu(false);
        else if (mode === 'frozen') setMode('live');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismissWelcome, dismissWhatsNew, mode, showAbout, showInstall, showMenu, showTutorial, showWelcome, showWhatsNew]);

  const canFreeze = mode === 'live' || mode === 'frozen';
  const t = UI_COPY[lang];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      {/* Top instrument bar */}
      <header className="border-b-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] relative">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="sr-only">Warna Apa</h1>
            <img
              src="./logo.png"
              alt="Warna Apa"
              width={180}
              height={56}
              className={`h-12 sm:h-14 w-auto object-contain ${
                theme === 'dark' ? 'invert mix-blend-screen' : 'bg-white'
              }`}
            />
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
              {t.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {kidsMode && (
              <button
                type="button"
                onClick={toggleKidsMode}
                className="min-h-[44px] px-3 py-2 border-2 border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] text-xs font-bold hover:opacity-90"
              >
                {t.exitKidsMode}
              </button>
            )}
            {supportsEyeDropper && !kidsMode && (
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
              aria-label={t.toggleLangAria}
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold hover:bg-[var(--bg-subtle)]"
            >
              {lang === 'en' ? 'BM' : 'EN'}
            </button>
            <button
              type="button"
              aria-expanded={showMenu}
              aria-haspopup="menu"
              aria-label={t.menu}
              onClick={() => setShowMenu((prev) => !prev)}
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-sm font-bold hover:bg-[var(--bg-subtle)]"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Compact header menu */}
        {showMenu && (
          <div
            role="menu"
            aria-label={t.menu}
            className="absolute right-4 top-full mt-1 z-40 w-52 bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] p-2 flex flex-col gap-1"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowInstall(true);
                setShowMenu(false);
              }}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {t.installApp}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
                setShowMenu(false);
              }}
              aria-label={t.switchTheme}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-2"
            >
              <SunMoonIcon className="w-4 h-4" />
              <span>{t.switchTheme}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                toggleKidsMode();
                setShowMenu(false);
              }}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {kidsMode ? t.exitKidsMode : t.kidsMode}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowTutorial(true);
                setShowMenu(false);
              }}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {t.tutorial}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowAbout(true);
                setShowMenu(false);
              }}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {t.about}
            </button>
            <a
              role="menuitem"
              href="https://github.com/dhmzee1102/warna-apa/issues/new"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowMenu(false)}
              className="min-h-[44px] px-3 py-2 text-left text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] inline-flex items-center"
            >
              {t.feedback}
            </a>
          </div>
        )}
      </header>

      {/* Main bench */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 lg:py-6 pb-24 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Desktop mode switcher (moved to bottom thumb bar on mobile) */}
            <div role="tablist" aria-label={t.inputSourceAria} className="hidden lg:grid grid-cols-3 gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'live' || mode === 'frozen' || mode === 'loading'}
                onClick={handleStartCamera}
                className={`min-h-[44px] px-4 py-2 text-sm font-bold border-2 inline-flex items-center justify-center gap-2 ${
                  mode === 'live' || mode === 'frozen' || mode === 'loading'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <CameraIcon className="w-4 h-4" />
                <span>{t.cameraTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'photo'}
                onClick={handleRequestUpload}
                className={`min-h-[44px] px-4 py-2 text-sm font-bold border-2 inline-flex items-center justify-center gap-2 ${
                  mode === 'photo'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <UploadImageIcon className="w-4 h-4" />
                <span>{t.uploadTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'search'}
                onClick={() => setMode('search')}
                className={`min-h-[44px] px-4 py-2 text-sm font-bold border-2 inline-flex items-center justify-center gap-2 ${
                  mode === 'search'
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <SearchIcon className="w-4 h-4" />
                <span>{t.searchTab}</span>
              </button>
            </div>

            {mode === 'search' ? (
              <ColorSearchStage
                lang={lang}
                dictionaryId={dictionaryId}
                activeReading={reading}
                onSelectColor={(r, commitHistory) => {
                  setReading(r);
                  setLockedColor(r);
                  if (commitHistory) {
                    addToHistory(r);
                    if (kidsMode) {
                      speakText(toSimpleColorName(r.baseFamily, lang));
                    }
                  }
                }}
              />
            ) : (
              <Viewport
                mode={mode}
                lang={lang}
                gridSize={gridSize}
                dictionaryId={dictionaryId}
                whiteBalanceGain={whiteBalanceGain}
                cameraTrigger={cameraTrigger}
                onModeChange={setMode}
                onReading={(r) => {
                  setReading(r);
                  if (mode === 'photo' || mode === 'frozen') {
                    setLockedColor(r);
                    if (kidsMode) {
                      speakText(toSimpleColorName(r.baseFamily, lang));
                    }
                  }
                }}
                onCommitReading={addToHistory}
                onRequestUpload={handleRequestUpload}
                uploadedImageUrl={uploadedImageUrl}
                uploadedFileName={uploadedFileName}
              />
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            {kidsMode ? (
              <KidsPanel reading={reading} lang={lang} onSpeak={speakText} />
            ) : (
              <>
            <ReadoutCard
              reading={reading}
              lang={lang}
              isLiveCamera={mode === 'live'}
              onSpeak={handleSpeakNow}
              toolbar={
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--border-subtle)]">
                  <label
                    htmlFor="color-dictionary-select"
                    className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] shrink-0"
                  >
                    {t.dictionaryLabel}
                  </label>
                  <select
                    id="color-dictionary-select"
                    value={dictionaryId}
                    onChange={(e) => {
                      const next = e.target.value as ColorDictionaryId;
                      setDictionaryId(next);
                      if (reading) {
                        const updated = identifyColor(
                          reading.rgb[0],
                          reading.rgb[1],
                          reading.rgb[2],
                          null,
                          false,
                          next
                        );
                        setReading(updated);
                        if (lockedColor && lockedColor.hex === reading.hex) {
                          setLockedColor(updated);
                        }
                      }
                      try {
                        localStorage.setItem('warna-apa-dictionary', next);
                      } catch {
                        // Ignore storage quota errors
                      }
                    }}
                    className="h-11 px-2.5 py-0 text-xs font-bold leading-normal border border-[var(--border-control)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] max-w-[68%] self-center"
                  >
                    {Object.values(COLOR_DICTIONARIES).map((dict) => (
                      <option key={dict.id} value={dict.id}>
                        {translateDictionaryLabel(dict.id, dict.label, lang)} ({dict.shades.length})
                      </option>
                    ))}
                  </select>
                </div>
              }
            />

            {/* Desktop Freeze/Resume control when camera is active (Speak lives inside ReadoutCard) */}
            {canFreeze && (
              <div className="hidden lg:block">
                <button
                  type="button"
                  onClick={handleToggleFreeze}
                  className="w-full min-h-[48px] px-4 py-3 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)]"
                >
                  {mode === 'frozen' ? (
                    <>
                      <PlayIcon className="w-4 h-4" />
                      {t.resume}
                    </>
                  ) : (
                    <>
                      <PauseIcon className="w-4 h-4" />
                      {t.freeze}
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Labeled Recent Colors */}
            {history.length > 0 && (
              <section
                aria-label={t.recentColors}
                className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                    {t.recentColors}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setHistory([]);
                      localStorage.removeItem('warna-apa-history');
                    }}
                    className="min-h-[44px] px-3 text-xs font-bold underline text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    {t.clear}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((item) => (
                    <button
                      key={item.hex}
                      type="button"
                      onClick={() => {
                        setReading(item);
                        setLockedColor(item);
                      }}
                      className="min-h-[44px] px-2.5 py-1.5 border border-[var(--border-control)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-bold inline-flex items-center gap-2 hover:bg-[var(--bg-page)]"
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: item.hex }}
                        className="w-4 h-4 shrink-0 border border-[var(--ink-primary)]"
                      />
                      <span>{translateFamily(item.baseFamily, lang)}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <CompareCard
              lang={lang}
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

            <ShadesCard lockedColor={lockedColor} lang={lang} />

            {/* Collapsible Advanced settings & technical codes */}
            <details className="bg-[var(--bg-surface)] border-2 border-[var(--border-control)] p-4">
              <summary className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] select-none">
                {canFreeze ? t.advanced : t.advancedPhoto}
              </summary>

              <div className="mt-4 flex flex-col gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-2">
                    {t.samplingGrid}
                  </p>
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.samplingGrid}>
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

                {canFreeze && (
                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <p className="text-xs text-[var(--ink-secondary)] mb-2">{t.calibrateHint}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!reading}
                        onClick={handleCalibrateWhite}
                        className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                      >
                        {t.calibrateWhite}
                      </button>
                      {isCalibrated && (
                        <button
                          type="button"
                          onClick={handleResetWhiteBalance}
                          className="min-h-[44px] px-3 py-2 text-xs font-bold border-2 border-[var(--border-control)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                        >
                          {t.resetWb}
                        </button>
                      )}
                      {wbNotice && (
                        <span className="text-xs font-bold text-[var(--ink-primary)]">
                          {t.calibratedDone}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {reading && (
                  <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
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
                )}
              </div>
            </details>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Mobile thumb-friendly bottom mode & capture bar */}
      <nav
        aria-label={t.primaryActionsAria}
        className="lg:hidden fixed bottom-0 inset-x-0 bg-[var(--bg-surface)] border-t-2 border-[var(--border-control)] px-3 py-2 z-30"
      >
        <div className="max-w-lg mx-auto grid grid-cols-3 gap-2">
          {canFreeze ? (
            <button
              type="button"
              onClick={handleToggleFreeze}
              className="min-h-[48px] px-2 py-2 bg-[var(--ink-primary)] text-[var(--bg-surface)] border-2 border-[var(--ink-primary)] font-bold text-xs inline-flex items-center justify-center gap-1.5"
            >
              {mode === 'frozen' ? (
                <>
                  <PlayIcon className="w-4 h-4 shrink-0" />
                  <span>{t.resume}</span>
                </>
              ) : (
                <>
                  <PauseIcon className="w-4 h-4 shrink-0" />
                  <span>{t.freeze}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCameraTrigger((n) => n + 1)}
              className={`min-h-[48px] px-2 py-2 border-2 font-bold text-xs inline-flex items-center justify-center gap-1.5 ${
                mode === 'loading'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <CameraIcon className="w-4 h-4 shrink-0" />
              <span>{t.cameraTab}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRequestUpload}
            className={`min-h-[48px] px-2 py-2 border-2 font-bold text-xs inline-flex items-center justify-center gap-1.5 ${
              mode === 'photo'
                ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <UploadImageIcon className="w-4 h-4 shrink-0" />
            <span>{t.uploadShortTab}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('search')}
            className={`min-h-[48px] px-2 py-2 border-2 font-bold text-xs inline-flex items-center justify-center gap-1.5 ${
              mode === 'search'
                ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <SearchIcon className="w-4 h-4 shrink-0" />
            <span>{t.searchTab}</span>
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
            <div className="flex items-center justify-between gap-2">
              <h2 id="welcome-dialog-title" className="text-xl font-bold text-[var(--ink-primary)]">
                {t.welcomeTitle}
              </h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`min-h-[36px] px-2.5 text-xs font-bold border ${
                    lang === 'en'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('bm')}
                  className={`min-h-[36px] px-2.5 text-xs font-bold border ${
                    lang === 'bm'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]'
                  }`}
                >
                  BM
                </button>
              </div>
            </div>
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

      {showWhatsNew && !showWelcome && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsnew-dialog-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] max-w-md w-full p-6 flex flex-col gap-4">
            <h2 id="whatsnew-dialog-title" className="text-xl font-bold text-[var(--ink-primary)]">
              {t.whatsNewTitle}
            </h2>
            <ul className="list-disc pl-5 text-sm text-[var(--ink-secondary)] space-y-1.5">
              {t.whatsNewItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={dismissWhatsNew}
              className="min-h-[48px] px-5 py-3 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm hover:opacity-90"
            >
              {t.gotIt}
            </button>
          </div>
        </div>
      )}

      {showInstall && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-dialog-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-primary)] max-w-md w-full p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h2 id="install-dialog-title" className="text-lg font-bold text-[var(--ink-primary)]">
                {t.installModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowInstall(false)}
                aria-label={t.close}
                className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[var(--border-control)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                {t.close}
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  handleInstallApp();
                  setShowInstall(false);
                }}
                className="w-full text-left p-3.5 border-2 border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:opacity-90"
              >
                <p className="text-sm font-bold">{t.installWebApp}</p>
                <p className="text-xs opacity-90 mt-1">{t.installWebAppDesc}</p>
              </button>

              <a
                href="https://github.com/dhmzee1102/warna-apa/releases/download/v1.2.1/Warna-Apa-Floating-Widget.zip"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowInstall(false)}
                className="w-full text-left p-3.5 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] block"
              >
                <p className="text-sm font-bold">{t.installWidget}</p>
                <p className="text-xs text-[var(--ink-secondary)] mt-1">{t.installWidgetDesc}</p>
              </a>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href="https://chromewebstore.google.com/detail/warna-apa-accessible-colo/ffcdnhcenaadmblnniikikfgpfalieni"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowInstall(false)}
                  className="min-h-[44px] px-3 py-2 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold text-center inline-flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                >
                  {t.installChrome}
                </a>
                <a
                  href="https://microsoftedge.microsoft.com/addons/detail/warna-apa-accessible-col/kobfjemachijaaaahofakplnbfehphpi"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowInstall(false)}
                  className="min-h-[44px] px-3 py-2 border-2 border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] text-xs font-bold text-center inline-flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                >
                  {t.installEdge}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTutorial && (
        <TutorialModal lang={lang} onClose={() => setShowTutorial(false)} />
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
                {t.versionLabel}
              </p>
              <p className="text-sm font-bold tabular-mono text-[var(--ink-primary)]">
                v{APP_VERSION}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                {t.whatsNewTitle}
              </p>
              <ul className="list-disc pl-4 text-xs text-[var(--ink-secondary)] space-y-1">
                {t.whatsNewItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                {t.disclaimerLabel}
              </p>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {t.disclaimerBody}
              </p>
            </div>

            <a
              href="https://github.com/dhmzee1102/warna-apa/issues/new"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-xs text-center inline-flex items-center justify-center hover:opacity-90"
            >
              {t.feedbackCta}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
