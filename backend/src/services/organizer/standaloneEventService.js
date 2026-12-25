const prisma = require('../../db/prisma');
const { RegistrationStatus } = require('../../constants/enums');
const {
  deleteEventCascade,
  formatEvent,
  formatPaymentAsOrder,
  formatRegistrationAsAttendee,
  getEventMetricsMap,
  parseEventPayload,
  validateAndNormalizeRegistrationFields,
  validateBankDetailsInput
} = require('./organizerHelpers');

async function listStandaloneEvents(userId) {
  const events = await prisma.event.findMany({
    where: {
      festId: null,
      createdById: userId,
      archivedAt: null
    },
    include: {
      bankDetails: true,
      registrationFields: {
        orderBy: { displayOrder: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const metricsMap = await getEventMetricsMap(prisma, events.map((e) => e.id));
  return events.map((ev) => formatEvent(ev, metricsMap.get(ev.id)));
}

async function createStandaloneEvent(userId, body) {
  const eventData = parseEventPayload(body, { isUpdate: false });
  const normalizedFields = validateAndNormalizeRegistrationFields(body.registrationFields);
  const bankInput = body.bankDetails ? validateBankDetailsInput(body.bankDetails) : null;

  const created = await prisma.$transaction(async (tx) => {
    let bankDetailsId = null;
    if (bankInput) {
      const bank = await tx.bankDetails.create({ data: bankInput });
      bankDetailsId = bank.id;
    }

    return tx.event.create({
      data: {
        ...eventData,
        festId: null,
        createdById: userId,
        bankDetailsId,
        ...(normalizedFields.length > 0 && {
          registrationFields: {
            create: normalizedFields
          }
        })
      },
      include: {
        bankDetails: true,
        registrationFields: {
          orderBy: { displayOrder: 'asc' }
        }
      }
    });
  });

  return formatEvent(created);
}

async function getStandaloneEventDetail(event) {
  const metricsMap = await getEventMetricsMap(prisma, [event.id]);
  return formatEvent(event, metricsMap.get(event.id));
}

async function updateStandaloneEvent(event, body) {
  const updates = parseEventPayload(body, { isUpdate: true });
  const bankInput = body.bankDetails ? validateBankDetailsInput(body.bankDetails) : null;

  const updated = await prisma.$transaction(async (tx) => {
    if (bankInput) {
      if (event.bankDetailsId) {
        await tx.bankDetails.update({
          where: { id: event.bankDetailsId },
          data: bankInput
        });
      } else {
        const createdBank = await tx.bankDetails.create({ data: bankInput });
        updates.bankDetailsId = createdBank.id;
      }
    }

    return tx.event.update({
      where: { id: event.id },
      data: {
        ...updates,
        festId: null
      },
      include: {
        bankDetails: true,
        registrationFields: {
          orderBy: { displayOrder: 'asc' }
        }
      }
    });
  });

  const metricsMap = await getEventMetricsMap(prisma, [updated.id]);
  return formatEvent(updated, metricsMap.get(updated.id));
}

async function deleteStandaloneEvent(event) {
  const { archived } = await prisma.$transaction(
    async (tx) => deleteEventCascade(tx, event),
    { maxWait: 10000, timeout: 15000 }
  );
  return { deleted: true, archived };
}

async function getStandaloneEventOrders(eventId) {
  const payments = await prisma.payment.findMany({
    where: {
      registration: { eventId }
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

async function getStandaloneEventAttendees(eventId) {
  const registrations = await prisma.registration.findMany({
    where: {
      eventId,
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
  listStandaloneEvents,
  createStandaloneEvent,
  getStandaloneEventDetail,
  updateStandaloneEvent,
  deleteStandaloneEvent,
  getStandaloneEventOrders,
  getStandaloneEventAttendees
};
