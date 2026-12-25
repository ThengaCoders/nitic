const { countHeldSeats } = require('../eventRegistrationService');

const {
  EventCategory,
  EventStatus,
  PaymentStatus,
  RegistrationFieldType,
  RegistrationStatus
} = require('../../constants/enums');
const { AppError, formatDateOnly, parseOptionalDate } = require('../../utils/httpErrors');

const FIELD_KEY_RE = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const RESERVED_FIELD_KEYS = new Set(['name', 'email']);
const CHOICE_FIELD_TYPES = new Set([
  RegistrationFieldType.SELECT,
  RegistrationFieldType.MULTI_SELECT
]);

function formatBankDetails(bank) {
  if (!bank) return null;
  return {
    id: bank.id,
    accountHolder: bank.accountHolder,
    bankName: bank.bankName,
    accountNumber: bank.accountNumber,
    ifsc: bank.ifsc,
    upiId: bank.upiId || ''
  };
}

function validateBankDetailsInput(bankDetails) {
  if (!bankDetails || typeof bankDetails !== 'object') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Bank details payload must be an object.');
  }

  const accountHolder = String(bankDetails.accountHolder || '').trim();
  const bankName = String(bankDetails.bankName || '').trim();
  const accountNumber = String(bankDetails.accountNumber || '').trim();
  const ifsc = String(bankDetails.ifsc || '').trim().toUpperCase();
  const upiId = bankDetails.upiId ? String(bankDetails.upiId).trim() : null;

  if (!accountHolder || !bankName || !accountNumber || !ifsc) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Account holder, bank name, account number, and IFSC code are required.'
    );
  }

  return {
    accountHolder,
    bankName,
    accountNumber,
    ifsc,
    upiId
  };
}

function validateAndNormalizeRegistrationFields(fields) {
  if (fields === undefined || fields === null) return [];
  if (!Array.isArray(fields)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'registrationFields must be an array.');
  }

  const seenKeys = new Set();
  return fields.map((field, idx) => {
    const name = String(field?.name || '').trim();
    const key = String(field?.key || '').trim();
    const type = String(field?.type || '').trim().toUpperCase();

    if (!name || name.length > 100) {
      throw new AppError(400, 'VALIDATION_ERROR', `Field #${idx + 1} label must be 1–100 characters.`);
    }
    if (!FIELD_KEY_RE.test(key) || RESERVED_FIELD_KEYS.has(key.toLowerCase())) {
      throw new AppError(400, 'VALIDATION_ERROR', `Invalid or reserved field key "${key}".`);
    }
    const lowerKey = key.toLowerCase();
    if (seenKeys.has(lowerKey)) {
      throw new AppError(400, 'VALIDATION_ERROR', `Duplicate registration field key "${key}".`);
    }
    seenKeys.add(lowerKey);

    if (!Object.values(RegistrationFieldType).includes(type)) {
      throw new AppError(400, 'VALIDATION_ERROR', `Unsupported field type "${type}".`);
    }

    let options = null;
    if (CHOICE_FIELD_TYPES.has(type)) {
      const cleaned = (Array.isArray(field.options) ? field.options : [])
        .map((opt) => String(opt).trim())
        .filter(Boolean);
      if (cleaned.length === 0) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          `Field "${name}" requires at least one selectable option.`
        );
      }
      options = cleaned;
    }

    return {
      name,
      key,
      type,
      isRequired: Boolean(field.isRequired),
      options,
      displayOrder: idx + 1
    };
  });
}

function parseEventPayload(body, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || body.name !== undefined) {
    const name = String(body.name || '').trim();
    if (!name) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Event name is required.');
    }
    data.name = name;
  }

  if (body.description !== undefined) {
    data.description = body.description ? String(body.description).trim() : null;
  }

  if (body.category !== undefined) {
    const category = String(body.category).trim().toUpperCase();
    if (!Object.values(EventCategory).includes(category)) {
      throw new AppError(400, 'VALIDATION_ERROR', `Invalid event category "${body.category}".`);
    }
    data.category = category;
  }

  if (body.venue !== undefined) {
    data.venue = body.venue ? String(body.venue).trim() : null;
  }

  if (body.date !== undefined) {
    if (!body.date) {
      data.date = null;
    } else {
      const parsedDate = parseOptionalDate(body.date, 'date');
      data.date = parsedDate;
    }
  }

  if (body.time !== undefined) {
    data.time = body.time ? String(body.time).trim() : null;
  }

  if (body.registrationStartAt !== undefined) {
    data.registrationStartAt = parseOptionalDate(body.registrationStartAt, 'registrationStartAt');
  }

  if (body.registrationEndAt !== undefined) {
    data.registrationEndAt = parseOptionalDate(body.registrationEndAt, 'registrationEndAt');
  }

  if (body.capacity !== undefined) {
    if (body.capacity === null || body.capacity === '') {
      data.capacity = null;
    } else {
      const cap = Number(body.capacity);
      if (!Number.isInteger(cap) || cap < 1) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Capacity must be a positive integer.');
      }
      data.capacity = cap;
    }
  }

  const rawPrice = body.registrationFee !== undefined ? body.registrationFee : body.ticketPrice;
  if (rawPrice !== undefined) {
    const fee = Number(rawPrice);
    if (Number.isNaN(fee) || fee < 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Ticket price must be 0 or greater.');
    }
    data.registrationFee = fee;
  }

  if (body.status !== undefined) {
    const status = String(body.status).trim().toUpperCase();
    if (!Object.values(EventStatus).includes(status)) {
      throw new AppError(400, 'VALIDATION_ERROR', `Invalid event status "${body.status}".`);
    }
    data.status = status;
  }

  return data;
}

/**
 * Computes confirmed registration counts and paid revenue per event ID in bulk.
 */
async function getEventMetricsMap(prisma, eventIds) {
  const map = new Map();
  if (!eventIds || eventIds.length === 0) return map;

  for (const id of eventIds) {
    map.set(id, {
      ticketsSold: 0,
      attendeesCount: 0,
      ordersCount: 0,
      revenue: 0
    });
  }

  const [regCounts, paidPayments] = await Promise.all([
    prisma.registration.groupBy({
      by: ['eventId'],
      where: {
        eventId: { in: eventIds },
        status: RegistrationStatus.CONFIRMED
      },
      _count: { _all: true }
    }),
    prisma.payment.findMany({
      where: {
        status: PaymentStatus.SUCCESS,
        registration: { eventId: { in: eventIds } }
      },
      select: {
        amount: true,
        registration: { select: { eventId: true } }
      }
    })
  ]);

  for (const row of regCounts) {
    const entry = map.get(row.eventId);
    if (entry) {
      entry.ticketsSold = row._count._all;
      entry.attendeesCount = row._count._all;
    }
  }

  for (const payment of paidPayments) {
    const entry = map.get(payment.registration.eventId);
    if (entry) {
      entry.ordersCount += 1;
      entry.revenue += Number(payment.amount);
    }
  }

  return map;
}

function formatEvent(event, metrics = null) {
  const fee = Number(event.registrationFee || 0);
  const m = metrics || {
    ticketsSold: 0,
    attendeesCount: 0,
    ordersCount: 0,
    revenue: 0
  };

  return {
    id: event.id,
    festId: event.festId,
    createdById: event.createdById,
    bankDetailsId: event.bankDetailsId,
    name: event.name,
    description: event.description || '',
    category: event.category,
    venue: event.venue || '',
    date: formatDateOnly(event.date) || '',
    time: event.time || '',
    registrationStartAt: event.registrationStartAt,
    registrationEndAt: event.registrationEndAt,
    capacity: event.capacity,
    holdMinutes: event.holdMinutes,
    registrationFee: fee,
    ticketPrice: fee,
    status: event.status,
    bankDetails: event.festId === null ? formatBankDetails(event.bankDetails) : null,
    registrationFields: Array.isArray(event.registrationFields)
      ? event.registrationFields.map((f) => ({
          id: f.id,
          name: f.name,
          key: f.key,
          type: f.type,
          isRequired: f.isRequired,
          options: f.options,
          displayOrder: f.displayOrder
        }))
      : [],
    metrics: {
      ticketsSold: m.ticketsSold,
      capacity: event.capacity,
      revenue: m.revenue,
      ordersCount: m.ordersCount,
      attendeesCount: m.attendeesCount,
      totalTicketsSold: m.ticketsSold,
      totalRevenue: m.revenue,
      totalOrders: m.ordersCount,
      totalAttendees: m.attendeesCount
    },
    createdAt: event.createdAt,
    updatedAt: event.updatedAt
  };
}

function mapPaymentStatusLabel(status) {
  switch (status) {
    case PaymentStatus.SUCCESS:
      return 'Paid';
    case PaymentStatus.REFUNDED:
      return 'Refunded';
    case PaymentStatus.FAILED:
      return 'Failed';
    case PaymentStatus.CREATED:
    case PaymentStatus.PENDING:
    default:
      return 'Pending';
  }
}

function extractPhoneFromFieldValues(fieldValues = []) {
  const phoneVal = fieldValues.find(
    (fv) => fv.field && (fv.field.type === RegistrationFieldType.PHONE || fv.field.key === 'phoneNumber')
  );
  if (!phoneVal || phoneVal.value === null || phoneVal.value === undefined) return '';
  return String(phoneVal.value);
}

function formatPaymentAsOrder(payment) {
  const reg = payment.registration;
  const participant = reg.participant;
  const event = reg.event;

  return {
    id: payment.id,
    registrationId: reg.id,
    festId: event.festId,
    eventId: event.id,
    eventName: event.name,
    buyerName: participant.name,
    buyerEmail: participant.email,
    buyerPhone: extractPhoneFromFieldValues(reg.fieldValues),
    ticketQuantity: 1,
    ticketType: 'Standard Registration',
    amount: Number(payment.amount),
    paymentStatus: mapPaymentStatusLabel(payment.status),
    rawPaymentStatus: payment.status,
    paymentMethod: payment.provider,
    createdAt: payment.paidAt || payment.createdAt
  };
}

function formatRegistrationAsAttendee(registration) {
  const latestPayment =
    Array.isArray(registration.payments) && registration.payments.length > 0
      ? registration.payments[0]
      : null;

  return {
    id: registration.id,
    orderId: latestPayment ? latestPayment.id : `FREE-${registration.id.slice(0, 8).toUpperCase()}`,
    festId: registration.event.festId,
    eventId: registration.event.id,
    eventName: registration.event.name,
    ticketType: 'Standard Registration',
    ticketCode: registration.ticket?.qrToken || registration.id.slice(0, 8).toUpperCase(),
    name: registration.participant.name,
    email: registration.participant.email,
    phone: extractPhoneFromFieldValues(registration.fieldValues),
    registrationDate: formatDateOnly(registration.registeredAt) || '',
    status: 'Confirmed',
    checkedInAt: registration.ticket?.checkedInAt || null
  };
}

/**
 * Removes an event from the organizer's view.
 *  - No payments -> deleted for good.
 *  - Successful/refunded payments exist -> archived; tickets, form answers and
 *    form fields are purged; the event, registrations, participants and
 *    payments stay, so refunds, disputes and accounting still work.
 * Returns { archived: boolean }.
 */
async function deleteEventCascade(tx, event) {
  // Same lock registration takes, so nobody can register while we decide.
  await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${event.id}::uuid FOR UPDATE`;

  const current = await tx.event.findUnique({
    where: { id: event.id },
    select: { status: true, date: true }
  });

  // A payment that may still succeed: wait for it to resolve.
  const inFlight = await tx.payment.count({
    where: {
      status: { in: [PaymentStatus.CREATED, PaymentStatus.PENDING] },
      registration: { eventId: event.id }
    }
  });
  if (inFlight > 0) {
    throw new AppError(409, 'PAYMENT_IN_PROGRESS',
      'A payment for this event is still in progress. Try again shortly.');
  }

  const settled = await tx.payment.count({
    where: {
      status: { in: [PaymentStatus.SUCCESS, PaymentStatus.REFUNDED] },
      registration: { eventId: event.id }
    }
  });
  const confirmed = await tx.registration.count({
    where: { eventId: event.id, status: RegistrationStatus.CONFIRMED }
  });

  // "Over" = marked completed AND its date has passed (UTC, errs on the safe side).
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const isOver =
    current.status === EventStatus.COMPLETED &&
    Boolean(current.date) &&
    current.date < startOfToday;

  if (confirmed > 0 && !isOver) {
    throw new AppError(409, 'EVENT_HAS_REGISTRATIONS',
      'This event has confirmed attendees. Mark it completed after it takes place, or close it instead.');
  }

  if (settled > 0) {

    // ARCHIVE: purge what isn't needed to interpret a payment.
    await tx.ticket.deleteMany({ where: { registration: { eventId: event.id } } });
    await tx.registrationFieldValue.deleteMany({ where: { registration: { eventId: event.id } } });
    await tx.registrationField.deleteMany({ where: { eventId: event.id } });

    // Release unpaid holds so nobody can start paying for a hidden event.
    await tx.registration.updateMany({
      where: { eventId: event.id, status: RegistrationStatus.PENDING },
      data: { status: RegistrationStatus.EXPIRED }
    });
    await tx.event.update({
      where: { id: event.id },
      data: {
        archivedAt: new Date(),

        // Archived events shouldn't be open for reg
        status: current.status === EventStatus.COMPLETED ? EventStatus.COMPLETED : EventStatus.CLOSED
      }
    });
    return { archived: true };
  }

  // DELETED
  await tx.registrationFieldValue.deleteMany({ where: { registration: { eventId: event.id } } });
  await tx.payment.deleteMany({ where: { registration: { eventId: event.id } } });
  await tx.ticket.deleteMany({ where: { registration: { eventId: event.id } } });
  await tx.registration.deleteMany({ where: { eventId: event.id } });
  await tx.registrationField.deleteMany({ where: { eventId: event.id } });
  await tx.event.delete({ where: { id: event.id } });
  if (event.bankDetailsId) {
    await tx.bankDetails.delete({ where: { id: event.bankDetailsId } });
  }
  return { archived: false };
}

// Call inside a transaction, before changing an event's capacity.
async function assertCapacityAllowed(tx, eventId, newCapacity) {
  if (newCapacity === undefined || newCapacity === null) return; // unchanged or unlimited
  // The same lock createRegistration takes, so no registration slips in between.
  await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId}::uuid FOR UPDATE`;
  const held = await countHeldSeats(tx, eventId);
  if (held > newCapacity) {
    throw new AppError(
      409,
      'CAPACITY_BELOW_REGISTRATIONS',
      `${held} seats are already taken or held, so capacity can't be lowered to ${newCapacity}.`
    );
  }
}

module.exports = {
  formatBankDetails,
  validateBankDetailsInput,
  validateAndNormalizeRegistrationFields,
  parseEventPayload,
  getEventMetricsMap,
  formatEvent,
  formatPaymentAsOrder,
  formatRegistrationAsAttendee,
  deleteEventCascade,
  assertCapacityAllowed
};
