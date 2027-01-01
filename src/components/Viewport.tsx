import { useCallback, useEffect, useRef, useState } from 'react';
import {
  identifyColor,
  sampleCanvasGrid,
  type ColorReading,
  type SampleGridSize,
} from '../lib/colorEngine';
import { CameraIcon, CrosshairIcon, UploadImageIcon } from './Icons';
import { type ColorDictionaryId } from '../lib/colorDictionary';
import { UI_COPY, type AppLang } from '../lib/i18n';

export type ViewportMode =
  | 'initial'
  | 'loading'
  | 'live'
  | 'frozen'
  | 'photo'
  | 'search'
  | 'error';

interface PinPoint {
  xRatio: number;
  yRatio: number;
}

interface ViewportProps {
  mode: ViewportMode;
  lang: AppLang;
  gridSize: SampleGridSize;
  dictionaryId: ColorDictionaryId;
  whiteBalanceGain: [number, number, number];
  cameraTrigger: number;
  onModeChange: (mode: ViewportMode) => void;
  onReading: (reading: ColorReading) => void;
  onCommitReading?: (reading: ColorReading) => void;
  onRequestUpload: () => void;
  uploadedImageUrl: string | null;
  uploadedFileName: string | null;
}

export function Viewport({
  mode,
  lang,
  gridSize,
  dictionaryId,
  whiteBalanceGain,
  cameraTrigger,
  onModeChange,
  onReading,
  onCommitReading,
  onRequestUpload,
  uploadedImageUrl,
  uploadedFileName,
}: ViewportProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastReadingRef = useRef<ColorReading | null>(null);
  const lastUiUpdateRef = useRef<number>(0);
  const imagePinRef = useRef<PinPoint>({ xRatio: 0.5, yRatio: 0.5 });
  const onReadingRef = useRef(onReading);
  onReadingRef.current = onReading;
  const onCommitReadingRef = useRef(onCommitReading);
  onCommitReadingRef.current = onCommitReading;

  const [pin, setPin] = useState<PinPoint>({ xRatio: 0.5, yRatio: 0.5 });
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState<boolean>(false);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [highlightOn, setHighlightOn] = useState<boolean>(false);
  const [ledMode, setLedMode] = useState<boolean>(false);
  const originalImageDataRef = useRef<ImageData | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  const sampleFromCanvas = useCallback(
    (
      canvas: HTMLCanvasElement,
      targetPin: PinPoint,
      enableHysteresis: boolean,
      commitToHistory = false
    ) => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx || canvas.width === 0 || canvas.height === 0) return;

      const x = targetPin.xRatio * canvas.width;
      const y = targetPin.yRatio * canvas.height;

      let rawR = 0;
      let rawG = 0;
      let rawB = 0;

      // In frozen/photo mode, sample from originalImageDataRef so Highlight mode never dims sampled pixels
      const orig = originalImageDataRef.current;
      if ((mode === 'frozen' || mode === 'photo') && orig && orig.width === canvas.width && orig.height === canvas.height) {
        const half = Math.floor(gridSize / 2);
        const startX = Math.max(0, Math.min(orig.width - gridSize, Math.round(x) - half));
        const startY = Math.max(0, Math.min(orig.height - gridSize, Math.round(y) - half));
        const w = Math.max(1, Math.min(gridSize, orig.width - startX));
        const h = Math.max(1, Math.min(gridSize, orig.height - startY));
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let py = startY; py < startY + h; py++) {
          for (let px = startX; px < startX + w; px++) {
            const idx = (py * orig.width + px) * 4;
            rSum += orig.data[idx];
            gSum += orig.data[idx + 1];
            bSum += orig.data[idx + 2];
            count++;
          }
        }
        rawR = Math.round(rSum / count);
        rawG = Math.round(gSum / count);
        rawB = Math.round(bSum / count);
      } else {
        [rawR, rawG, rawB] = sampleCanvasGrid(
          ctx,
          x,
          y,
          canvas.width,
          canvas.height,
          gridSize,
          mode === 'live' && ledMode
        );
      }

      const r = Math.min(255, Math.round(rawR * whiteBalanceGain[0]));
      const g = Math.min(255, Math.round(rawG * whiteBalanceGain[1]));
      const b = Math.min(255, Math.round(rawB * whiteBalanceGain[2]));
      const reading = identifyColor(
        r,
        g,
        b,
        lastReadingRef.current,
        enableHysteresis,
        dictionaryId
      );
      lastReadingRef.current = reading;
      onReadingRef.current(reading);
      if (commitToHistory) {
        onCommitReadingRef.current?.(reading);
      }
    },
    [gridSize, whiteBalanceGain, dictionaryId, mode, ledMode]
  );

  const sampleFromCanvasRef = useRef(sampleFromCanvas);
  sampleFromCanvasRef.current = sampleFromCanvas;

  const startCamera = useCallback(async (overrideFacing?: 'environment' | 'user') => {
    stopCamera();
    setErrorMessage('');
    onModeChange('loading');
    setPin({ xRatio: 0.5, yRatio: 0.5 });
    const targetFacing = overrideFacing ?? facingMode;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage(
        'Camera access is unavailable in this browser or requires an HTTPS connection.'
      );
      onModeChange('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
        setTorchSupported(Boolean(caps.torch));
      }
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }
      onModeChange('live');
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. You can still inspect colors by uploading a photo.'
          : 'Could not start the rear camera. You can upload a photo instead.';
      setErrorMessage(message);
      onModeChange('error');
    }
  }, [onModeChange, stopCamera]);

  // Capture current video frame onto the display canvas when transitioning to frozen
  useEffect(() => {
    if (mode !== 'frozen') return;
    const video = videoRef.current;
    const displayCanvas = displayCanvasRef.current;
    if (!video || !displayCanvas || video.videoWidth === 0) return;

    displayCanvas.width = video.videoWidth;
    displayCanvas.height = video.videoHeight;
    const ctx = displayCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, displayCanvas.width, displayCanvas.height);
    originalImageDataRef.current = ctx.getImageData(0, 0, displayCanvas.width, displayCanvas.height);
    setHighlightOn(false);
    const centerPin = { xRatio: 0.5, yRatio: 0.5 };
    imagePinRef.current = centerPin;
    setPin(centerPin);
    sampleFromCanvasRef.current(displayCanvas, centerPin, false, true);
  }, [mode]);

  // Draw uploaded photo onto the display canvas
  useEffect(() => {
    if (mode !== 'photo' || !uploadedImageUrl) return;
    stopCamera();

    const img = new Image();
    img.onload = () => {
      const displayCanvas = displayCanvasRef.current;
      if (!displayCanvas) return;
      displayCanvas.width = img.naturalWidth || 800;
      displayCanvas.height = img.naturalHeight || 600;
      const ctx = displayCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, displayCanvas.width, displayCanvas.height);
      originalImageDataRef.current = ctx.getImageData(0, 0, displayCanvas.width, displayCanvas.height);
      setHighlightOn(false);
      const centerPin = { xRatio: 0.5, yRatio: 0.5 };
      imagePinRef.current = centerPin;
      setPin(centerPin);
      sampleFromCanvasRef.current(displayCanvas, centerPin, false, false);
    };
    img.onerror = () => {
      setErrorMessage('The selected image could not be loaded. Try another file.');
      onModeChange('error');
    };
    img.src = uploadedImageUrl;
  }, [mode, uploadedImageUrl, onModeChange, stopCamera]);

  // Re-sample the exact current pin when gridSize changes in frozen/photo mode without resetting pin position
  useEffect(() => {
    if (mode !== 'frozen' && mode !== 'photo') return;
    const canvas = displayCanvasRef.current;
    if (!canvas || !originalImageDataRef.current) return;
    sampleFromCanvasRef.current(canvas, imagePinRef.current, false, false);
  }, [gridSize, mode]);

  // Live 30+ fps sampling loop throttled to ~100ms for readable text updates
  useEffect(() => {
    if (mode !== 'live') return;
    let rafId = 0;

    const tick = (timestamp: number) => {
      const video = videoRef.current;
      const sampleCanvas = sampleCanvasRef.current;

      if (
        video &&
        sampleCanvas &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        timestamp - lastUiUpdateRef.current >= 100
      ) {
        lastUiUpdateRef.current = timestamp;
        const targetW = 320;
        const targetH = Math.max(
          180,
          Math.round((video.videoHeight / video.videoWidth) * targetW)
        );
        if (sampleCanvas.width !== targetW || sampleCanvas.height !== targetH) {
          sampleCanvas.width = targetW;
          sampleCanvas.height = targetH;
        }
        const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, targetW, targetH);
          sampleFromCanvas(sampleCanvas, { xRatio: 0.5, yRatio: 0.5 }, true);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, sampleFromCanvas]);

  useEffect(() => {
    if (cameraTrigger > 0) {
      startCamera();
    }
  }, [cameraTrigger, startCamera]);

  useEffect(() => {
    if (mode === 'search') {
      stopCamera();
    }
  }, [mode, stopCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const handleCanvasPointerDown = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (mode !== 'frozen' && mode !== 'photo') return;
    const canvas = displayCanvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Account for object-contain letterboxing so the tap maps to the exact image pixel
    const canvasAspect = canvas.width / canvas.height;
    const rectAspect = rect.width / rect.height;
    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasAspect > rectAspect) {
      drawH = rect.width / canvasAspect;
      offsetY = (rect.height - drawH) / 2;
    } else {
      drawW = rect.height * canvasAspect;
      offsetX = (rect.width - drawW) / 2;
    }

    const relX = (event.clientX - rect.left - offsetX) / drawW;
    const relY = (event.clientY - rect.top - offsetY) / drawH;
    const xRatio = Math.max(0, Math.min(1, relX));
    const yRatio = Math.max(0, Math.min(1, relY));

    const nextPin = {
      xRatio: (offsetX + xRatio * drawW) / rect.width,
      yRatio: (offsetY + yRatio * drawH) / rect.height,
    };
    imagePinRef.current = { xRatio, yRatio };
    setPin(nextPin);
    sampleFromCanvas(canvas, { xRatio, yRatio }, false, true);
  };

  // Apply or clear Spotlight Highlight on frozen/photo canvas
  useEffect(() => {
    if (mode !== 'frozen' && mode !== 'photo') return;
    const canvas = displayCanvasRef.current;
    const orig = originalImageDataRef.current;
    if (!canvas || !orig) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (!highlightOn || !lastReadingRef.current) {
      ctx.putImageData(orig, 0, 0);
      return;
    }

    const [tr, tg, tb] = lastReadingRef.current.rgb;
    const out = new ImageData(new Uint8ClampedArray(orig.data), orig.width, orig.height);
    const d = out.data;
    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - tr;
      const dg = d[i + 1] - tg;
      const db = d[i + 2] - tb;
      // Weighted perceptual RGB distance threshold
      const dist = Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db);
      if (dist > 95) {
        const gray = Math.round((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) * 0.45);
        d[i] = gray;
        d[i + 1] = gray;
        d[i + 2] = gray;
      }
    }
    ctx.putImageData(out, 0, 0);
  }, [highlightOn, mode, pin]);

  const toggleTorch = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  }, [torchOn]);

  const handleFlipCamera = useCallback(() => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  }, [facingMode, startCamera]);

  const activePin = mode === 'live' ? { xRatio: 0.5, yRatio: 0.5 } : pin;
  const showReticle = mode === 'live' || mode === 'frozen' || mode === 'photo';
  const t = UI_COPY[lang];

  return (
    <section
      aria-label={t.viewportAria}
      className="relative w-full aspect-[4/3] lg:aspect-[16/11] bg-[var(--bg-subtle)] border-2 border-[var(--border-control)] overflow-hidden select-none"
    >
      {/* Optical corner metering brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[var(--ink-primary)] z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[var(--ink-primary)] z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[var(--ink-primary)] z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[var(--ink-primary)] z-20"
      />

      {/* Live camera video */}
      <video
        ref={videoRef}
        playsInline
        muted
        width={1280}
        height={720}
        className={`w-full h-full object-cover ${mode === 'live' ? 'block' : 'hidden'}`}
      />

      {/* Frozen frame or uploaded photo canvas */}
      <canvas
        ref={displayCanvasRef}
        onPointerDown={handleCanvasPointerDown}
        aria-label={
          mode === 'frozen' || mode === 'photo'
            ? t.canvasTapAria
            : undefined
        }
        className={`w-full h-full object-contain bg-[#0E0E11] ${
          mode === 'frozen' || mode === 'photo' ? 'block cursor-crosshair' : 'hidden'
        }`}
      />

      {/* Hidden sampling canvas for live video */}
      <canvas ref={sampleCanvasRef} className="hidden" aria-hidden="true" />

      {/* Dual-contrast sampling reticle */}
      {showReticle && (
        <div
          aria-hidden="true"
          style={{
            left: `${activePin.xRatio * 100}%`,
            top: `${activePin.yRatio * 100}%`,
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10"
        >
          <div className="w-10 h-10 rounded-full border-2 border-white shadow-[0_0_0_2px_#111113] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white border border-[#111113]" />
          </div>
        </div>
      )}

      {/* Status bar inside viewport */}
      {showReticle && (
        <div className="absolute top-3 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none z-20">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold tracking-wide uppercase bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-control)] max-w-[240px]">
            <CrosshairIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {mode === 'live'
                ? t.liveLabel
                : mode === 'frozen'
                ? t.frozenLabel
                : `${t.photoLabel}${uploadedFileName ? `: ${uploadedFileName}` : ''}`}
            </span>
          </span>

          {mode === 'live' && (
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {torchSupported && (
                <button
                  type="button"
                  aria-pressed={torchOn}
                  onClick={toggleTorch}
                  className={`min-h-[36px] px-3 py-1 text-xs font-bold border-2 ${
                    torchOn
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]'
                  }`}
                >
                  {torchOn ? t.flashOn : t.flashOff}
                </button>
              )}
              <button
                type="button"
                aria-pressed={ledMode}
                onClick={() => setLedMode((prev) => !prev)}
                className={`min-h-[36px] px-3 py-1 text-xs font-bold border-2 ${
                  ledMode
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]'
                }`}
              >
                {ledMode ? t.ledModeOn : t.ledMode}
              </button>
              <button
                type="button"
                onClick={handleFlipCamera}
                className="min-h-[36px] px-3 py-1 text-xs font-bold border-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]"
              >
                {t.flipCamera}
              </button>
            </div>
          )}

          {(mode === 'frozen' || mode === 'photo') && (
            <button
              type="button"
              aria-pressed={highlightOn}
              onClick={() => setHighlightOn((prev) => !prev)}
              className={`pointer-events-auto min-h-[36px] px-3 py-1 text-xs font-bold border-2 ${
                highlightOn
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-control)]'
              }`}
            >
              {highlightOn ? t.highlightOn : t.highlight}
            </button>
          )}
        </div>
      )}

      {/* Initial / Camera Prompt state */}
      {mode === 'initial' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-surface)] z-10">
          <CameraIcon className="w-10 h-10 mb-3 text-[var(--ink-primary)]" />
          <h2 className="text-xl font-bold text-[var(--ink-primary)] mb-2">
            {t.viewportInitialTitle}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] max-w-sm">
            {t.viewportInitialBody}
          </p>
        </div>
      )}

      {/* Loading / Initializing Stream state */}
      {mode === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-surface)] z-10"
        >
          <p className="text-base font-bold text-[var(--ink-primary)] mb-1">
            {t.viewportLoadingTitle}
          </p>
          <p className="text-sm text-[var(--ink-secondary)]">
            {t.viewportLoadingBody}
          </p>
        </div>
      )}

      {/* Permission Denied / Error state */}
      {mode === 'error' && (
        <div
          role="alert"
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-surface)] z-10"
        >
          <h2 className="text-lg font-bold text-[var(--ink-primary)] mb-2">
            {t.viewportErrorTitle}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] max-w-sm mb-5">
            {errorMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startCamera()}
              className="min-h-[44px] px-4 py-2.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] border-2 border-[var(--border-control)] font-bold text-sm hover:bg-[var(--bg-subtle)]"
            >
              {t.retryCamera}
            </button>
            <button
              type="button"
              onClick={onRequestUpload}
              className="min-h-[44px] px-5 py-2.5 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm inline-flex items-center gap-2 hover:opacity-90"
            >
              <UploadImageIcon className="w-4 h-4" />
              {t.uploadInstead}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
