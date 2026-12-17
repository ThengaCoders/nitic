/**
 * Ticket QR + email delivery: QR rendering, the email template, and the
 * Resend client (with a mocked fetch, no network).
 */

const test = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';

const QRCode = require('qrcode');
const { buildTicketQr, qrPayloadFor } = require('../src/utils/ticketQr');
const { buildTicketEmail } = require('../src/emails/ticketEmail');
const { sendEmail } = require('../src/services/mailService');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

test('buildTicketQr: returns a PNG buffer and a matching data URL', async () => {
  const { dataUrl, pngBuffer } = await buildTicketQr('a'.repeat(48));
  assert.ok(pngBuffer.subarray(0, 4).equals(PNG_SIGNATURE));
  assert.match(dataUrl, /^data:image\/png;base64,/);
  await assert.rejects(() => buildTicketQr(''), /qrToken is required/);
});

test('qrPayloadFor: prints hex tokens in capitals so the QR stays small', () => {
  const token = 'ab12'.repeat(12);
  assert.equal(qrPayloadFor(token), token.toUpperCase());
  assert.equal(qrPayloadFor('not-hex_token'), 'not-hex_token');
  assert.equal(QRCode.create(qrPayloadFor(token), { errorCorrectionLevel: 'M' }).version, 3);
});

test('buildTicketEmail: escapes user input and embeds the QR inline by cid', () => {
  const qrPng = Buffer.from('png-bytes');
  const email = buildTicketEmail({
    participant: { name: '<script>alert(1)</script>', email: 'clark@dailyplanet.com' },
    event: { name: 'Pro Night', festName: 'Ragam 27', venue: 'Main Ground', date: '2026-10-16', time: '07:00 PM' },
    ticket: { id: 'abcdef12-0000-4000-8000-000000000000', qrToken: 'tok' },
    qrPng
  });

  assert.equal(email.to, 'clark@dailyplanet.com');
  assert.equal(email.subject, 'Your ticket for Pro Night · Ragam 27');
  assert.doesNotMatch(email.html, /<script>/);
  assert.match(email.html, /&lt;script&gt;/);
  assert.match(email.html, /src="cid:nitic-ticket-qr"/);
  assert.match(email.html, /ABCDEF12/);
  assert.match(email.text, /Venue: Main Ground/);
  assert.equal(email.attachments[0].contentId, 'nitic-ticket-qr');
  assert.equal(email.attachments[0].content, qrPng);
});

test('sendEmail: skips cleanly when RESEND_API_KEY is not set', async () => {
  delete process.env.RESEND_API_KEY;
  const result = await sendEmail({ to: 'a@b.com', subject: 's', html: '<p>x</p>' });
  assert.deepEqual(result, { sent: false, reason: 'EMAIL_NOT_CONFIGURED' });
});

test('sendEmail: posts to Resend with base64 inline attachments and reports failures without throwing', async (t) => {
  process.env.RESEND_API_KEY = 're_test_key';
  process.env.MAIL_FROM = 'Ragam Tickets <tickets@ragam.test>';
  t.after(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.MAIL_FROM;
  });
  t.mock.method(console, 'error', () => {});

  const calls = [];
  t.mock.method(global, 'fetch', async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
  });

  const ok = await sendEmail({
    to: 'clark@dailyplanet.com',
    subject: 'Your ticket',
    html: '<img src="cid:qr">',
    text: 'hi',
    attachments: [{ filename: 'qr.png', content: Buffer.from('png'), contentType: 'image/png', contentId: 'qr' }]
  });
  assert.deepEqual(ok, { sent: true, id: 'email_123' });

  const { url, init } = calls[0];
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(init.headers.Authorization, 'Bearer re_test_key');
  const body = JSON.parse(init.body);
  assert.equal(body.from, 'Ragam Tickets <tickets@ragam.test>');
  assert.deepEqual(body.to, ['clark@dailyplanet.com']);
  assert.deepEqual(body.attachments, [
    { filename: 'qr.png', content: Buffer.from('png').toString('base64'), content_type: 'image/png', content_id: 'qr' }
  ]);

  global.fetch.mock.mockImplementation(async () => new Response(JSON.stringify({ message: 'bad' }), { status: 403 }));
  assert.deepEqual(await sendEmail({ to: 'x@y.com', subject: 's', html: 'h' }), {
    sent: false,
    reason: 'EMAIL_PROVIDER_ERROR'
  });

  global.fetch.mock.mockImplementation(async () => {
    throw new TypeError('fetch failed');
  });
  assert.deepEqual(await sendEmail({ to: 'x@y.com', subject: 's', html: 'h' }), {
    sent: false,
    reason: 'EMAIL_NETWORK_ERROR'
  });
});
