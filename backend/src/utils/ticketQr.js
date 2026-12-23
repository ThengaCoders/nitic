const QRCode = require('qrcode');

const QR_OPTIONS = {
  errorCorrectionLevel: 'M',
  margin: 4, // the full quiet zone the QR spec asks for: scanners find the code faster
  width: 320,
  color: { dark: '#111827', light: '#ffffff' }
};

const HEX_TOKEN = /^[0-9a-f]+$/i;

/**
 * Text placed in the QR. Hex tokens are written in capitals so the QR can use its
 * compact alphanumeric mode: a 48-character token then fits a 29x29 code instead of
 * 33x33, so each square prints bigger and reads from further away. The check-in API
 * accepts either case.
 *
 * @param {string} qrToken
 * @returns {string}
 */
function qrPayloadFor(qrToken) {
  return HEX_TOKEN.test(qrToken) ? qrToken.toUpperCase() : qrToken;
}

/**
 * Builds the entry QR code for a ticket. The QR encodes only the ticket's
 * qrToken: the scanner sends it to the verifier API, which looks it up.
 *
 * @param {string} qrToken
 * @returns {Promise<{ dataUrl: string, pngBuffer: Buffer }>}
 */
async function buildTicketQr(qrToken) {
  if (!qrToken || typeof qrToken !== 'string') {
    throw new Error('qrToken is required to build a ticket QR code');
  }

  const [dataUrl, pngBuffer] = await Promise.all([
    QRCode.toDataURL(qrPayloadFor(qrToken), QR_OPTIONS),
    QRCode.toBuffer(qrPayloadFor(qrToken), { ...QR_OPTIONS, type: 'png' })
  ]);

  return { dataUrl, pngBuffer };
}

module.exports = { buildTicketQr, qrPayloadFor };
