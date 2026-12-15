import { apiClient } from './apiClient';

export const standaloneEventService = {
  listStandaloneEvents: () => apiClient.get('/organizer/standalone-events'),
  createStandaloneEvent: (payload) =>
    apiClient.post('/organizer/standalone-events', payload),
  getStandaloneEvent: (eventId) =>
    apiClient.get(`/organizer/standalone-events/${eventId}`),
  updateStandaloneEvent: (eventId, payload) =>
    apiClient.patch(`/organizer/standalone-events/${eventId}`, payload),
  deleteStandaloneEvent: (eventId) =>
    apiClient.delete(`/organizer/standalone-events/${eventId}`),
  getStandaloneEventOrders: (eventId) =>
    apiClient.get(`/organizer/standalone-events/${eventId}/orders`),
  getStandaloneEventAttendees: (eventId) =>
    apiClient.get(`/organizer/standalone-events/${eventId}/attendees`)
};
