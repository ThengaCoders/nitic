export const USER_ROLES = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR'
};

export const WORKSPACE_TYPES = {
  ACCOUNT: 'ACCOUNT',
  FEST: 'FEST',
  CHILD_EVENT: 'CHILD_EVENT',
  STANDALONE_EVENT: 'STANDALONE_EVENT',
  EDITOR_FEST: 'EDITOR_FEST'
};

export const FEST_STATUS = {
  ONGOING: 'Ongoing',
  UPCOMING: 'Upcoming',
  EXPIRED: 'Expired'
};

export const EVENT_STATUS = {
  DRAFT: 'DRAFT',
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
  COMPLETED: 'COMPLETED'
};

export const EVENT_CATEGORY = {
  WORKSHOPS: 'WORKSHOPS',
  HACKATHONS: 'HACKATHONS',
  OTHERS: 'OTHERS'
};

export const EVENT_CATEGORY_OPTIONS = [
  { value: EVENT_CATEGORY.WORKSHOPS, label: 'Workshops' },
  { value: EVENT_CATEGORY.HACKATHONS, label: 'Hackathons' },
  { value: EVENT_CATEGORY.OTHERS, label: 'Others' }
];

export const STATUS_TYPES = {
  PUBLISHED: 'Published',
  DRAFT: 'Draft',
  ONGOING: 'Ongoing',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

export const PAYMENT_STATUS = {
  PAID: 'Paid',
  PENDING: 'Pending',
  FAILED: 'Failed',
  REFUNDED: 'Refunded'
};
