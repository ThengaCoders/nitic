const prisma = require('../../db/prisma');
const { FestMemberRole, RegistrationStatus } = require('../../constants/enums');
const { AppError, formatDateOnly, isValidUuid, parseOptionalDate } = require('../../utils/httpErrors');
const {
  deleteEventCascade,
  formatBankDetails,
  formatPaymentAsOrder,
  formatRegistrationAsAttendee,
  getEventMetricsMap,
  validateBankDetailsInput
} = require('./organizerHelpers');

async function getFestMetricsMap(festIds) {
  const map = new Map();
  if (!festIds || festIds.length === 0) return map;

  for (const id of festIds) {
    map.set(id, {
      eventsCount: 0,
      totalTicketsSold: 0,
      totalOrders: 0,
      totalAttendees: 0,
      totalRevenue: 0
    });
  }

  const events = await prisma.event.findMany({
    where: { festId: { in: festIds } },
    select: { id: true, festId: true }
  });

  for (const ev of events) {
    const entry = map.get(ev.festId);
    if (entry) entry.eventsCount += 1;
  }

  const eventIds = events.map((e) => e.id);
  const eventMetricsMap = await getEventMetricsMap(prisma, eventIds);

  for (const ev of events) {
    const festMetrics = map.get(ev.festId);
    const evMetrics = eventMetricsMap.get(ev.id);
    if (festMetrics && evMetrics) {
      festMetrics.totalTicketsSold += evMetrics.ticketsSold;
      festMetrics.totalAttendees += evMetrics.attendeesCount;
      festMetrics.totalOrders += evMetrics.ordersCount;
      festMetrics.totalRevenue += evMetrics.revenue;
    }
  }

  return map;
}

function formatFest(fest, metrics = null) {
  return {
    id: fest.id,
    ownerId: fest.ownerId,
    bankDetailsId: fest.bankDetailsId,
    name: fest.name,
    tagline: fest.tagline || '',
    startDate: formatDateOnly(fest.startDate) || '',
    endDate: formatDateOnly(fest.endDate) || '',
    bankDetails: formatBankDetails(fest.bankDetails),
    metrics: metrics || {
      eventsCount: 0,
      totalTicketsSold: 0,
      totalOrders: 0,
      totalAttendees: 0,
      totalRevenue: 0
    },
    createdAt: fest.createdAt,
    updatedAt: fest.updatedAt
  };
}

async function listOwnedFests(userId) {
  const fests = await prisma.fest.findMany({
    where: { ownerId: userId },
    include: { bankDetails: true },
    orderBy: { createdAt: 'desc' }
  });

  const metricsMap = await getFestMetricsMap(fests.map((f) => f.id));
  return fests.map((f) => formatFest(f, metricsMap.get(f.id)));
}

async function createFest(userId, body) {
  const name = String(body.name || '').trim();
  if (!name) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Fest name is required.');
  }

  const tagline = body.tagline ? String(body.tagline).trim() : null;
  const startDate = parseOptionalDate(body.startDate, 'startDate');
  const endDate = parseOptionalDate(body.endDate, 'endDate');
  if (startDate && endDate && endDate < startDate) {
    throw new AppError(400, 'VALIDATION_ERROR', 'End date cannot be earlier than start date.');
  }

  const bankInput = body.bankDetails ? validateBankDetailsInput(body.bankDetails) : null;

  const created = await prisma.$transaction(async (tx) => {
    let bankDetailsId = null;
    if (bankInput) {
      const bank = await tx.bankDetails.create({ data: bankInput });
      bankDetailsId = bank.id;
    }

    return tx.fest.create({
      data: {
        ownerId: userId,
        bankDetailsId,
        name,
        tagline,
        startDate,
        endDate
      },
      include: { bankDetails: true }
    });
  });

  return formatFest(created);
}

async function getFestDetail(fest) {
  const metricsMap = await getFestMetricsMap([fest.id]);
  return formatFest(fest, metricsMap.get(fest.id));
}

async function updateFest(fest, body) {
  const data = {};

  if (body.name !== undefined) {
    const name = String(body.name || '').trim();
    if (!name) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Fest name is required.');
    }
    data.name = name;
  }

  if (body.tagline !== undefined) {
    data.tagline = body.tagline ? String(body.tagline).trim() : null;
  }

  if (body.startDate !== undefined) {
    data.startDate = parseOptionalDate(body.startDate, 'startDate');
  }

  if (body.endDate !== undefined) {
    data.endDate = parseOptionalDate(body.endDate, 'endDate');
  }

  const nextStart = data.startDate !== undefined ? data.startDate : fest.startDate;
  const nextEnd = data.endDate !== undefined ? data.endDate : fest.endDate;
  if (nextStart && nextEnd && nextEnd < nextStart) {
    throw new AppError(400, 'VALIDATION_ERROR', 'End date cannot be earlier than start date.');
  }

  const bankInput = body.bankDetails ? validateBankDetailsInput(body.bankDetails) : null;

  const updated = await prisma.$transaction(async (tx) => {
    if (bankInput) {
      if (fest.bankDetailsId) {
        await tx.bankDetails.update({
          where: { id: fest.bankDetailsId },
          data: bankInput
        });
      } else {
        const createdBank = await tx.bankDetails.create({ data: bankInput });
        data.bankDetailsId = createdBank.id;
      }
    }

    return tx.fest.update({
      where: { id: fest.id },
      data,
      include: { bankDetails: true }
    });
  });

  const metricsMap = await getFestMetricsMap([updated.id]);
  return formatFest(updated, metricsMap.get(updated.id));
}

async function deleteFest(fest) {
  await prisma.$transaction(async (tx) => {
    const childEvents = await tx.event.findMany({
      where: { festId: fest.id },
      select: { id: true, bankDetailsId: true }
    });

    for (const ev of childEvents) {
      const { archived } = await deleteEventCascade(tx, ev);
      if (archived) {
        throw new AppError(409, 'FEST_HAS_PAYMENT_RECORDS',
          'This fest has events with payment records, so the fest cannot be deleted.');
      }
    }

    await tx.fest.delete({ where: { id: fest.id } });

    if (fest.bankDetailsId) {
      await tx.bankDetails.delete({ where: { id: fest.bankDetailsId } });
    }
  });

  return { deleted: true };
}

async function getFestOrders(festId) {
  const payments = await prisma.payment.findMany({
    where: {
      registration: {
        event: { festId }
      }
    },
    include: {
      registration: {
        include: {
          participant: true,
          event: true,
          fieldValues: {
            include: { field: true }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return payments.map(formatPaymentAsOrder);
}

async function getFestAttendees(festId) {
  const registrations = await prisma.registration.findMany({
    where: {
      status: RegistrationStatus.CONFIRMED,
      event: { festId, archivedAt: null }
    },
    include: {
      participant: true,
      event: true,
      ticket: true,
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      fieldValues: {
        include: { field: true }
      }
    },
    orderBy: { registeredAt: 'desc' }
  });

  return registrations.map(formatRegistrationAsAttendee);
}

async function listMembers(festId) {
  const members = await prisma.festMember.findMany({
    where: { festId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { addedAt: 'asc' }
  });

  return members.map((m) => ({
    id: m.id,
    festId: m.festId,
    userId: m.userId,
    name: m.user.name,
    email: m.user.email,
    role: 'Editor',
    status: 'Active',
    invitedAt: formatDateOnly(m.addedAt) || ''
  }));
}

async function inviteMember(fest, { email }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email address is required.');
  }

  const targetUser = await prisma.user.findUnique({
    where: { email: cleanEmail },
    select: { id: true, name: true, email: true }
  });

  if (!targetUser) {
    throw new AppError(
      404,
      'USER_NOT_FOUND',
      'No organizer account found with that email. Ask them to sign up first.'
    );
  }

  if (targetUser.id === fest.ownerId) {
    throw new AppError(400, 'VALIDATION_ERROR', 'The fest owner already has full access.');
  }

  const existing = await prisma.festMember.findUnique({
    where: {
      festId_userId: {
        festId: fest.id,
        userId: targetUser.id
      }
    }
  });

  if (existing) {
    throw new AppError(409, 'MEMBER_EXISTS', 'This user is already an editor for this fest.');
  }

  const member = await prisma.festMember.create({
    data: {
      festId: fest.id,
      userId: targetUser.id,
      role: FestMemberRole.EDITOR
    },
    include: {
      user: { select: { id: true, name: true, email: true } }
    }
  });

  return {
    id: member.id,
    festId: member.festId,
    userId: member.userId,
    name: member.user.name,
    email: member.user.email,
    role: 'Editor',
    status: 'Active',
    invitedAt: formatDateOnly(member.addedAt) || ''
  };
}

async function removeMember(festId, memberId) {
  if (!isValidUuid(memberId)) {
    throw new AppError(404, 'MEMBER_NOT_FOUND', 'Team member not found.');
  }

  const existing = await prisma.festMember.findFirst({
    where: { id: memberId, festId }
  });

  if (!existing) {
    throw new AppError(404, 'MEMBER_NOT_FOUND', 'Team member not found.');
  }

  await prisma.festMember.delete({ where: { id: existing.id } });
  return { deleted: true };
}

module.exports = {
  formatFest,
  listOwnedFests,
  createFest,
  getFestDetail,
  updateFest,
  deleteFest,
  getFestOrders,
  getFestAttendees,
  listMembers,
  inviteMember,
  removeMember
};
