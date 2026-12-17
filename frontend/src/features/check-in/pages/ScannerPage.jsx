import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flashlight, FlashlightOff, Keyboard, LogOut, ScanLine, ShieldAlert, XCircle } from 'lucide-react';
import { describeCameraError, startQrCamera } from '../qrCamera';
import { verifierApi, verifierSession } from '../../../services/verifierClient';

const SUCCESS_AUTO_DISMISS_MS = 2500;
// After a result, the same QR is ignored for this long, so an attendee still holding up
// their phone doesn't flip a green Admit into a red "Already used". Ignoring never
// admits anyone: entry always needs a fresh green screen.
const SAME_CODE_COOLDOWN_MS = 15000;

function readCodeFromHash() {
  const match = window.location.hash.match(/code=([^&]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

function formatTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(new Date(value));
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

/** Turns a check-in API result or error into what the volunteer sees. */
function toScanResult(data, error) {
  if (data) {
    return { tone: 'success', title: 'Admit', name: data.attendee?.name, detail: data.event?.name };
  }
  const d = error?.details || {};
  switch (error?.code) {
    case 'ALREADY_CHECKED_IN':
      return {
        tone: 'error',
        title: 'Already used',
        name: d.attendee?.name,
        detail: `Checked in ${formatTime(d.checkedInAt)}${d.checkedInBy ? ` at ${d.checkedInBy}` : ''}`
      };
    case 'TICKET_NOT_CONFIRMED':
      return { tone: 'error', title: 'Not confirmed', name: d.attendee?.name, detail: 'Registration is not confirmed (unpaid or cancelled).' };
    case 'TICKET_WRONG_EVENT':
      return { tone: 'error', title: 'Wrong event', detail: 'This ticket is for a different fest or event.' };
    case 'TICKET_NOT_FOUND':
      return { tone: 'error', title: 'Invalid ticket', detail: 'This QR code is not a NITIC ticket.' };
    case 'NETWORK_ERROR':
      return { tone: 'warning', title: 'No connection', detail: error.message };
    default:
      return { tone: 'warning', title: 'Try again', detail: error?.message || 'Something went wrong.' };
  }
}

const TONE_STYLES = {
  success: { bg: 'bg-emerald-600', Icon: CheckCircle2 },
  error: { bg: 'bg-rose-600', Icon: XCircle },
  warning: { bg: 'bg-amber-500', Icon: ShieldAlert }
};

function SignInView({ initialCode, message, onSignedIn }) {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState(message || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const session = await verifierApi.startSession(code.trim());
      verifierSession.save(session);
      onSignedIn(session);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4">
            <ScanLine className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold">NITIC Gate Scanner</h1>
          <p className="text-sm text-slate-400 mt-1">Enter the verifier code the organizers gave you.</p>
        </div>
        <input
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX-XXXX"
          className="w-full px-4 py-4 rounded-xl bg-slate-900 border border-slate-700 text-center font-mono text-xl tracking-widest placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Verifier code"
        />
        {error && <div className="p-3 rounded-xl bg-rose-950 border border-rose-800 text-sm text-rose-200">{error}</div>}
        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-semibold text-lg"
        >
          {loading ? 'Checking…' : 'Start scanning'}
        </button>
      </form>
    </div>
  );
}

function ScanView({ session, onSessionEnded }) {
  const videoRef = useRef(null);
  const busyRef = useRef(false);
  const lastScanRef = useRef({ value: '', at: 0 });
  const dismissTimerRef = useRef(null);

  const [result, setResult] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [admittedCount, setAdmittedCount] = useState(0);
  const [controls, setControls] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [torchOn, setTorchOn] = useState(false);

  const dismissResult = useCallback(() => {
    clearTimeout(dismissTimerRef.current);
    setResult(null);
    busyRef.current = false;
    lastScanRef.current.at = Date.now();
  }, []);

  const submitToken = useCallback(
    async (rawValue) => {
      const qrToken = String(rawValue || '').trim();
      if (!qrToken || busyRef.current) return;

      const last = lastScanRef.current;
      if (qrToken === last.value && Date.now() - last.at < SAME_CODE_COOLDOWN_MS) return;
      lastScanRef.current = { value: qrToken, at: Date.now() };
      busyRef.current = true;

      let next;
      try {
        const data = await verifierApi.checkIn(session.token, qrToken);
        next = toScanResult(data, null);
        setAdmittedCount((n) => n + 1);
        vibrate(120);
      } catch (err) {
        if (err.status === 401) {
          verifierSession.clear();
          onSessionEnded(err.message);
          return;
        }
        next = toScanResult(null, err);
        vibrate([80, 60, 80, 60, 200]);
      }

      setResult(next);
      if (next.tone === 'success') {
        dismissTimerRef.current = setTimeout(dismissResult, SUCCESS_AUTO_DISMISS_MS);
      }
    },
    [session.token, onSessionEnded, dismissResult]
  );

  // Read through a ref so the camera keeps running when submitToken changes.
  const submitRef = useRef(submitToken);
  useEffect(() => {
    submitRef.current = submitToken;
  }, [submitToken]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const abort = new AbortController();
    startQrCamera(video, {
      onCode: (text) => submitRef.current(text),
      isPaused: () => busyRef.current,
      signal: abort.signal
    })
      .then((started) => {
        if (!started || abort.signal.aborted) return;
        setControls({ zoom: started.zoom, hasTorch: started.hasTorch, setZoom: started.setZoom, setTorch: started.setTorch });
        if (started.zoom) setZoomLevel(started.zoom.value);
      })
      .catch((err) => {
        if (abort.signal.aborted) return;
        setCameraError(describeCameraError(err));
        setManualOpen(true);
      });

    // Aborting stops the camera, whether it has started yet or not.
    return () => abort.abort();
  }, []);

  const changeZoom = (value) => {
    setZoomLevel(value);
    controls?.setZoom(value);
  };

  const toggleTorch = () => {
    const next = !torchOn;
    setTorchOn(next);
    controls?.setTorch(next);
  };

  useEffect(() => () => clearTimeout(dismissTimerRef.current), []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualToken.trim()) return;
    lastScanRef.current = { value: '', at: 0 };
    submitToken(manualToken);
    setManualToken('');
  };

  const endSession = () => {
    verifierSession.clear();
    onSessionEnded('');
  };

  const tone = result ? TONE_STYLES[result.tone] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800">
        <div className="min-w-0">
          <div className="text-sm font-bold truncate">{session.pass.scope.name}</div>
          <div className="text-xs text-slate-400 truncate">
            {session.pass.label} · {admittedCount} admitted on this phone
          </div>
        </div>
        <button
          type="button"
          onClick={endSession}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-xs font-medium"
        >
          <LogOut className="w-3.5 h-3.5" />
          End
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
        <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden bg-black">
          <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          {!cameraError && (
            <div className="pointer-events-none absolute inset-[12%]" aria-hidden="true">
              <span className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-amber-400 rounded-tl-xl" />
              <span className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-amber-400 rounded-tr-xl" />
              <span className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-amber-400 rounded-bl-xl" />
              <span className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-amber-400 rounded-br-xl" />
            </div>
          )}
          {controls?.hasTorch && (
            <button
              type="button"
              onClick={toggleTorch}
              className="absolute top-3 right-3 p-3 rounded-full bg-black/60 backdrop-blur"
              aria-label={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
              aria-pressed={torchOn}
            >
              {torchOn ? <FlashlightOff className="w-5 h-5" /> : <Flashlight className="w-5 h-5" />}
            </button>
          )}
          {cameraError && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-slate-300">
              {cameraError}
            </div>
          )}
        </div>

        {controls?.zoom && (
          <label className="w-full max-w-md flex items-center gap-3 text-xs text-slate-400">
            <span className="shrink-0">Zoom</span>
            <input
              type="range"
              min={controls.zoom.min}
              max={controls.zoom.max}
              step={controls.zoom.step}
              value={zoomLevel}
              onChange={(e) => changeZoom(Number(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="w-10 text-right font-mono text-slate-300">{zoomLevel.toFixed(1)}×</span>
          </label>
        )}

        {!cameraError && (
          <p className="text-sm text-slate-400 text-center">
            Point the camera at the ticket’s QR code. Far away? Zoom in instead of moving closer.
          </p>
        )}

        {manualOpen ? (
          <form onSubmit={handleManualSubmit} className="w-full max-w-md flex gap-2">
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Ticket code"
              autoComplete="off"
              spellCheck={false}
              className="flex-1 min-w-0 px-3 py-3 rounded-xl bg-slate-900 border border-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Ticket code"
            />
            <button type="submit" className="px-4 py-3 rounded-xl bg-blue-600 font-semibold text-sm">
              Check
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 underline underline-offset-4"
          >
            <Keyboard className="w-3.5 h-3.5" />
            Enter code manually
          </button>
        )}
      </main>

      {result && (
        <button
          type="button"
          onClick={dismissResult}
          className={`fixed inset-0 z-50 ${tone.bg} flex flex-col items-center justify-center p-8 text-center`}
          aria-live="assertive"
        >
          <tone.Icon className="w-24 h-24 mb-4" strokeWidth={2.5} />
          <div className="text-4xl font-extrabold tracking-tight">{result.title}</div>
          {result.name && <div className="text-2xl font-semibold mt-4">{result.name}</div>}
          {result.detail && <div className="text-base mt-2 opacity-90 max-w-xs">{result.detail}</div>}
          <div className="mt-10 text-sm font-medium opacity-80">
            {result.tone === 'success' ? 'Tap or wait to scan next' : 'Tap to scan next'}
          </div>
        </button>
      )}
    </div>
  );
}

/**
 * Volunteer gate scanner. Opened via /scan#code=XXXX-XXXX-XXXX (link from the
 * owner's Gate Check-in page) or by typing the code. No organizer login.
 */
export default function ScannerPage() {
  const [session, setSession] = useState(() => verifierSession.load());
  const [initialCode] = useState(readCodeFromHash);
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(() => Boolean(verifierSession.load()));

  useEffect(() => {
    // Don't leave the pass code sitting in the address bar or history.
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!checking || !session) return undefined;
    let cancelled = false;
    verifierApi
      .getSession(session.token)
      .then((data) => {
        if (cancelled) return;
        setSession((s) => ({ ...s, pass: data.pass }));
        setChecking(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          verifierSession.clear();
          setSession(null);
          setMessage(err.message);
        }
        // Offline at load: keep the stored session; scans will retry the network.
        setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [checking, session]);

  const handleSessionEnded = useCallback((reason) => {
    setSession(null);
    setMessage(reason || '');
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Checking verifier pass…
      </div>
    );
  }

  if (!session) {
    return (
      <SignInView
        initialCode={initialCode}
        message={message}
        onSignedIn={(s) => {
          setMessage('');
          setSession(s);
        }}
      />
    );
  }

  return <ScanView session={session} onSessionEnded={handleSessionEnded} />;
}
