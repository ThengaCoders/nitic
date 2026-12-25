const prisma = require('../../db/prisma');
const { hashPassword, verifyPassword, signJwt } = require('../../utils/authCrypto');
const { AppError } = require('../../utils/httpErrors');
const { sendOtp, checkOtp, consumeOtp } = require('./otpService');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user, editorFestIds = []) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    organization: user.organization || '',
    phoneNumber: user.phoneNumber || '',
    editorFests: editorFestIds,
    createdAt: user.createdAt
  };
}

async function getEditorFestIds(userId) {
  const memberships = await prisma.festMember.findMany({
    where: {
      userId,
      fest: {
        ownerId: { not: userId }
      }
    },
    select: { festId: true }
  });
  return memberships.map((m) => m.festId);
}

/**
 * Validates and normalizes signup details, including that the email is still available.
 */
async function validateSignup({ name, email, password, organization, phoneNumber }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');
  const cleanOrg = organization ? String(organization).trim() : null;
  const cleanPhone = phoneNumber ? String(phoneNumber).trim() : null;

  if (!cleanName) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Full name is required.');
  }
  if (!EMAIL_RE.test(cleanEmail)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid email address.');
  }
  if (cleanPassword.length < 6) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters long.');
  }

  const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }

  return {
    name: cleanName,
    email: cleanEmail,
    password: cleanPassword,
    organization: cleanOrg,
    phoneNumber: cleanPhone
  };
}

/**
 * Sends a signup OTP. The full signup details are validated first so that an email is only
 * sent for a signup that can actually be completed.
 */
async function requestSignupOtp(payload) {
  const { email } = await validateSignup(payload);
  return sendOtp(email);
}

/**
 * Registers a new organizer account after verifying the OTP sent to their email.
 */
async function registerUser(payload) {
  const { password, ...details } = await validateSignup(payload);
  const codeHash = await checkOtp(details.email, payload.otp);
  const passwordHash = hashPassword(password);

  // Consume the OTP together with the insert so a failed signup does not burn the code
  const user = await prisma.$transaction(async (tx) => {
    await consumeOtp(tx, details.email, codeHash);
    return tx.user.create({
      data: { ...details, passwordHash, emailVerifiedAt: new Date() }
    });
  });

  const token = signJwt({ sub: user.id, email: user.email });
  return {
    token,
    user: sanitizeUser(user, [])
  };
}

/**
 * Authenticates an organizer by email and password.
 */
async function loginUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!EMAIL_RE.test(cleanEmail) || !cleanPassword) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required.');
  }

  const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (!user || !user.passwordHash || !verifyPassword(cleanPassword, user.passwordHash)) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const editorFestIds = await getEditorFestIds(user.id);
  const token = signJwt({ sub: user.id, email: user.email });

  return {
    token,
    user: sanitizeUser(user, editorFestIds)
  };
}

/**
 * Fetches the authenticated user's profile and editor fest IDs.
 */
async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }
  const editorFestIds = await getEditorFestIds(userId);
  return sanitizeUser(user, editorFestIds);
}

module.exports = {
  sanitizeUser,
  getEditorFestIds,
  requestSignupOtp,
  registerUser,
  loginUser,
  getCurrentUser
};
