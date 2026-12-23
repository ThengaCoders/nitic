const crypto = require('crypto');

const SCRYPT_KEY_LENGTH = 64;
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return secret;
}

function base64UrlEncode(input) {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buffer
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

/**
 * Hashes a plaintext password using scrypt with a random 16-byte salt.
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${derivedKey}`;
}

/**
 * Verifies a plaintext password against a stored scrypt hash.
 */
function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

/**
 * Hashes a short-lived OTP, bound to its email address. Keyed with the server secret because
 * a plain hash of a 6-digit code could be reversed by trying every code.
 */
function hashOtp(email, code) {
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(`otp:${email}:${code}`)
    .digest('hex');
}

/**
 * Signs an HS256 JWT token with standard iat and exp claims.
 */
function signJwt(payload, expiresInSeconds = TOKEN_TTL_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds
    })
  );
  const signingInput = `${header}.${body}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

/**
 * Verifies an HS256 JWT token signature and expiration. Returns decoded payload or null.
 */
function verifyJwt(token) {
  if (!token || typeof token !== 'string') return null;
  const segments = token.split('.');
  if (segments.length !== 3) return null;

  const [headerSeg, payloadSeg, sigSeg] = segments;
  const signingInput = `${headerSeg}.${payloadSeg}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(signingInput).digest()
  );

  const actualBuf = Buffer.from(sigSeg, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  try {
    const header = JSON.parse(base64UrlDecode(headerSeg));
    if (header.alg !== 'HS256') return null;
    const payload = JSON.parse(base64UrlDecode(payloadSeg));
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  hashOtp,
  signJwt,
  verifyJwt
};
