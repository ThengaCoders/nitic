import { EVENT_CATEGORY, EVENT_STATUS, REGISTRATION_FIELD_TYPE } from './constants';

const RESERVED_FIELD_KEYS = new Set(['name', 'email']);
const FIELD_KEY_RE = /^[a-zA-Z][a-zA-Z0-9_]*$/;

export const CHOICE_FIELD_TYPES = new Set([
  REGISTRATION_FIELD_TYPE.SELECT,
  REGISTRATION_FIELD_TYPE.MULTI_SELECT
]);

/**
 * Generates a camelCase key from a field label (e.g. "T-Shirt Size" -> "tShirtSize").
 */
export function generateFieldKey(label) {
  const words = String(label || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s_]+/g, ' ')
    .split(/[\s_]+/)
    .filter(Boolean);

  if (words.length === 0) return '';

  const camel = words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index === 0) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');

  if (/^[0-9]/.test(camel)) {
    return `field_${camel}`;
  }
  return camel;
}

/**
 * Validates a custom registration field against backend rules before adding.
 */
export function validateCustomField(draftField, existingFields = []) {
  const name = String(draftField?.name || '').trim();
  const key = String(draftField?.key || '').trim();
  const type = draftField?.type;

  if (!name) {
    return 'Field label is required.';
  }
  if (name.length > 100) {
    return 'Field label must not exceed 100 characters.';
  }
  if (!key) {
    return 'Field key is required.';
  }
  if (!FIELD_KEY_RE.test(key)) {
    return 'Field key must start with a letter and contain only letters, numbers, or underscores.';
  }
  if (RESERVED_FIELD_KEYS.has(key.toLowerCase())) {
    return `The key "${key}" is reserved for the default participant fields (Name and Email).`;
  }
  if (existingFields.some((f) => String(f.key).toLowerCase() === key.toLowerCase())) {
    return `A field with key "${key}" already exists on this event.`;
  }
  if (!Object.values(REGISTRATION_FIELD_TYPE).includes(type)) {
    return 'Please select a valid field type.';
  }

  if (CHOICE_FIELD_TYPES.has(type)) {
    const cleanOptions = (draftField.options || [])
      .map((opt) => String(opt).trim())
      .filter(Boolean);
    if (cleanOptions.length === 0) {
      return 'Add at least one option for Select / Multi-Select fields.';
    }
  }

  return null;
}

/**
 * Normalizes custom registration fields so options and displayOrder match backend expectations.
 */
export function normalizeRegistrationFields(fields = []) {
  if (!Array.isArray(fields)) return [];
  return fields.map((field, index) => {
    const isChoice = CHOICE_FIELD_TYPES.has(field.type);
    const cleanOptions = isChoice
      ? (Array.isArray(field.options) ? field.options : [])
          .map((opt) => String(opt).trim())
          .filter(Boolean)
      : null;

    return {
      id: field.id || `fld-${Date.now()}-${index + 1}`,
      name: String(field.name || '').trim(),
      key: String(field.key || '').trim(),
      type: field.type,
      isRequired: Boolean(field.isRequired),
      options: cleanOptions && cleanOptions.length > 0 ? cleanOptions : null,
      displayOrder: index + 1
    };
  });
}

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
    registrationFields: [],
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
    capacity: Number(formData.capacity),
    registrationFields: normalizeRegistrationFields(formData.registrationFields)
  };
}
