/**
 * Gate scanner API used by volunteers holding a verifier pass.
 *
 *   POST /api/verifier/session   { code }      -> session token for this pass
 *   GET  /api/verifier/me                      -> pass info (checks it is still active)
 *   POST /api/verifier/check-in  { qrToken }   -> admit a ticket, at most once
 */

const { AppError, asyncHandler } = require('../utils/httpErrors');
const { signJwt } = require('../utils/authCrypto');
const { CODE_LENGTH, hashVerifierCode, normalizeVerifierCode } = require('../utils/verifierCode');
const { VERIFIER_TOKEN_TYPE, assertPassActive } = require('../middleware/authenticateVerifier');
const verifierService = require('../services/verifierService');

// A volunteer signs in again each day; revoking a pass cuts it off immediately regardless.
const SESSION_MAX_SECONDS = 24 * 60 * 60;
const MAX_QR_TOKEN_LENGTH = 200;

function describePass(pass) {
  const scope = pass.fest
    ? { type: 'FEST', id: pass.fest.id, name: pass.fest.name }
    : { type: 'EVENT', id: pass.event ? pass.event.id : pass.eventId, name: pass.event ? pass.event.name : '' };
  return {
    id: pass.id,
    label: pass.label,
    expiresAt: pass.expiresAt,
    scope
  };
}

const createSession = asyncHandler(async (req, res) => {
  const code = normalizeVerifierCode(req.body && req.body.code);
  if (code.length !== CODE_LENGTH) {
    throw new AppError(400, 'VALIDATION_ERROR', `Enter the ${CODE_LENGTH}-character verifier code.`);
  }

  const pass = await verifierService.findPassByCodeHash(hashVerifierCode(code));
  assertPassActive(pass);

  const nowSeconds = Math.floor(Date.now() / 1000);
  let ttl = SESSION_MAX_SECONDS;
  if (pass.expiresAt) {
    ttl = Math.min(ttl, Math.floor(pass.expiresAt.getTime() / 1000) - nowSeconds);
  }

  const token = signJwt({ sub: pass.id, typ: VERIFIER_TOKEN_TYPE }, ttl);

  res.status(200).json({
    success: true,
    data: {
      token,
      expiresAt: new Date((nowSeconds + ttl) * 1000),
      pass: describePass(pass)
    }
  });
});

const getSession = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { pass: describePass(req.verifierPass) } });
});

/**
 * The QR code holds just the ticket's qrToken. Accepts surrounding whitespace
 * (manual entry) but nothing else. Tokens are stored as lowercase hex, and ticket
 * QRs print them in capitals (see utils/ticketQr.js), so hex input is lowercased.
 */
function readQrToken(body) {
  const qrToken = String((body && body.qrToken) || '').trim();
  if (!qrToken || qrToken.length > MAX_QR_TOKEN_LENGTH) {
    throw new AppError(400, 'VALIDATION_ERROR', 'A ticket QR token is required.');
  }
  return /^[0-9a-f]+$/i.test(qrToken) ? qrToken.toLowerCase() : qrToken;
}

const checkIn = asyncHandler(async (req, res) => {
  const qrToken = readQrToken(req.body);
  const result = await verifierService.checkInTicket({ qrToken, pass: req.verifierPass });

  switch (result.outcome) {
    case 'CHECKED_IN':
      return res.status(200).json({
        success: true,
        data: {
          outcome: result.outcome,
          attendee: { name: result.attendee.name },
          event: result.event,
          checkedInAt: result.ticket.checkedInAt
        }
      });

    case 'ALREADY_CHECKED_IN':
      throw new AppError(409, 'ALREADY_CHECKED_IN', 'This ticket has already been used.', {
        attendee: { name: result.attendee.name },
        event: result.event,
        checkedInAt: result.ticket.checkedInAt,
        checkedInBy: result.ticket.checkedInByLabel
      });

    case 'NOT_CONFIRMED':
      throw new AppError(422, 'TICKET_NOT_CONFIRMED', 'This registration is not confirmed, so the ticket is not valid.', {
        attendee: { name: result.attendee.name },
        event: result.event
      });

    case 'WRONG_SCOPE':
      // Deliberately no attendee details: the ticket belongs to an event this pass doesn't cover.
      throw new AppError(403, 'TICKET_WRONG_EVENT', 'This ticket is for a different fest or event.');

    case 'TICKET_NOT_FOUND':
    default:
      throw new AppError(404, 'TICKET_NOT_FOUND', 'No ticket matches this QR code.');
  }
});

module.exports = {
  createSession,
  getSession,
  checkIn
};
