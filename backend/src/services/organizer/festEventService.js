const prisma = require('../../db/prisma');
const { RegistrationStatus } = require('../../constants/enums');
const { AppError, isValidUuid } = require('../../utils/httpErrors');
const {
  deleteEventCascade,
  formatEvent,
  formatPaymentAsOrder,
  formatRegistrationAsAttendee,
  getEventMetricsMap,
  parseEventPayload,
  validateAndNormalizeRegistrationFields
} = require('./organizerHelpers');

async function findFestEventOrThrow(festId, eventId) {
  if (!isValidUuid(eventId)) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Fest event not found.');
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      registrationFields: {
        orderBy: { displayOrder: 'asc' }
      }
    }
  });

  if (!event || event.festId !== festId || event.archivedAt) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Fest event not found.');
  }

  return event;
}

function assertNoBankDetailsOnFestEvent(body) {
  if (body.bankDetails !== undefined && body.bankDetails !== null) {
    throw new AppError(
      400,
      'BANK_DETAILS_NOT_ALLOWED',
      'Fest events inherit bank details from their parent fest and cannot have independent bank details.'
    );
  }
  if (body.bankDetailsId !== undefined && body.bankDetailsId !== null) {
    throw new AppError(
      400,
      'BANK_DETAILS_NOT_ALLOWED',
      'Fest events must have bankDetailsId set to null.'
    );
  }
}

async function listFestEvents(festId) {
  const events = await prisma.event.findMany({
    where: { festId, archivedAt: null },
    include: {
      registrationFields: {
        orderBy: { displayOrder: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const metricsMap = await getEventMetricsMap(prisma, events.map((e) => e.id));
  return events.map((ev) => formatEvent(ev, metricsMap.get(ev.id)));
}

async function createFestEvent(festId, userId, body) {
  assertNoBankDetailsOnFestEvent(body);

  const eventData = parseEventPayload(body, { isUpdate: false });
  const normalizedFields = validateAndNormalizeRegistrationFields(body.registrationFields);

  const created = await prisma.$transaction(async (tx) => {
    const event = await tx.event.create({
      data: {
        ...eventData,
        festId,
        createdById: userId,
        bankDetailsId: null,
        ...(normalizedFields.length > 0 && {
          registrationFields: {
            create: normalizedFields
          }
        })
      },
      include: {
        registrationFields: {
          orderBy: { displayOrder: 'asc' }
        }
      }
    });

    return event;
  });

  return formatEvent(created);
}

async function getFestEventDetail(festId, eventId) {
  const event = await findFestEventOrThrow(festId, eventId);
  const metricsMap = await getEventMetricsMap(prisma, [event.id]);
  return formatEvent(event, metricsMap.get(event.id));
}

async function updateFestEvent(festId, eventId, body) {
  assertNoBankDetailsOnFestEvent(body);
  const existing = await findFestEventOrThrow(festId, eventId);
  const updates = parseEventPayload(body, { isUpdate: true });

  const updated = await prisma.event.update({
    where: { id: existing.id },
    data: {
      ...updates,
      bankDetailsId: null
    },
    include: {
      registrationFields: {
        orderBy: { displayOrder: 'asc' }
      }
    }
  });

  const metricsMap = await getEventMetricsMap(prisma, [updated.id]);
  return formatEvent(updated, metricsMap.get(updated.id));
}

async function deleteFestEvent(festId, eventId) {
  const existing = await findFestEventOrThrow(festId, eventId);

  await prisma.$transaction(async (tx) => {
    await deleteEventCascade(tx, existing);
  });

  return { deleted: true };
}

async function getFestEventOrders(festId, eventId) {
  const existing = await findFestEventOrThrow(festId, eventId);

  const payments = await prisma.payment.findMany({
    where: {
      registration: { eventId: existing.id }
    },
    include: {
      registration: {
        include: {
          participant: true,
          event: true,
          fieldValues: { include: { field: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return payments.map(formatPaymentAsOrder);
}

async function getFestEventAttendees(festId, eventId) {
  const existing = await findFestEventOrThrow(festId, eventId);

  const registrations = await prisma.registration.findMany({
    where: {
      eventId: existing.id,
      status: RegistrationStatus.CONFIRMED
    },
    include: {
      participant: true,
      event: true,
      ticket: true,
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      fieldValues: { include: { field: true } }
    },
    orderBy: { registeredAt: 'desc' }
  });

  return registrations.map(formatRegistrationAsAttendee);
}

module.exports = {
  listFestEvents,
  createFestEvent,
  getFestEventDetail,
  updateFestEvent,
  deleteFestEvent,
  getFestEventOrders,
  getFestEventAttendees
};
