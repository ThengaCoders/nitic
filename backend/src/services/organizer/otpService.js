const crypto = require('crypto');
const prisma = require('../../db/prisma');
const { hashOtp } = require('../../utils/authCrypto');
const { AppError } = require('../../utils/httpErrors');
const { sendEmail } = require('../mailService');

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_ATTEMPTS = 5;

function throttled(code, message, waitMs) {
  return new AppError(429, code, message, { retryAfterSeconds: Math.ceil(waitMs / 1000) });
}

function cooldownError(waitMs) {
  return throttled(
    'OTP_COOLDOWN',
    'A code was sent recently. Please wait before requesting another.',
    waitMs
  );
}

/**
 * Reserves a send slot for the email and stores the new code's hash.
 * Guarded against concurrent requests so that only one of them sends an email.
 */
async function reserveSend(email, codeHash) {
  const now = new Date();
  const fresh = {
    codeHash,
    attempts: 0,
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    lastSentAt: now
  };

  const existing = await prisma.emailOtp.findUnique({ where: { email } });
  if (!existing) {
    try {
      await prisma.emailOtp.create({
        data: { email, ...fresh, windowStartedAt: now, sendCount: 1 }
      });
      return;
    } catch (err) {
      if (err.code === 'P2002') throw cooldownError(RESEND_COOLDOWN_MS);
      throw err;
    }
  }

  const cooldownLeft = existing.lastSentAt.getTime() + RESEND_COOLDOWN_MS - now.getTime();
  if (cooldownLeft > 0) throw cooldownError(cooldownLeft);

  const windowLeft = existing.windowStartedAt.getTime() + SEND_WINDOW_MS - now.getTime();
  if (windowLeft > 0 && existing.sendCount >= MAX_SENDS_PER_WINDOW) {
    throw throttled(
      'OTP_LIMIT_REACHED',
      'Too many codes requested for this email address. Please try again later.',
      windowLeft
    );
  }

  const { count } = await prisma.emailOtp.updateMany({
    where: { email, lastSentAt: existing.lastSentAt },
    data: {
      ...fresh,
      ...(windowLeft > 0
        ? { sendCount: existing.sendCount + 1 }
        : { windowStartedAt: now, sendCount: 1 })
    }
  });
  if (count === 0) throw cooldownError(RESEND_COOLDOWN_MS);
}

/**
 * Emails the code, throwing if it was not sent. Without an email provider in development,
 * signup still works: the mail service logs the subject, which contains the code.
 */
async function deliverOtp(email, code) {
  const { sent, reason } = await sendEmail({
    to: email,
    subject: `${code} is your NITIC verification code`,
    html: `<p>Your NITIC verification code is <strong>${code}</strong>. It expires in ${OTP_TTL_MS / 60000} minutes.</p><p>If you did not sign up for NITIC, you can ignore this email.</p>`,
    text: `Your NITIC verification code is ${code}. It expires in ${OTP_TTL_MS / 60000} minutes.\n\nIf you did not sign up for NITIC, you can ignore this email.`
  });
  if (sent) return;

  if (reason === 'EMAIL_NOT_CONFIGURED') {
    if (process.env.NODE_ENV !== 'production') return;
    throw new AppError(503, 'EMAIL_UNAVAILABLE', 'Email verification is currently unavailable.');
  }
  throw new AppError(
    502,
    'EMAIL_FAILED',
    'We could not send a code to this email address. Please check it and try again.'
  );
}

/**
 * Generates a 6-digit OTP and sends it by email.
 */
async function sendOtp(email) {
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const codeHash = hashOtp(email, code);
  await reserveSend(email, codeHash);

  try {
    await deliverOtp(email, code);
  } catch (err) {
    // Nothing was delivered: drop the code and let the user retry without the cooldown.
    // The send still counts towards the hourly limit.
    await prisma.emailOtp.updateMany({
      where: { email, codeHash },
      data: { codeHash: null, lastSentAt: new Date(Date.now() - RESEND_COOLDOWN_MS) }
    });
    throw err;
  }

  return { email, resendInSeconds: RESEND_COOLDOWN_MS / 1000 };
}

/**
 * Checks a submitted OTP, counting the attempt, and returns its hash for consumeOtp.
 */
async function checkOtp(email, otp) {
  const code = String(otp || '').trim();
  if (!/^\d{6}$/.test(code)) {
    throw new AppError(400, 'OTP_REQUIRED', 'Enter the 6-digit code sent to your email.');
  }

  // Count the attempt before comparing so parallel guesses cannot exceed the limit
  const { count } = await prisma.emailOtp.updateMany({
    where: {
      email,
      codeHash: { not: null },
      attempts: { lt: MAX_ATTEMPTS },
      expiresAt: { gt: new Date() }
    },
    data: { attempts: { increment: 1 } }
  });
  if (count === 0) {
    throw new AppError(400, 'OTP_EXPIRED', 'This code is no longer valid. Please request a new one.');
  }

  const codeHash = hashOtp(email, code);
  const record = await prisma.emailOtp.findUnique({ where: { email } });
  if (record?.codeHash !== codeHash) {
    throw new AppError(400, 'OTP_INVALID', 'Incorrect verification code.');
  }
  return codeHash;
}

/**
 * Marks a checked OTP as used. Throws if another request used or replaced it first.
 */
async function consumeOtp(tx, email, codeHash) {
  const { count } = await tx.emailOtp.updateMany({
    where: { email, codeHash },
    data: { codeHash: null }
  });
  if (count === 0) {
    throw new AppError(400, 'OTP_EXPIRED', 'This code is no longer valid. Please request a new one.');
  }
}

module.exports = { sendOtp, checkOtp, consumeOtp };
