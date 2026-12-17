/**
 * Owner-side management of verifier passes (gate volunteers).
 * Mounted under both /fests/:festId and /standalone-events/:eventId; the
 * route's owner middleware sets req.fest or req.standaloneEvent.
 */

const { AppError, asyncHandler, parseOptionalDate } = require('../../utils/httpErrors');
const { generateVerifierCode, hashVerifierCode } = require('../../utils/verifierCode');
const verifierService = require('../../services/verifierService');

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_LABEL_LENGTH = 60;
const MAX_PASS_LIFETIME_MS = 365 * DAY_MS;
const FALLBACK_LIFETIME_MS = 7 * DAY_MS;

function getScope(req) {
  if (req.fest) {
    return { festId: req.fest.id, endsOn: req.fest.endDate };
  }
  if (req.standaloneEvent) {
    return { eventId: req.standaloneEvent.id, endsOn: req.standaloneEvent.date };
  }
  throw new Error('verifierPassController used without a fest/standalone owner guard');
}

function passStatus(pass, now = new Date()) {
  if (pass.revokedAt) return 'REVOKED';
  if (pass.expiresAt && pass.expiresAt <= now) return 'EXPIRED';
  return 'ACTIVE';
}

function formatPass(pass) {
  return {
    id: pass.id,
    label: pass.label,
    status: passStatus(pass),
    expiresAt: pass.expiresAt,
    revokedAt: pass.revokedAt,
    lastUsedAt: pass.lastUsedAt,
    checkInsCount: pass.checkInsCount ?? 0,
    createdAt: pass.createdAt
  };
}

/**
 * Default expiry: the day after the fest ends (or the standalone event's day),
 * so passes stop working on their own. Falls back to 7 days when that date is
 * unknown or already past.
 */
function defaultExpiry(endsOn, now) {
  if (endsOn) {
    const end = new Date(endsOn);
    const nextDayEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() + 2));
    if (nextDayEnd > now) return nextDayEnd;
  }
  return new Date(now.getTime() + FALLBACK_LIFETIME_MS);
}

const listVerifierPasses = asyncHandler(async (req, res) => {
  const { festId, eventId } = getScope(req);
  const passes = await verifierService.listVerifierPasses({ festId, eventId });
  res.status(200).json({ success: true, data: passes.map(formatPass) });
});

const createVerifierPass = asyncHandler(async (req, res) => {
  const { festId, eventId, endsOn } = getScope(req);
  const body = req.body || {};

  const label = String(body.label || '').trim();
  if (!label || label.length > MAX_LABEL_LENGTH) {
    throw new AppError(400, 'VALIDATION_ERROR', `Label is required (max ${MAX_LABEL_LENGTH} characters), e.g. "Gate 2 - Morning".`);
  }

  const now = new Date();
  let expiresAt = parseOptionalDate(body.expiresAt, 'expiresAt');
  if (expiresAt) {
    if (expiresAt <= now) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Expiry must be in the future.');
    }
    if (expiresAt.getTime() - now.getTime() > MAX_PASS_LIFETIME_MS) {
      throw new AppError(400, 'VALIDATION_ERROR', 'A verifier pass can last at most one year.');
    }
  } else {
    expiresAt = defaultExpiry(endsOn, now);
  }

  const code = generateVerifierCode();
  const pass = await verifierService.createVerifierPass({
    festId: festId || null,
    eventId: eventId || null,
    label,
    codeHash: hashVerifierCode(code),
    expiresAt,
    createdById: req.user.id
  });

  // The plain code is returned only here; NITIC stores just its hash.
  res.status(201).json({
    success: true,
    data: { ...formatPass(pass), code }
  });
});

const revokeVerifierPass = asyncHandler(async (req, res) => {
  const { festId, eventId } = getScope(req);
  const pass = await verifierService.revokeVerifierPass({ passId: req.params.passId, festId, eventId });
  if (!pass) {
    throw new AppError(404, 'VERIFIER_PASS_NOT_FOUND', 'Verifier pass not found.');
  }
  res.status(200).json({ success: true, data: formatPass(pass) });
});

module.exports = {
  listVerifierPasses,
  createVerifierPass,
  revokeVerifierPass,
  passStatus
};
