const prisma = require('../db/prisma');
const { verifyJwt } = require('../utils/authCrypto');
const { AppError, asyncHandler, isValidUuid } = require('../utils/httpErrors');

/**
 * Verifies the Bearer JWT token and loads the authenticated user into req.user.
 */
const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication token is required.');
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyJwt(token);
  // Organizer tokens carry no `typ`; verifier session tokens (typ: 'verifier') must not pass here.
  if (!payload || payload.typ || !isValidUuid(payload.sub)) {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired authentication token.');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      organization: true,
      phoneNumber: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authenticated user no longer exists.');
  }

  req.user = user;
  next();
});

module.exports = {
  requireAuth
};
