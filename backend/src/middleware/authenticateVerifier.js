const { verifyJwt } = require('../utils/authCrypto');
const { AppError, asyncHandler } = require('../utils/httpErrors');
const verifierService = require('../services/verifierService');

const VERIFIER_TOKEN_TYPE = 'verifier';

/**
 * Throws unless the pass can still be used right now.
 */
function assertPassActive(pass) {
  if (!pass) {
    throw new AppError(401, 'VERIFIER_PASS_INVALID', 'This verifier pass is not valid.');
  }
  if (pass.revokedAt) {
    throw new AppError(401, 'VERIFIER_PASS_REVOKED', 'This verifier pass has been revoked by the organizer.');
  }
  if (pass.expiresAt && pass.expiresAt <= new Date()) {
    throw new AppError(401, 'VERIFIER_PASS_EXPIRED', 'This verifier pass has expired.');
  }
}

/**
 * Authenticates a gate volunteer by their verifier session token and loads the
 * pass into req.verifierPass. The pass is re-read on every request so a
 * revoke in the dashboard takes effect on the next scan.
 * Organizer tokens are rejected here, and verifier tokens are rejected by requireAuth.
 */
const requireVerifier = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'Verifier session token is required.');
  }

  const payload = verifyJwt(authHeader.slice(7).trim());
  if (!payload || payload.typ !== VERIFIER_TOKEN_TYPE) {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired verifier session.');
  }

  const pass = await verifierService.getPassById(payload.sub);
  assertPassActive(pass);

  req.verifierPass = pass;
  next();
});

module.exports = {
  VERIFIER_TOKEN_TYPE,
  assertPassActive,
  requireVerifier
};
