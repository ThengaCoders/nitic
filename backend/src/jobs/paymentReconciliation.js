const prisma = require('../db/prisma');
const { RegistrationStatus } = require('../constants/enums');
const { GRACE_MS } = require('../services/eventRegistrationService');

const PENDING = RegistrationStatus.PENDING;
const EXPIRED = RegistrationStatus.EXPIRED || 'EXPIRED';
const OPEN_PAYMENT_STATUSES = ['CREATED', 'PENDING'];
const BATCH_SIZE = 50;               // registrations checked per run, per group
const DEFAULT_EVERY_MINUTES = 2;
const FIRST_RUN_DELAY_MS = 10 * 1000;

// Loaded only when needed: paymentService requires Razorpay keys at load time,
// and this keeps the job (and its check script) usable without them.
function defaultReconcile(registrationId) {
  return require('../services/paymentService').reconcileRegistration(registrationId);
}

/**
 * Frees a seat whose hold and grace period have passed. The conditions are part
 * of the UPDATE, so a payment confirmed (or a hold extended) a moment ago wins.
 * Returns true if the seat was freed.
 */
async function expireRegistration(registrationId) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.registration.updateMany({
      where: {
        id: registrationId,
        status: PENDING,
        expiresAt: { lte: new Date(Date.now() - GRACE_MS) },
      },
      data: { status: EXPIRED },
    });
    if (count === 0) return false;

    // Abandoned checkouts must not stay "in progress" forever.
    await tx.payment.updateMany({
      where: { registrationId, status: { in: OPEN_PAYMENT_STATUSES } },
      data: { status: 'FAILED' },
    });
    return true;
  });
}

/**
 * One pass of the job. `reconcile` and `eventId` exist for testing:
 * a fake reconcile lets the pass run without Razorpay, and eventId limits it
 * to one event so a test can't touch anyone else's data.
 */
async function runExpiryPass({ reconcile = defaultReconcile, eventId } = {}) {
  const summary = { checked: 0, confirmed: 0, stillPending: 0, expired: 0, errors: 0 };
  const scope = eventId ? { eventId } : {};

  const pastGrace = await prisma.registration.findMany({
    where: {
      ...scope,
      status: PENDING,
      expiresAt: { lte: new Date(Date.now() - GRACE_MS) },
    },
    select: { id: true },
    orderBy: { expiresAt: 'asc' },
    take: BATCH_SIZE,
  });

  const withOpenPayment = await prisma.registration.findMany({
    where: {
      ...scope,
      status: PENDING,
      payments: {
        some: { status: { in: OPEN_PAYMENT_STATUSES }, providerOrderId: { not: null } },
      },
    },
    select: { id: true },
    orderBy: { registeredAt: 'asc' },
    take: BATCH_SIZE,
  });

  const pastGraceIds = new Set(pastGrace.map((r) => r.id));
  // Past-grace registrations first: they are the ones holding seats back.
  const ids = [...new Set([...pastGrace, ...withOpenPayment].map((r) => r.id))];

  // One at a time, to stay well inside Razorpay's rate limits.
  for (const id of ids) {
    summary.checked += 1;

    let result;
    try {
      result = await reconcile(id);
    } catch (err) {
      console.error('[expiry job] reconcile threw for', id, err.message);
      summary.errors += 1;
      continue;
    }

    if (result === 'paid') { summary.confirmed += 1; continue; }
    if (result === 'pending') { summary.stillPending += 1; continue; }
    if (result !== 'unpaid') { summary.errors += 1; continue; }   // 'error' or anything unexpected

    // Unpaid. Only free the seat if hold AND grace are over.
    if (!pastGraceIds.has(id)) continue;
    if (await expireRegistration(id)) summary.expired += 1;
  }

  return summary;
}

/**
 * Starts the repeating job. The next run is scheduled only after the current
 * one finishes, so runs never overlap. Returns a function that stops it.
 */
function startExpiryJob({ everyMinutes, reconcile } = {}) {
  if (process.env.NODE_ENV === 'test') return () => {};

  const minutes = everyMinutes || Number(process.env.EXPIRY_JOB_MINUTES) || DEFAULT_EVERY_MINUTES;
  let stopped = false;
  let timer = null;

  const schedule = (delayMs) => {
    if (stopped) return;
    timer = setTimeout(tick, delayMs);
    if (timer.unref) timer.unref();   // never keeps the process alive on its own
  };

  async function tick() {
    try {
      const summary = await runExpiryPass({ reconcile });
      if (summary.checked > 0) console.log('[expiry job]', JSON.stringify(summary));
    } catch (err) {
      console.error('[expiry job] pass failed:', err.message);
    } finally {
      schedule(minutes * 60 * 1000);
    }
  }

  schedule(FIRST_RUN_DELAY_MS);
  console.log(`[expiry job] started, running every ${minutes} minute(s)`);
  return () => { stopped = true; clearTimeout(timer); };
}

module.exports = { runExpiryPass, startExpiryJob, expireRegistration };