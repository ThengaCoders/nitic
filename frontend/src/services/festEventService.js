import { apiClient } from './apiClient';

export const festEventService = {
  listFestEvents: (festId) => apiClient.get(`/organizer/fests/${festId}/events`),
  createFestEvent: (festId, payload) =>
    apiClient.post(`/organizer/fests/${festId}/events`, payload),
  getFestEvent: (festId, eventId) =>
    apiClient.get(`/organizer/fests/${festId}/events/${eventId}`),
  updateFestEvent: (festId, eventId, payload) =>
    apiClient.patch(`/organizer/fests/${festId}/events/${eventId}`, payload),
  deleteFestEvent: (festId, eventId) =>
    apiClient.delete(`/organizer/fests/${festId}/events/${eventId}`),
  getFestEventOrders: (festId, eventId) =>
    apiClient.get(`/organizer/fests/${festId}/events/${eventId}/orders`),
  getFestEventAttendees: (festId, eventId) =>
    apiClient.get(`/organizer/fests/${festId}/events/${eventId}/attendees`)
};
