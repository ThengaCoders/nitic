import { apiClient } from './apiClient';

export const festService = {
  listFests: () => apiClient.get('/organizer/fests'),
  createFest: (payload) => apiClient.post('/organizer/fests', payload),
  getFest: (festId) => apiClient.get(`/organizer/fests/${festId}`),
  updateFest: (festId, payload) => apiClient.patch(`/organizer/fests/${festId}`, payload),
  deleteFest: (festId) => apiClient.delete(`/organizer/fests/${festId}`),
  getFestOrders: (festId) => apiClient.get(`/organizer/fests/${festId}/orders`),
  getFestAttendees: (festId) => apiClient.get(`/organizer/fests/${festId}/attendees`),
  listMembers: (festId) => apiClient.get(`/organizer/fests/${festId}/members`),
  inviteMember: (festId, payload) => apiClient.post(`/organizer/fests/${festId}/members`, payload),
  removeMember: (festId, memberId) =>
    apiClient.delete(`/organizer/fests/${festId}/members/${memberId}`)
};
