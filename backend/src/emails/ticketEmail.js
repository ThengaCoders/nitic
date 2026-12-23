/**
 * Ticket confirmation email. The QR image is attached inline (cid:) because
 * Gmail and most clients strip data: URLs from <img> tags.
 */

const QR_CONTENT_ID = 'nitic-ticket-qr';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatEventWhen(event) {
  const parts = [];
  if (event.date) {
    const d = new Date(`${event.date}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      parts.push(
        d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      );
    }
  }
  if (event.time) parts.push(event.time);
  return parts.join(' · ');
}

/**
 * @param {object} args
 * @param {{ name: string, email: string }} args.participant
 * @param {{ name: string, festName?: string|null, venue?: string|null, date?: string|null, time?: string|null }} args.event
 * @param {{ id: string, qrToken: string }} args.ticket
 * @param {Buffer} args.qrPng
 */
function buildTicketEmail({ participant, event, ticket, qrPng }) {
  const title = event.festName ? `${event.name} · ${event.festName}` : event.name;
  const when = formatEventWhen(event);
  const ticketRef = ticket.id.slice(0, 8).toUpperCase();

  const rows = [
    ['Event', title],
    when ? ['When', when] : null,
    event.venue ? ['Venue', event.venue] : null,
    ['Attendee', participant.name],
    ['Ticket', ticketRef]
  ].filter(Boolean);

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#2563eb;color:#ffffff;padding:20px 24px;">
          <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:.85;">Your ticket</div>
          <div style="font-size:20px;font-weight:bold;margin-top:4px;">${escapeHtml(title)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 16px;">Hi ${escapeHtml(participant.name)}, your registration is confirmed. Show this QR code at the entry gate.</p>
          <div style="text-align:center;margin:8px 0 20px;">
            <img src="cid:${QR_CONTENT_ID}" width="240" height="240" alt="Entry QR code" style="display:inline-block;border:1px solid #e5e7eb;border-radius:8px;" />
          </div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
            ${rows
              .map(
                ([label, value]) => `<tr>
              <td style="padding:6px 0;color:#6b7280;width:90px;">${escapeHtml(label)}</td>
              <td style="padding:6px 0;font-weight:bold;">${escapeHtml(value)}</td>
            </tr>`
              )
              .join('')}
          </table>
          <p style="margin:20px 0 0;font-size:12px;color:#6b7280;">This QR code is your entry pass and can be used once. Don't share it.</p>
        </td>
      </tr>
    </table>
    <p style="text-align:center;font-size:11px;color:#94a3b8;margin-top:16px;">Ticketing by NITIC</p>
  </body>
</html>`;

  const text = [
    `Hi ${participant.name}, your registration is confirmed.`,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Your entry QR code is attached. Show it at the gate; it can be used once.'
  ].join('\n');

  return {
    to: participant.email,
    subject: `Your ticket for ${title}`,
    html,
    text,
    attachments: [
      {
        filename: `ticket-${ticketRef}.png`,
        content: qrPng,
        contentType: 'image/png',
        contentId: QR_CONTENT_ID
      }
    ]
  };
}

module.exports = { buildTicketEmail };
