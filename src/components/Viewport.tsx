import { useCallback, useEffect, useRef, useState } from 'react';
import {
  identifyColor,
  sampleCanvasGrid,
  type ColorReading,
  type SampleGridSize,
} from '../lib/colorEngine';
import { CameraIcon, CrosshairIcon, UploadImageIcon } from './Icons';

export type ViewportMode =
  | 'initial'
  | 'loading'
  | 'live'
  | 'frozen'
  | 'photo'
  | 'error';

interface PinPoint {
  xRatio: number;
  yRatio: number;
}

interface ViewportProps {
  mode: ViewportMode;
  gridSize: SampleGridSize;
  whiteBalanceGain: [number, number, number];
  cameraTrigger: number;
  onModeChange: (mode: ViewportMode) => void;
  onReading: (reading: ColorReading) => void;
  onRequestUpload: () => void;
  uploadedImageUrl: string | null;
  uploadedFileName: string | null;
}

export function Viewport({
  mode,
  gridSize,
  whiteBalanceGain,
  cameraTrigger,
  onModeChange,
  onReading,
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

  const [pin, setPin] = useState<PinPoint>({ xRatio: 0.5, yRatio: 0.5 });
  const [errorMessage, setErrorMessage] = useState<string>('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const sampleFromCanvas = useCallback(
    (
      canvas: HTMLCanvasElement,
      targetPin: PinPoint,
      enableHysteresis: boolean
    ) => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx || canvas.width === 0 || canvas.height === 0) return;

      const x = targetPin.xRatio * canvas.width;
      const y = targetPin.yRatio * canvas.height;
      const [rawR, rawG, rawB] = sampleCanvasGrid(
        ctx,
        x,
        y,
        canvas.width,
        canvas.height,
        gridSize
      );
      const r = Math.min(255, Math.round(rawR * whiteBalanceGain[0]));
      const g = Math.min(255, Math.round(rawG * whiteBalanceGain[1]));
      const b = Math.min(255, Math.round(rawB * whiteBalanceGain[2]));
      const reading = identifyColor(
        r,
        g,
        b,
        lastReadingRef.current,
        enableHysteresis
      );
      lastReadingRef.current = reading;
      onReading(reading);
    },
    [gridSize, onReading, whiteBalanceGain]
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setErrorMessage('');
    onModeChange('loading');
    setPin({ xRatio: 0.5, yRatio: 0.5 });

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
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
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
    sampleFromCanvas(displayCanvas, pin, false);
  }, [mode, pin, sampleFromCanvas]);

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
      const centerPin = { xRatio: 0.5, yRatio: 0.5 };
      setPin(centerPin);
      sampleFromCanvas(displayCanvas, centerPin, false);
    };
    img.onerror = () => {
      setErrorMessage('The selected image could not be loaded. Try another file.');
      onModeChange('error');
    };
    img.src = uploadedImageUrl;
  }, [mode, uploadedImageUrl, onModeChange, sampleFromCanvas, stopCamera]);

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
    return () => stopCamera();
  }, [stopCamera]);

  const handleCanvasPointerDown = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (mode !== 'frozen' && mode !== 'photo') return;
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xRatio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const yRatio = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    const nextPin = { xRatio, yRatio };
    setPin(nextPin);
    sampleFromCanvas(canvas, nextPin, false);
  };

  const activePin = mode === 'live' ? { xRatio: 0.5, yRatio: 0.5 } : pin;
  const showReticle = mode === 'live' || mode === 'frozen' || mode === 'photo';

  return (
    <section
      aria-label="Color sampling viewport"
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
            ? 'Sampled image. Tap or click anywhere to move the inspection pin.'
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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold tracking-wide uppercase bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-control)]">
            <CrosshairIcon className="w-3.5 h-3.5" />
            {mode === 'live'
              ? `Live (${gridSize}x${gridSize})`
              : mode === 'frozen'
              ? `Frozen: Tap to sample (${gridSize}x${gridSize})`
              : `Photo${uploadedFileName ? `: ${uploadedFileName}` : ''}`}
          </span>
        </div>
      )}

      {/* Initial / Camera Prompt state */}
      {mode === 'initial' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-surface)] z-10">
          <CameraIcon className="w-10 h-10 mb-3 text-[var(--ink-primary)]" />
          <h2 className="text-xl font-bold text-[var(--ink-primary)] mb-2">
            Point camera or upload a photo
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] max-w-sm mb-5">
            All video frames and photos stay on your device. Nothing is uploaded to a server.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="min-h-[44px] px-5 py-2.5 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm inline-flex items-center gap-2 hover:opacity-90 active:opacity-80"
            >
              <CameraIcon className="w-4 h-4" />
              Start Camera
            </button>
            <button
              type="button"
              onClick={onRequestUpload}
              className="min-h-[44px] px-5 py-2.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] border-2 border-[var(--border-control)] font-bold text-sm inline-flex items-center gap-2 hover:bg-[var(--bg-subtle)]"
            >
              <UploadImageIcon className="w-4 h-4" />
              Upload Photo
            </button>
          </div>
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
            Starting rear camera...
          </p>
          <p className="text-sm text-[var(--ink-secondary)]">
            Approve camera access in your browser prompt if asked.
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
            Camera unavailable
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] max-w-sm mb-5">
            {errorMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="min-h-[44px] px-4 py-2.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] border-2 border-[var(--border-control)] font-bold text-sm hover:bg-[var(--bg-subtle)]"
            >
              Retry Camera
            </button>
            <button
              type="button"
              onClick={onRequestUpload}
              className="min-h-[44px] px-5 py-2.5 bg-[var(--ink-primary)] text-[var(--bg-surface)] font-bold text-sm inline-flex items-center gap-2 hover:opacity-90"
            >
              <UploadImageIcon className="w-4 h-4" />
              Upload Photo Instead
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
