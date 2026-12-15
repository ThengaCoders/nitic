const TOKEN_STORAGE_KEY = 'nitic_auth_token';
const unauthorizedListeners = new Set();

function decodeBase64Url(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Centralized auth token handler for reading, persisting, validating,
 * and clearing the organizer JWT across the frontend.
 */
export const authToken = {
  getToken() {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  },

  setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (err) {
      console.error('Failed to persist auth token:', err);
    }
  },

  clearToken() {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch (err) {
      console.error('Failed to clear auth token:', err);
    }
  },

  decodePayload(token = authToken.getToken()) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      return JSON.parse(decodeBase64Url(parts[1]));
    } catch {
      return null;
    }
  },

  isExpired(token = authToken.getToken()) {
    const payload = authToken.decodePayload(token);
    if (!payload) return true;
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  },

  hasValidToken() {
    const token = authToken.getToken();
    if (!token) return false;
    if (authToken.isExpired(token)) {
      authToken.clearToken();
      return false;
    }
    return true;
  },

  subscribeUnauthorized(listener) {
    unauthorizedListeners.add(listener);
    return () => {
      unauthorizedListeners.delete(listener);
    };
  },

  notifyUnauthorized() {
    authToken.clearToken();
    unauthorizedListeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Unauthorized listener error:', err);
      }
    });
  }
};
