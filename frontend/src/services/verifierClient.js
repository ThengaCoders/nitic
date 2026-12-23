/**
 * API client for the volunteer scanner. Kept separate from apiClient so a
 * verifier session never touches (or gets mixed up with) an organizer login.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const SESSION_KEY = 'nitic_verifier_session';

export class VerifierApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'VerifierApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new VerifierApiError(0, 'NETWORK_ERROR', 'No connection to NITIC. Check the phone’s internet and try again.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new VerifierApiError(
      response.status,
      payload?.error?.code || 'REQUEST_FAILED',
      payload?.error?.message || payload?.message || `Request failed (HTTP ${response.status})`,
      payload?.error?.details || null
    );
  }
  return payload?.data;
}

export const verifierSession = {
  load() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session?.token || new Date(session.expiresAt) <= new Date()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },
  save(session) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Private mode etc.: the session still works until the page is closed.
    }
  },
  clear() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }
};

export const verifierApi = {
  startSession: (code) => request('/verifier/session', { method: 'POST', body: { code } }),
  getSession: (token) => request('/verifier/me', { token }),
  checkIn: (token, qrToken) => request('/verifier/check-in', { method: 'POST', body: { qrToken }, token })
};
