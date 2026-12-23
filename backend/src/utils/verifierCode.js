const crypto = require('crypto');

// No 0/O, 1/I/L so codes survive being read aloud or typed on a phone.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 12; // ~59 bits of entropy

/**
 * Generates a verifier pass code like "K7QM-2XPA-9RTD".
 * Only its hash is stored; the plain code is shown to the owner once.
 */
function generateVerifierCode() {
  let raw = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    raw += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return raw.match(/.{1,4}/g).join('-');
}

/**
 * Uppercases and strips separators/whitespace so "k7qm 2xpa-9rtd" matches.
 */
function normalizeVerifierCode(code) {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Codes are long and random, so a fast SHA-256 is enough (no salt/scrypt needed),
 * and it lets the service look a pass up directly by its unique codeHash.
 */
function hashVerifierCode(code) {
  return crypto.createHash('sha256').update(normalizeVerifierCode(code)).digest('hex');
}

module.exports = {
  CODE_LENGTH,
  generateVerifierCode,
  normalizeVerifierCode,
  hashVerifierCode
};
