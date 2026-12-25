const Razorpay = require('razorpay');
const { PrismaClient } = require('@prisma/client');
const { RegistrationStatus } = require('../constants/enums');
const crypto = require('crypto');
const { ticketService } = require('./eventRegistrationService');

// ---------------------------------------------------------------------------
// Hold timing settings
// ---------------------------------------------------------------------------
const GRACE_MS = 5 * 60 * 1000;            // seat stays reserved this long after expiresAt
const PAYMENT_WINDOW_MS = 10 * 60 * 1000;  // time a user gets once they start paying
const MAX_EXTENSIONS = 1;                  // how many times a hold can be extended
const CRON_EVERY_MINUTES = 2;              // how often the expiry job runs

// When the seat can be given to someone else
function releaseAt(expiresAt) {
  return new Date(new Date(expiresAt).getTime() + GRACE_MS);
}

// Expiry time, with the same fallback createOrder uses
// (needs the registration loaded with its event)
function holdExpiry(reg) {
  return reg.expiresAt
    ? reg.expiresAt
    : new Date(reg.registeredAt.getTime() + reg.event.holdMinutes * 60 * 1000);
}

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error('Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in .env');
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


// TODO: swap for the project's shared Prisma client if your team has one
const prisma = new PrismaClient();

const PROVIDER = 'RAZORPAY';
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class PaymentError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Constant-time comparison of two hex strings
function safeEqual(expected, received) {
  const a = Buffer.from(String(expected));
  const b = Buffer.from(String(received));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// createOrder
// ---------------------------------------------------------------------------
async function createOrder(registrationId) {
  if (!registrationId || typeof registrationId !== 'string' || !UUID_REGEX.test(registrationId)) {
    throw new PaymentError('A valid registrationId is required.', 400);
  }

  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: { event: true, participant: true },
  });

  if (!registration) {
    throw new PaymentError('Registration not found.', 404);
  }

  if (registration.status === RegistrationStatus.CONFIRMED) {
    throw new PaymentError('This registration is already confirmed.', 409);
  }
  if (registration.status !== RegistrationStatus.PENDING) {
    throw new PaymentError(
      `Payment is not possible for a ${registration.status} registration.`,
      422
    );
  }

  const fee = Number(registration.event.registrationFee);
  if (!(fee > 0)) {
    throw new PaymentError('This event does not require payment.', 422);
  }

  if (registration.event.archivedAt) {
    throw new PaymentError('This event is no longer available.', 410);
  }

  // Hold check: use expiresAt, fall back to registeredAt + holdMinutes if it was never set
  const now = Date.now();
  const currentExpiry = holdExpiry(registration).getTime();

  if (currentExpiry <= now) {
    throw new PaymentError('Your seat hold has expired. Please register again.', 410);
  }

  const amountInPaise = Math.round(fee * 100);

  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: registration.id,
    notes: { registrationId: registration.id },
  });

  await prisma.payment.create({
    data: {
      registrationId: registration.id,
      amount: fee,
      provider: PROVIDER,
      providerOrderId: order.id,
      status: 'CREATED',
    },
  });

  // Extend the hold so it can't run out mid-payment, with a cap on extensions
  let holdExpiresAt = new Date(currentExpiry);
  const wantedExpiry = now + PAYMENT_WINDOW_MS;

  if (currentExpiry < wantedExpiry) {
    const extended = await prisma.registration.updateMany({
      where: {
        id: registration.id,
        status: RegistrationStatus.PENDING,
        extensionCount: { lt: MAX_EXTENSIONS },
        expiresAt: registration.expiresAt, // same value we read (null stays null)
      },
      data: {
        expiresAt: new Date(wantedExpiry),
        extensionCount: { increment: 1 },
      },
    });
    if (extended.count === 1) holdExpiresAt = new Date(wantedExpiry);
  }

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    registrationId: registration.id,
    holdExpiresAt: holdExpiresAt.toISOString(),
    participant: {
      name: registration.participant.name,
      email: registration.participant.email,
    },
  };
}

// ---------------------------------------------------------------------------
// Shared helpers used by /verify, the webhook and the expiry job
// ---------------------------------------------------------------------------
async function ensureTicket(registrationId) {
  try {
    return await ticketService.generateTicket(registrationId);
  } catch (err) {
    console.error('ensureTicket failed:', registrationId, err.message);
    return null;
  }
}

async function confirmPayment(payment, providerPaymentId) {
  const outcome = await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: 'SUCCESS' } },
      data: { status: 'SUCCESS', providerPaymentId, paidAt: new Date() },
    });
    if (updated.count === 0) return { firstTime: false, needsRefund: false };

    const reg = await tx.registration.findUnique({
      where: { id: payment.registrationId },
      include: { event: true },
    });
    if (!reg) return { firstTime: true, needsRefund: true };
    const lock = await tx.$queryRaw`
      SELECT "archivedAt" FROM "Event" WHERE id = ${reg.eventId}::uuid FOR UPDATE`;
    if (lock[0] && lock[0].archivedAt) return { firstTime: true, needsRefund: true };
    if (reg.status === RegistrationStatus.CONFIRMED) {
      return { firstTime: true, needsRefund: true };
    }

    const recoverable =
      reg.status === RegistrationStatus.PENDING ||
      reg.status === RegistrationStatus.EXPIRED;
    if (!recoverable) return { firstTime: true, needsRefund: true };

    const now = Date.now();
    const inGrace =
      reg.status === RegistrationStatus.PENDING &&
      now <= releaseAt(holdExpiry(reg)).getTime();

    // Past grace: the seat may have been given away, so check capacity
    if (!inGrace && reg.event.capacity != null) {
      // Lock this event so two late payments can't take the last seat together
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${reg.eventId}::uuid FOR UPDATE`;

      const taken = await tx.registration.count({
        where: {
          eventId: reg.eventId,
          id: { not: reg.id },
          OR: [
            { status: RegistrationStatus.CONFIRMED },
            {
              status: RegistrationStatus.PENDING,
              OR: [{ expiresAt: null }, { expiresAt: { gt: new Date(now - GRACE_MS) } }],
            },
          ],
        },
      });
      if (taken >= reg.event.capacity) return { firstTime: true, needsRefund: true };
    }

    const moved = await tx.registration.updateMany({
      where: {
        id: reg.id,
        status: {
          in: ['PENDING', 'EXPIRED']
        }
      },
      data: { status: RegistrationStatus.CONFIRMED },
    });
    return { firstTime: true, needsRefund: moved.count === 0 };
  });

  if (outcome.needsRefund) {
    console.error(
      'REFUND NEEDED: paid but seat unavailable or already confirmed:',
      payment.registrationId,
      providerPaymentId
    );
  }

  const registration = await prisma.registration.findUnique({
    where: { id: payment.registrationId },
  });

  let ticket = null;
  if (registration && registration.status === RegistrationStatus.CONFIRMED) {
    ticket = await ensureTicket(payment.registrationId);
  }

  return {
    firstTime: outcome.firstTime,
    needsRefund: outcome.needsRefund,
    status: registration ? registration.status : null,
    ticket,
  };
}

// ---------------------------------------------------------------------------
// verifyPayment
// ---------------------------------------------------------------------------
async function verifyPayment({ registrationId, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  if (!registrationId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new PaymentError('Missing required payment fields.', 400);
  }
  if (![registrationId, razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === 'string')) {
    throw new PaymentError('Invalid payment fields.', 400);
  }

  const payment = await prisma.payment.findUnique({
    where: { provider_providerOrderId: { provider: PROVIDER, providerOrderId: razorpay_order_id } },
  });
  if (!payment || payment.registrationId !== registrationId) {
    throw new PaymentError('Payment order not found for this registration.', 404);
  }

  // Signature FIRST
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (!safeEqual(expected, razorpay_signature)) {
    throw new PaymentError('Invalid payment signature.', 400);
  }

  // Already processed (earlier verify or webhook)
  if (payment.status === 'SUCCESS') {
    const reg = await prisma.registration.findUnique({ where: { id: registrationId } });
    const ticket =
      reg && reg.status === RegistrationStatus.CONFIRMED
        ? await ensureTicket(registrationId)
        : null;
    return { alreadyVerified: true, registrationId, status: reg ? reg.status : null, ticket };
  }

  const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);
  const expectedPaise = Math.round(Number(payment.amount) * 100);

  if (
    rzpPayment.order_id !== razorpay_order_id ||
    rzpPayment.amount !== expectedPaise ||
    rzpPayment.currency !== 'INR'
  ) {
    throw new PaymentError('Payment details do not match the order.', 400);
  }
  if (rzpPayment.status !== 'captured') {
    throw new PaymentError(`Payment is not completed yet (status: ${rzpPayment.status}).`, 402);
  }

  const result = await confirmPayment(payment, razorpay_payment_id);

  return {
    alreadyVerified: !result.firstTime,
    registrationId,
    status: result.status,
    ticket: result.ticket,
  };
}

// ---------------------------------------------------------------------------
// handleWebhook
// ---------------------------------------------------------------------------
async function handleWebhook(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;


  if (!secret) throw new Error('RAZORPAY_WEBHOOK_SECRET is not set');
  if (!Buffer.isBuffer(rawBody) || !signature) {
    throw new PaymentError('Invalid webhook request.', 400);
  }

  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  if (!safeEqual(expected, signature)) {
    throw new PaymentError('Invalid webhook signature.', 400);
  }

  const event = JSON.parse(rawBody.toString('utf8'));

  if (event.event === 'payment.failed') {
    const p = event.payload && event.payload.payment && event.payload.payment.entity;
    console.log('Webhook: payment failed', p && p.id, p && p.order_id, p && p.error_description);
    return { handled: false, reason: 'payment.failed logged' };
  }
  if (event.event !== 'payment.captured') {
    return { handled: false, reason: `ignored ${event.event}` };
  }

  const rzp = event.payload.payment.entity;

  const payment = await prisma.payment.findUnique({
    where: { provider_providerOrderId: { provider: PROVIDER, providerOrderId: rzp.order_id } },
  });
  if (!payment) {
    console.warn('Webhook: unknown order', rzp.order_id);
    return { handled: false, reason: 'unknown order' };
  }

  if (rzp.amount !== Math.round(Number(payment.amount) * 100) || rzp.currency !== 'INR') {
    console.error('Webhook: amount/currency mismatch', rzp.id, rzp.amount, rzp.currency);
    return { handled: false, reason: 'mismatch' };
  }

  const result = await confirmPayment(payment, rzp.id);
  

  return { handled: true, firstTime: result.firstTime };
}

// ---------------------------------------------------------------------------
// reconcileRegistration (used by the expiry job)
// Ask Razorpay if this registration has been paid.
// Returns 'paid' | 'pending' | 'unpaid' | 'error'  //can be used for cron job before freeing seats
// ---------------------------------------------------------------------------
async function reconcileRegistration(registrationId) {
  const payments = await prisma.payment.findMany({
    where: {
      registrationId,
      provider: PROVIDER,
      providerOrderId: { not: null },
      status: { not: 'SUCCESS' },
    },
  });

  let sawPending = false;
  for (const payment of payments) {
    let list;
    try {
      list = await razorpay.orders.fetchPayments(payment.providerOrderId);
    } catch (err) {
      console.warn('reconcile: Razorpay check failed', registrationId, err.message);
      return 'error'; // never free a seat when we couldn't check
    }

    const expectedPaise = Math.round(Number(payment.amount) * 100);
    const matching = (list.items || []).filter(
      (p) => p.amount === expectedPaise && p.currency === 'INR'
    );

    const captured = matching.find((p) => p.status === 'captured');
    if (captured) {
      await confirmPayment(payment, captured.id);
      return 'paid';
    }
    if (matching.some((p) => p.status === 'authorized')) sawPending = true;
  }
  return sawPending ? 'pending' : 'unpaid';
}

module.exports = {
  createOrder,
  verifyPayment,
  handleWebhook,
  reconcileRegistration,
  holdExpiry,
  releaseAt,
  GRACE_MS,
  CRON_EVERY_MINUTES,
  PaymentError,
};
