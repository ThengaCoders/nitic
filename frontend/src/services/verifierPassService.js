import { apiClient } from './apiClient';

/**
 * Owner-side verifier pass management.
 * scope: { type: 'fest', id: festId } or { type: 'standalone', id: eventId }
 */
function basePath(scope) {
  return scope.type === 'fest'
    ? `/organizer/fests/${scope.id}/verifier-passes`
    : `/organizer/standalone-events/${scope.id}/verifier-passes`;
}

export const verifierPassService = {
  listPasses: (scope) => apiClient.get(basePath(scope)),
  createPass: (scope, payload) => apiClient.post(basePath(scope), payload),
  revokePass: (scope, passId) => apiClient.post(`${basePath(scope)}/${passId}/revoke`)
};

export function buildScannerLink(code) {
  return `${window.location.origin}/scan#code=${encodeURIComponent(code)}`;
}
