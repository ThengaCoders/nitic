const crypto = require('crypto');
const prisma = require('../db/prisma');
const GRACE_MS = 5 * 60 * 1000; //buffer time
const { EventStatus, RegistrationStatus } = require('../constants/enums');

// ID columns are UUIDs. Prisma throws if it gets anything else,
// Format first checked and bad ID treated as "not found".
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Errors with a `code` let the controller turn them into proper HTTP statuses.
function serviceError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

// A seat is taken if the registration is CONFIRMED, or PENDING with a hold that
// hasn't expired. `client` is either `prisma` or a transaction (`tx`).
function countHeldSeats(client, eventId, excludeRegistrationId) {
  return client.registration.count({
    where: {
      eventId,
      ...(excludeRegistrationId && { id: { not: excludeRegistrationId } }),
      OR: [
        { status: RegistrationStatus.CONFIRMED },
        { status: RegistrationStatus.PENDING, expiresAt: { gt: new Date(Date.now() - GRACE_MS) } },
      ],
    },
  });
}

/**
 * Returns the event plus currentRegistrationsCount (taken seats), or null.
 */
async function getPublicEvent(eventId) {
  if (!UUID_RE.test(eventId)) return null;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { fest: { select: { name: true } } },
  });
  if (!event || event.archivedAt) return null;

  const currentRegistrationsCount = await countHeldSeats(prisma, eventId);

  return {
    id: event.id,
    name: event.name,
    festName: event.fest ? event.fest.name : null,
    description: event.description,
    venue: event.venue,
    date: event.date ? event.date.toISOString().slice(0, 10) : null, // @db.Date -> "YYYY-MM-DD"
    time: event.time,
    registrationStartAt: event.registrationStartAt,
    registrationEndAt: event.registrationEndAt,
    capacity: event.capacity,
    registrationFee: Number(event.registrationFee), // Prisma returns a Decimal
    status: event.status,
    holdMinutes: event.holdMinutes,
    currentRegistrationsCount,
  };
}

/**
 * Returns the event's form fields ordered by displayOrder ([] if none).
 */
async function getRegistrationFields(eventId) {
  if (!UUID_RE.test(eventId)) return [];

  return prisma.registrationField.findMany({
    where: { eventId },
    orderBy: { displayOrder: 'asc' },
  });
}

/**
 * Creates (or revives) a registration. Throws errors with these codes:
 * EVENT_NOT_FOUND, REGISTRATION_CLOSED, ALREADY_REGISTERED,
 * REGISTRATION_REJECTED, EVENT_FULL.
 */
async function createRegistration(eventId, data) {
  if (!UUID_RE.test(eventId)) {
    throw serviceError('EVENT_NOT_FOUND', 'Event not found.');
  }

  const { participant: input, fieldValues = [], initialStatus } = data;
  const newStatus = initialStatus || RegistrationStatus.CONFIRMED;

  return prisma.$transaction(
    async (tx) => {
      // 1. Lock this event's row. Other registrations for the same event wait
      //    here until we finish, so the seat count below can't change under us.
      const rows = await tx.$queryRaw`
        SELECT id, capacity, status, "holdMinutes", "registrationStartAt", "registrationEndAt"
        FROM "Event"
        WHERE id = ${eventId}::uuid
        FOR UPDATE`;
      const event = rows[0];

      if (!event) throw serviceError('EVENT_NOT_FOUND', 'Event not found.');

      // 2. Re-check the event state inside the lock (it may have changed
      //    since the controller looked at it).
      if (event.status !== EventStatus.OPEN) {
        throw serviceError('REGISTRATION_CLOSED', 'Registration is not open for this event.');
      }
      const now = new Date();
      if (event.registrationStartAt && now < event.registrationStartAt) {
        throw serviceError('REGISTRATION_CLOSED', 'Registration has not opened yet.');
      }
      if (event.registrationEndAt && now > event.registrationEndAt) {
        throw serviceError('REGISTRATION_CLOSED', 'Registration has closed.');
      }

      // 3. Find or create the participant (oldest row first, so the pick is stable).
      let participant = await tx.participant.findFirst({
        where: { email: input.email },
        orderBy: { createdAt: 'asc' },
      });
      if (!participant) {
        participant = await tx.participant.create({
          data: { name: input.name, email: input.email },
        });
      }
      const participantInfo = {
        id: participant.id,
        name: participant.name,
        email: participant.email,
      };

      // 4. Does this person already have a registration for this event?
      const existing = await tx.registration.findUnique({
        where: { participantId_eventId: { participantId: participant.id, eventId } },
      });

      if (existing) {
        if (existing.status === RegistrationStatus.CONFIRMED) {
          throw serviceError('ALREADY_REGISTERED', 'You are already registered for this event.');
        }
        if (existing.status === RegistrationStatus.REJECTED) {
          throw serviceError('REGISTRATION_REJECTED', 'This registration was rejected by the organizer.');
        }
        if (existing.status === RegistrationStatus.PENDING && existing.expiresAt > now) {
          // Active hold: hand it back and do NOT reset the timer.
          return { ...existing, participant: participantInfo };
        }
        // Otherwise (expired hold, EXPIRED, CANCELLED) we revive the same row below.
      }

      // 5. Capacity check (leaving out this person's own old row, if any).
      if (event.capacity !== null) {
        const taken = await countHeldSeats(tx, eventId, existing && existing.id);
        if (taken >= event.capacity) {
          throw serviceError('EVENT_FULL', 'Event registration is closed because capacity has been reached.');
        }
      }

      // 6. Create or revive the registration. Paid (PENDING) ones get a deadline.
      const expiresAt =
        newStatus === RegistrationStatus.PENDING
          ? new Date(Date.now() + event.holdMinutes * 60 * 1000)
          : null;

      const registration = existing
        ? await tx.registration.update({
            where: { id: existing.id },
            data: { status: newStatus, expiresAt, extensionCount: 0 },
          })
        : await tx.registration.create({
            data: { eventId, participantId: participant.id, status: newStatus, expiresAt },
          });

      // 7. Save the form answers (replacing any left over from a revived registration).
      if (existing) {
        await tx.registrationFieldValue.deleteMany({ where: { registrationId: registration.id } });
      }
      if (fieldValues.length > 0) {
        await tx.registrationFieldValue.createMany({
          data: fieldValues.map((f) => ({
            registrationId: registration.id,
            fieldId: f.fieldId,
            value: f.value,
          })),
        });
      }

      return { ...registration, participant: participantInfo };
    },
    { maxWait: 10000, timeout: 15000 } // generous limits for a remote database
  );
}

const ticketService = {
  /**
   * Issues a ticket for a CONFIRMED registration. Safe to call twice:
   * a second call returns the existing ticket.
   */
  async generateTicket(registrationId) {
    if (!UUID_RE.test(registrationId)) {
      throw serviceError('REGISTRATION_NOT_FOUND', 'Registration not found.');
    }

    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { ticket: true },
    });
    if (!registration) throw serviceError('REGISTRATION_NOT_FOUND', 'Registration not found.');
    if (registration.status !== RegistrationStatus.CONFIRMED) {
      throw serviceError('REGISTRATION_NOT_CONFIRMED', 'Registration is not confirmed.');
    }

    if (registration.ticket) return registration.ticket;

    try {
      return await prisma.ticket.create({
        data: { registrationId, qrToken: crypto.randomBytes(24).toString('hex') },
      });
    } catch (err) {
      // Two calls raced and the other one won: return its ticket.
      if (err.code === 'P2002') {
        return prisma.ticket.findUnique({ where: { registrationId } });
      }
      throw err;
    }
  },
};

module.exports = {
  getPublicEvent,
  getRegistrationFields,
  createRegistration,
  ticketService,
  countHeldSeats,
  GRACE_MS,
};