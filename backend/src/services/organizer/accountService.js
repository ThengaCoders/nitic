const prisma = require('../../db/prisma');
const { hashPassword, verifyPassword } = require('../../utils/authCrypto');
const { AppError } = require('../../utils/httpErrors');
const { getEditorFestIds, sanitizeUser } = require('./authService');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Updates the authenticated user's profile fields.
 */
async function updateProfile(userId, { name, email, organization, phoneNumber }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!cleanName) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Full name is required.');
  }
  if (!EMAIL_RE.test(cleanEmail)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid email address.');
  }

  const conflict = await prisma.user.findFirst({
    where: {
      email: cleanEmail,
      id: { not: userId }
    }
  });
  if (conflict) {
    throw new AppError(409, 'EMAIL_EXISTS', 'Another account is already using this email address.');
  }

  // A changed email has not been verified by OTP
  const current = await prisma.user.findUnique({ where: { id: userId } });
  const emailChanged = current?.email !== cleanEmail;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: cleanName,
      email: cleanEmail,
      emailVerifiedAt: emailChanged ? null : undefined,
      organization: organization !== undefined ? (String(organization).trim() || null) : undefined,
      phoneNumber: phoneNumber !== undefined ? (String(phoneNumber).trim() || null) : undefined
    }
  });

  const editorFestIds = await getEditorFestIds(userId);
  return sanitizeUser(updated, editorFestIds);
}

/**
 * Updates the authenticated user's password after verifying their current password.
 */
async function updatePassword(userId, { currentPassword, newPassword }) {
  const current = String(currentPassword || '');
  const next = String(newPassword || '');

  if (!current || !next) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Both current and new passwords are required.');
  }
  if (next.length < 6) {
    throw new AppError(400, 'VALIDATION_ERROR', 'New password must be at least 6 characters long.');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.passwordHash || !verifyPassword(current, user.passwordHash)) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Current password is incorrect.');
  }

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: hashPassword(next) }
  });

  return { updated: true };
}

module.exports = {
  updateProfile,
  updatePassword
};
