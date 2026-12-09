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

export const REGISTRATION_FIELD_TYPE = {
  TEXT: 'TEXT',
  NUMBER: 'NUMBER',
  EMAIL: 'EMAIL',
  PHONE: 'PHONE',
  URL: 'URL',
  DATE: 'DATE',
  BOOLEAN: 'BOOLEAN',
  SELECT: 'SELECT',
  MULTI_SELECT: 'MULTI_SELECT'
};

export const REGISTRATION_FIELD_TYPE_OPTIONS = [
  { value: REGISTRATION_FIELD_TYPE.TEXT, label: 'Text', hint: 'Single-line text input' },
  { value: REGISTRATION_FIELD_TYPE.NUMBER, label: 'Number', hint: 'Numeric value' },
  { value: REGISTRATION_FIELD_TYPE.EMAIL, label: 'Email', hint: 'Email address' },
  { value: REGISTRATION_FIELD_TYPE.PHONE, label: 'Phone', hint: 'Phone number (e.g. +91...)' },
  { value: REGISTRATION_FIELD_TYPE.URL, label: 'URL', hint: 'Web link (http:// or https://)' },
  { value: REGISTRATION_FIELD_TYPE.DATE, label: 'Date', hint: 'Calendar date picker' },
  { value: REGISTRATION_FIELD_TYPE.BOOLEAN, label: 'Yes / No Checkbox', hint: 'Boolean toggle or agreement' },
  { value: REGISTRATION_FIELD_TYPE.SELECT, label: 'Dropdown (Select)', hint: 'Pick one from configured options' },
  { value: REGISTRATION_FIELD_TYPE.MULTI_SELECT, label: 'Multi-Select', hint: 'Pick multiple from configured options' }
];

export const DEFAULT_PARTICIPANT_FIELDS = [
  {
    id: 'default-name',
    name: 'Full Name',
    key: 'name',
    type: REGISTRATION_FIELD_TYPE.TEXT,
    isRequired: true,
    options: null,
    displayOrder: 0,
    isDefault: true
  },
  {
    id: 'default-email',
    name: 'Email Address',
    key: 'email',
    type: REGISTRATION_FIELD_TYPE.EMAIL,
    isRequired: true,
    options: null,
    displayOrder: 0,
    isDefault: true
  }
];
