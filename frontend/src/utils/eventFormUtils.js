import { EVENT_CATEGORY, EVENT_STATUS } from './constants';

/**
 * Returns default state for event creation forms so standalone and fest forms stay aligned.
 */
export function createDefaultEventFormData(overrides = {}) {
  return {
    name: '',
    category: EVENT_CATEGORY.WORKSHOPS,
    date: '',
    time: '',
    venue: '',
    ticketPrice: 199,
    capacity: 200,
    registrationStartAt: '',
    registrationEndAt: '',
    status: EVENT_STATUS.DRAFT,
    description: '',
    ...overrides
  };
}

/**
 * Normalizes event form values before persisting to mockDb / API.
 */
export function prepareEventPayload(formData) {
  return {
    ...formData,
    registrationStartAt: formData.registrationStartAt
      ? new Date(formData.registrationStartAt).toISOString()
      : null,
    registrationEndAt: formData.registrationEndAt
      ? new Date(formData.registrationEndAt).toISOString()
      : null,
    ticketPrice: Number(formData.ticketPrice),
    capacity: Number(formData.capacity)
  };
}
