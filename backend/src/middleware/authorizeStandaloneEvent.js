const prisma = require('../db/prisma');
const { AppError, asyncHandler, isValidUuid } = require('../utils/httpErrors');

/**
 * Loads a standalone event (festId === null) and ensures the authenticated user is its creator.
 * Rejects fest events (festId !== null) with 404 to keep standalone and fest event boundaries strict.
 */
const requireStandaloneOwner = asyncHandler(async (req, _res, next) => {
  const { eventId } = req.params;
  if (!isValidUuid(eventId)) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Standalone event not found.');
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      bankDetails: true,
      registrationFields: {
        orderBy: { displayOrder: 'asc' }
      }
    }
  });

    if (!event || event.festId !== null || event.archivedAt) {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Standalone event not found.');
    }

  if (event.createdById !== req.user.id) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only the creator of this standalone event can access or modify it.'
    );
  }

  req.standaloneEvent = event;
  next();
});

module.exports = {
  requireStandaloneOwner
};
