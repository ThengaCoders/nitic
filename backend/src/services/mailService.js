/**
 * Outbound email through the Resend HTTP API (https://resend.com/docs).
 *
 * HTTP rather than SMTP because Render's free tier blocks outbound SMTP ports.
 * To move to an SMTP server later, replace sendEmail() and keep its return shape.
 *
 * Env:
 *   RESEND_API_KEY  required to actually send; without it emails are logged and skipped
 *   MAIL_FROM       sender, e.g. "Ragam Tickets <tickets@yourdomain.com>".
 *                   Defaults to Resend's test sender, which can only deliver to the
 *                   email address that owns the Resend account.
 */

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'NITIC Tickets <onboarding@resend.dev>';
const SEND_TIMEOUT_MS = 8000;

/**
 * Sends one email. Never throws: email is best-effort, so callers get a result
 * object and decide what to tell the user.
 *
 * @param {object} message
 * @param {string} message.to
 * @param {string} message.subject
 * @param {string} message.html
 * @param {string} [message.text]
 * @param {Array<{ filename: string, content: Buffer, contentType?: string, contentId?: string }>} [message.attachments]
 * @returns {Promise<{ sent: boolean, id?: string, reason?: string }>}
 */
async function sendEmail({ to, subject, html, text, attachments = [] }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[mail] RESEND_API_KEY not set; skipped email "${subject}" to ${to}`);
    }
    return { sent: false, reason: 'EMAIL_NOT_CONFIGURED' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || DEFAULT_FROM,
        to: [to],
        subject,
        html,
        ...(text ? { text } : {}),
        attachments: attachments.map((a) => ({
          filename: a.filename,
          content: Buffer.from(a.content).toString('base64'),
          ...(a.contentType ? { content_type: a.contentType } : {}),
          ...(a.contentId ? { content_id: a.contentId } : {})
        }))
      }),
      signal: controller.signal
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error(`[mail] Resend rejected email to ${to} (HTTP ${response.status}):`, payload?.message || payload);
      return { sent: false, reason: 'EMAIL_PROVIDER_ERROR' };
    }

    return { sent: true, id: payload.id };
  } catch (err) {
    const reason = err.name === 'AbortError' ? 'EMAIL_TIMEOUT' : 'EMAIL_NETWORK_ERROR';
    console.error(`[mail] Failed to send email to ${to}:`, err.message);
    return { sent: false, reason };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { sendEmail };
