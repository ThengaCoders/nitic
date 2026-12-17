import QrScanner from 'qr-scanner';

/**
 * Camera + QR decoding for the gate scanner, tuned the way payment apps do it:
 * an HD stream with continuous autofocus, zoom and torch when the phone offers them,
 * and each frame decoded at a different scale so a ticket reads both up close
 * (soft, moiré-heavy image) and from arm's length (small code).
 *
 * Decoding uses qr-scanner's engine: the phone's native BarcodeDetector where the
 * browser has one (Android Chrome), otherwise its own decoder in a web worker.
 */

const SCANS_PER_SECOND = 12;

// Each entry is a centred square: `fraction` of the frame's short side, shrunk to at
// most `maxPixels`. Frames cycle through them, so every scale is tried several times
// a second.
const SCAN_REGIONS = [
  { fraction: 1, maxPixels: 640 }, // whole view: most tickets at normal distance
  { fraction: 0.8, maxPixels: 360 }, // close up: shrinking smooths blur and screen moiré
  { fraction: 0.45, maxPixels: 720 } // far away: centre at full detail for small codes
];

const MAX_ZOOM = 4;

function regionFor(video, { fraction, maxPixels }) {
  const short = Math.min(video.videoWidth, video.videoHeight);
  const size = Math.round(short * fraction);
  const scaled = Math.min(size, maxPixels);
  return {
    x: Math.round((video.videoWidth - size) / 2),
    y: Math.round((video.videoHeight - size) / 2),
    width: size,
    height: size,
    downScaledWidth: scaled,
    downScaledHeight: scaled
  };
}

/** Plain-language reason a camera could not start. */
export function describeCameraError(err) {
  const name = err?.name || '';
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    return 'The camera needs a secure (https) page. Open the scanner link from the organizers, or enter ticket codes manually.';
  }
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Camera access was blocked. Allow camera access for this site in your browser settings, or enter ticket codes manually.';
  }
  if (name === 'NotReadableError' || name === 'AbortError') {
    return 'The camera is being used by another app. Close it and reload this page, or enter ticket codes manually.';
  }
  return 'No camera available. You can still enter ticket codes manually.';
}

async function openStream() {
  const ideal = { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } };
  try {
    return await navigator.mediaDevices.getUserMedia({ video: ideal, audio: false });
  } catch (err) {
    if (err?.name !== 'OverconstrainedError') throw err;
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  }
}

/**
 * Starts the camera into `video` and decodes QR codes from it until stopped.
 *
 * Pass an AbortSignal and abort it on unmount: a start that is cancelled while it waits
 * for the camera releases its own stream and leaves the video alone, so a quick
 * unmount/remount (React StrictMode in development) can't blank the newer feed.
 *
 * @param {HTMLVideoElement} video
 * @param {{ onCode: (text: string) => void, isPaused?: () => boolean, signal?: AbortSignal }} options
 * @returns {Promise<null | {
 *   stop: () => void,
 *   zoom: { min: number, max: number, step: number, value: number } | null,
 *   setZoom: (value: number) => Promise<void>,
 *   hasTorch: boolean,
 *   setTorch: (on: boolean) => Promise<void>
 * }>}
 */
export async function startQrCamera(video, { onCode, isPaused = () => false, signal }) {
  if (!navigator.mediaDevices?.getUserMedia) {
    const err = new Error('Camera API unavailable');
    err.name = 'NotSupportedError';
    throw err;
  }

  const stream = await openStream();
  const [track] = stream.getVideoTracks();
  const cancelled = () => Boolean(signal?.aborted);
  let stopped = false;
  let timer = null;
  let engine = null;

  const stop = () => {
    stopped = true;
    clearTimeout(timer);
    stream.getTracks().forEach((t) => t.stop());
    if (engine && typeof engine.terminate === 'function') engine.terminate();
    if (video.srcObject === stream) video.srcObject = null;
  };
  signal?.addEventListener('abort', stop, { once: true });
  if (cancelled()) {
    stop();
    return null;
  }

  try {
    const caps = typeof track.getCapabilities === 'function' ? track.getCapabilities() : {};
    if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
      await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }

    if (cancelled()) return null; // already stopped by the abort listener
    video.srcObject = stream;
    video.setAttribute('playsinline', '');
    video.muted = true;
    await video.play();

    engine = await QrScanner.createQrEngine();
    if (stopped || cancelled()) {
      stop();
      return null;
    }

    const canvas = document.createElement('canvas');
    let regionIndex = 0;

    const tick = async () => {
      if (stopped) return;
      const startedAt = performance.now();
      if (!isPaused() && video.readyState >= 2 && video.videoWidth > 0) {
        const region = SCAN_REGIONS[regionIndex];
        regionIndex = (regionIndex + 1) % SCAN_REGIONS.length;
        try {
          const result = await QrScanner.scanImage(video, {
            scanRegion: regionFor(video, region),
            qrEngine: engine,
            canvas,
            alsoTryWithoutScanRegion: false
          });
          const text = typeof result === 'string' ? result : result?.data;
          if (!stopped && text) onCode(text);
        } catch {
          // No QR in this frame: the normal case between tickets.
        }
      }
      const wait = Math.max(0, 1000 / SCANS_PER_SECOND - (performance.now() - startedAt));
      if (!stopped) timer = setTimeout(tick, wait);
    };
    tick();

    const zoomCaps = caps.zoom && caps.zoom.max > caps.zoom.min ? caps.zoom : null;
    const zoom = zoomCaps
      ? {
          min: zoomCaps.min,
          max: Math.min(zoomCaps.max, MAX_ZOOM),
          step: zoomCaps.step || 0.1,
          value: track.getSettings?.().zoom ?? zoomCaps.min
        }
      : null;

    return {
      stop,
      zoom,
      setZoom: (value) => track.applyConstraints({ advanced: [{ zoom: value }] }).catch(() => {}),
      hasTorch: Boolean(caps.torch),
      setTorch: (on) => track.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {})
    };
  } catch (err) {
    stop();
    if (cancelled()) return null;
    throw err;
  }
}
