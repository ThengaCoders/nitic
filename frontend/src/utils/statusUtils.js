import { EVENT_CATEGORY, EVENT_STATUS, FEST_STATUS } from './constants';

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

const FEST_STATUS_ORDER = {
  [FEST_STATUS.ONGOING]: 0,
  [FEST_STATUS.UPCOMING]: 1,
  [FEST_STATUS.EXPIRED]: 2
};

/**
 * Parses a date or YYYY-MM-DD string into a Date at the start or end of that day.
 */
function parseBoundaryDate(value, boundary = 'start') {
  if (!value) return null;
  if (typeof value === 'string' && DATE_ONLY_RE.test(value.trim())) {
    const [year, month, day] = value.trim().split('-').map(Number);
    return boundary === 'end'
      ? new Date(year, month - 1, day, 23, 59, 59, 999)
      : new Date(year, month - 1, day, 0, 0, 0, 0);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Computes a fest's display status ('Ongoing', 'Upcoming', or 'Expired') from startDate and endDate.
 */
export function getFestStatus(fest, now = new Date()) {
  const start = parseBoundaryDate(fest?.startDate, 'start');
  const end =
    parseBoundaryDate(fest?.endDate, 'end') ||
    (fest?.startDate ? parseBoundaryDate(fest.startDate, 'end') : null);

  if (start && now < start) {
    return FEST_STATUS.UPCOMING;
  }
  if (end && now > end) {
    return FEST_STATUS.EXPIRED;
  }
  if (start || end) {
    return FEST_STATUS.ONGOING;
  }
  return FEST_STATUS.UPCOMING;
}

/**
 * Sorts fests with Ongoing first, then Upcoming, then Expired, and by date within each status.
 */
export function sortFestsByStatusAndDate(fests, now = new Date()) {
  return [...fests].sort((a, b) => {
    const statusA = getFestStatus(a, now);
    const statusB = getFestStatus(b, now);
    const rankDiff = (FEST_STATUS_ORDER[statusA] ?? 99) - (FEST_STATUS_ORDER[statusB] ?? 99);
    if (rankDiff !== 0) return rankDiff;

    const startA = parseBoundaryDate(a?.startDate, 'start')?.getTime();
    const startB = parseBoundaryDate(b?.startDate, 'start')?.getTime();
    const endA = parseBoundaryDate(a?.endDate, 'end')?.getTime();
    const endB = parseBoundaryDate(b?.endDate, 'end')?.getTime();

    if (statusA === FEST_STATUS.EXPIRED) {
      const dateA = endA ?? startA ?? -Infinity;
      const dateB = endB ?? startB ?? -Infinity;
      if (dateA !== dateB) return dateB - dateA;
      return (startB ?? -Infinity) - (startA ?? -Infinity);
    }

    const dateA = startA ?? endA ?? Infinity;
    const dateB = startB ?? endB ?? Infinity;
    if (dateA !== dateB) return dateA - dateB;
    return (endA ?? Infinity) - (endB ?? Infinity);
  });
}

/**
 * Normalizes stored/legacy event status into a valid schema EventStatus enum value.
 */
export function normalizeEventStatus(status) {
  const upper = String(status || EVENT_STATUS.DRAFT).toUpperCase();
  if (upper === 'PUBLISHED') return EVENT_STATUS.OPEN;
  if (EVENT_STATUS[upper]) return EVENT_STATUS[upper];
  return EVENT_STATUS.DRAFT;
}

/**
 * Computes an event's display status:
 * - DRAFT -> 'Draft'
 * - OPEN -> 'Published' if registrationStartAt hasn't been reached yet, else 'OPEN'
 * - CLOSED -> 'Closed'
 * - COMPLETED -> 'Completed'
 */
export function getEventDisplayStatus(event, now = new Date()) {
  if (!event) return 'Draft';
  const status = normalizeEventStatus(event.status);

  if (status === EVENT_STATUS.DRAFT) {
    return 'Draft';
  }
  if (status === EVENT_STATUS.COMPLETED) {
    return 'Completed';
  }
  if (status === EVENT_STATUS.CLOSED) {
    return 'Closed';
  }
  if (status === EVENT_STATUS.OPEN) {
    const regStartRaw = event.registrationStartAt || event.registrationStartDateTime;
    if (regStartRaw) {
      const regStart = new Date(regStartRaw);
      if (!Number.isNaN(regStart.getTime()) && now < regStart) {
        return 'Published';
      }
    }
    return 'OPEN';
  }
  return event.status;
}

/**
 * Formats an ISO or date-like value for an HTML <input type="datetime-local">.
 */
export function toDateTimeLocalValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Normalizes stored/legacy event category strings into a schema EventCategory enum value.
 */
export function normalizeEventCategory(category) {
  const upper = String(category || '').trim().toUpperCase();
  if (upper === EVENT_CATEGORY.WORKSHOPS || upper === 'WORKSHOP') {
    return EVENT_CATEGORY.WORKSHOPS;
  }
  if (upper === EVENT_CATEGORY.HACKATHONS || upper === 'HACKATHON') {
    return EVENT_CATEGORY.HACKATHONS;
  }
  return EVENT_CATEGORY.OTHERS;
}

const EVENT_CATEGORY_LABELS = {
  [EVENT_CATEGORY.WORKSHOPS]: 'Workshops',
  [EVENT_CATEGORY.HACKATHONS]: 'Hackathons',
  [EVENT_CATEGORY.OTHERS]: 'Others'
};

/**
 * Returns the human-readable label for an event category.
 */
export function getEventCategoryLabel(category) {
  const normalized = normalizeEventCategory(category);
  return EVENT_CATEGORY_LABELS[normalized] || 'Others';
}
