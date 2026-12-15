const prisma = require('../../db/prisma');
const { formatDateOnly } = require('../../utils/httpErrors');

/**
 * Lists fests where the user is an invited editor (and not the owner).
 * Strictly omits bankDetails and financial metrics.
 */
async function listEditorFests(userId) {
  const memberships = await prisma.festMember.findMany({
    where: {
      userId,
      fest: {
        ownerId: { not: userId }
      }
    },
    include: {
      fest: {
        select: {
          id: true,
          ownerId: true,
          name: true,
          tagline: true,
          startDate: true,
          endDate: true,
          createdAt: true,
          updatedAt: true
        }
      }
    },
    orderBy: { addedAt: 'desc' }
  });

  return memberships.map((m) => ({
    id: m.fest.id,
    ownerId: m.fest.ownerId,
    name: m.fest.name,
    tagline: m.fest.tagline || '',
    startDate: formatDateOnly(m.fest.startDate) || '',
    endDate: formatDateOnly(m.fest.endDate) || '',
    role: 'Editor',
    addedAt: m.addedAt
  }));
}

/**
 * Returns non-sensitive fest metadata for an editor or owner.
 * Strictly omits bankDetails and financial metrics.
 */
function getEditorFestDetail(fest) {
  return {
    id: fest.id,
    ownerId: fest.ownerId,
    name: fest.name,
    tagline: fest.tagline || '',
    startDate: formatDateOnly(fest.startDate) || '',
    endDate: formatDateOnly(fest.endDate) || ''
  };
}

/**
 * Removes the authenticated editor's FestMember record for the given fest.
 */
async function leaveFest(membershipId) {
  await prisma.festMember.delete({ where: { id: membershipId } });
  return { left: true };
}

module.exports = {
  listEditorFests,
  getEditorFestDetail,
  leaveFest
};
