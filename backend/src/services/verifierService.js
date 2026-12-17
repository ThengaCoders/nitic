/**
 * Verifier passes and ticket check-in: database layer.
 *
 * DRAFT for the database manager to review (see backend/README_VERIFIER.md).
 * Controllers depend only on the function names, arguments and return shapes
 * documented here, so the Prisma code inside can be rewritten freely.
 */

const prisma = require('../db/prisma');
const { RegistrationStatus } = require('../constants/enums');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PASS_SCOPE_INCLUDE = {
  fest: { select: { id: true, name: true } },
  event: { select: { id: true, name: true } }
};

/**
 * Creates a pass scoped to exactly one of festId / eventId (standalone event).
 * @param {{ festId?: string|null, eventId?: string|null, label: string, codeHash: string,
 *           expiresAt: Date|null, createdById: string }} input
 * @returns {Promise<object>} the pass, with fest/event { id, name } included
 */
async function createVerifierPass({ festId = null, eventId = null, label, codeHash, expiresAt, createdById }) {
  return prisma.verifierPass.create({
    data: { festId, eventId, label, codeHash, expiresAt, createdById },
    include: PASS_SCOPE_INCLUDE
  });
}

/**
 * Lists passes for one fest or one standalone event, newest first,
 * with how many tickets each pass has checked in.
 * @param {{ festId?: string, eventId?: string }} scope
 * @returns {Promise<Array<object & { checkInsCount: number }>>}
 */
async function listVerifierPasses({ festId, eventId }) {
  const passes = await prisma.verifierPass.findMany({
    where: festId ? { festId } : { eventId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { checkIns: true } } }
  });

  return passes.map(({ _count, ...pass }) => ({ ...pass, checkInsCount: _count.checkIns }));
}

/**
 * Revokes a pass if it belongs to the given scope. Idempotent: revoking an
 * already-revoked pass returns it unchanged.
 * @returns {Promise<object|null>} the pass, or null if no such pass in this scope
 */
async function revokeVerifierPass({ passId, festId, eventId }) {
  if (!UUID_RE.test(String(passId || ''))) return null;

  const pass = await prisma.verifierPass.findFirst({
    where: { id: passId, ...(festId ? { festId } : { eventId }) }
  });
  if (!pass) return null;
  if (pass.revokedAt) return pass;

  return prisma.verifierPass.update({
    where: { id: pass.id },
    data: { revokedAt: new Date() }
  });
}

/**
 * Finds a pass by the SHA-256 hash of its code (used when a volunteer signs in).
 * Returns revoked/expired passes too; the caller decides.
 * @returns {Promise<object|null>} pass with fest/event { id, name }
 */
async function findPassByCodeHash(codeHash) {
  return prisma.verifierPass.findUnique({
    where: { codeHash },
    include: PASS_SCOPE_INCLUDE
  });
}

/**
 * Loads a pass by id (used on every scanner request to catch revocation).
 * @returns {Promise<object|null>} pass with fest/event { id, name }
 */
async function getPassById(passId) {
  if (!UUID_RE.test(String(passId || ''))) return null;
  return prisma.verifierPass.findUnique({
    where: { id: passId },
    include: PASS_SCOPE_INCLUDE
  });
}

/**
 * Checks a ticket in, at most once, on behalf of a pass.
 *
 * The "at most once" guarantee comes from a conditional update
 * (WHERE checkedInAt IS NULL): if two gates scan the same ticket at the same
 * moment, exactly one update matches and the other gets ALREADY_CHECKED_IN.
 *
 * @param {{ qrToken: string, pass: { id: string, festId: string|null, eventId: string|null } }} input
 * @returns {Promise<{
 *   outcome: 'CHECKED_IN'|'ALREADY_CHECKED_IN'|'TICKET_NOT_FOUND'|'WRONG_SCOPE'|'NOT_CONFIRMED',
 *   ticket?: { id: string, checkedInAt: Date, checkedInByLabel: string|null },
 *   attendee?: { name: string, email: string },
 *   event?: { id: string, name: string }
 * }>}
 */
async function checkInTicket({ qrToken, pass }) {
  const ticket = await prisma.ticket.findUnique({
    where: { qrToken },
    include: {
      checkedInBy: { select: { label: true } },
      registration: {
        select: {
          status: true,
          participant: { select: { name: true, email: true } },
          event: { select: { id: true, name: true, festId: true } }
        }
      }
    }
  });

  if (!ticket) return { outcome: 'TICKET_NOT_FOUND' };

  const { registration } = ticket;
  const inScope = pass.festId
    ? registration.event.festId === pass.festId
    : registration.event.id === pass.eventId;
  if (!inScope) return { outcome: 'WRONG_SCOPE' };

  const attendee = registration.participant;
  const event = { id: registration.event.id, name: registration.event.name };

  if (registration.status !== RegistrationStatus.CONFIRMED) {
    return { outcome: 'NOT_CONFIRMED', attendee, event };
  }

  const now = new Date();
  const { count } = await prisma.ticket.updateMany({
    where: { id: ticket.id, checkedInAt: null },
    data: { checkedInAt: now, checkedInById: pass.id }
  });

  if (count === 0) {
    // Someone checked it in first (earlier, or a concurrent scan): report who and when.
    const current = await prisma.ticket.findUnique({
      where: { id: ticket.id },
      select: { checkedInAt: true, checkedInBy: { select: { label: true } } }
    });
    return {
      outcome: 'ALREADY_CHECKED_IN',
      ticket: {
        id: ticket.id,
        checkedInAt: current.checkedInAt,
        checkedInByLabel: current.checkedInBy ? current.checkedInBy.label : null
      },
      attendee,
      event
    };
  }

  await prisma.verifierPass.update({ where: { id: pass.id }, data: { lastUsedAt: now } });

  return {
    outcome: 'CHECKED_IN',
    ticket: { id: ticket.id, checkedInAt: now, checkedInByLabel: pass.label || null },
    attendee,
    event
  };
}

module.exports = {
  createVerifierPass,
  listVerifierPasses,
  revokeVerifierPass,
  findPassByCodeHash,
  getPassById,
  checkInTicket
};
