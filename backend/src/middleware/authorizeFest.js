const prisma = require('../db/prisma');
const { AppError, asyncHandler, isValidUuid } = require('../utils/httpErrors');

async function loadFestOrThrow(festId) {
  if (!isValidUuid(festId)) {
    throw new AppError(404, 'FEST_NOT_FOUND', 'Fest not found.');
  }
  const fest = await prisma.fest.findUnique({
    where: { id: festId },
    include: { bankDetails: true }
  });
  if (!fest) {
    throw new AppError(404, 'FEST_NOT_FOUND', 'Fest not found.');
  }
  return fest;
}

/**
 * Allows only the owner of the fest.
 * Enforces that editors cannot access fest settings, bank details, team, orders, or attendees.
 */
const requireFestOwner = asyncHandler(async (req, _res, next) => {
  const fest = await loadFestOrThrow(req.params.festId);

  if (fest.ownerId !== req.user.id) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the fest owner has permission to perform this action.'
    );
  }

  req.fest = fest;
  req.festRole = 'OWNER';
  next();
});

/**
 * Allows either the fest owner OR an invited editor (FestMember) of the fest.
 * Used exclusively for fest event listing, creation, updation, and deletion.
 */
const requireFestOwnerOrEditor = asyncHandler(async (req, _res, next) => {
  const fest = await loadFestOrThrow(req.params.festId);

  if (fest.ownerId === req.user.id) {
    req.fest = fest;
    req.festRole = 'OWNER';
    return next();
  }

  const membership = await prisma.festMember.findUnique({
    where: {
      festId_userId: {
        festId: fest.id,
        userId: req.user.id
      }
    }
  });

  if (!membership) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You do not have permission to manage events in this fest.'
    );
  }

  req.fest = fest;
  req.festRole = 'EDITOR';
  req.festMembership = membership;
  next();
});

/**
 * Allows only an invited editor (non-owner FestMember) of the fest (e.g., leaving a fest).
 */
const requireFestEditor = asyncHandler(async (req, _res, next) => {
  const fest = await loadFestOrThrow(req.params.festId);

  if (fest.ownerId === req.user.id) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Fest owner cannot leave their own fest.');
  }

  const membership = await prisma.festMember.findUnique({
    where: {
      festId_userId: {
        festId: fest.id,
        userId: req.user.id
      }
    }
  });

  if (!membership) {
    throw new AppError(403, 'FORBIDDEN', 'You are not an editor of this fest.');
  }

  req.fest = fest;
  req.festMembership = membership;
  next();
});

module.exports = {
  requireFestOwner,
  requireFestOwnerOrEditor,
  requireFestEditor
};
