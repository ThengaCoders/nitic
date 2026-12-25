const prisma = require('../db/prisma');
const { runExpiryPass } = require('../jobs/paymentReconciliation');

const MIN = 60 * 1000;
const stamp = Date.now();
let failures = 0;

function check(name, ok) {
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`);
  if (!ok) failures += 1;
}

async function main() {
  const user = await prisma.user.create({
    data: { name: 'Expiry Check Organizer', email: `org-expiry-${stamp}@test.com` },
  });
  const event = await prisma.event.create({
    data: { name: 'Expiry Check Event', createdById: user.id, status: 'OPEN', capacity: 10, registrationFee: 100 },
  });

  try {
    // expiresInMin: negative = already expired that many minutes ago
    async function makeReg(label, { expiresInMin, payment }) {
      const participant = await prisma.participant.create({
        data: { name: label, email: `${label}-${stamp}@test.com` },
      });
      const reg = await prisma.registration.create({
        data: {
          eventId: event.id,
          participantId: participant.id,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + expiresInMin * MIN),
        },
      });
      if (payment) {
        await prisma.payment.create({
          data: {
            registrationId: reg.id, amount: 100, provider: 'RAZORPAY',
            providerOrderId: `order_${label}_${stamp}`, status: 'CREATED',
          },
        });
      }
      return reg.id;
    }

    const ids = {
      unpaid:     await makeReg('unpaid',     { expiresInMin: -10, payment: true }),
      noPayment:  await makeReg('nopayment',  { expiresInMin: -10, payment: false }),
      paid:       await makeReg('paid',       { expiresInMin: -10, payment: true }),
      errored:    await makeReg('errored',    { expiresInMin: -10, payment: true }),
      authorized: await makeReg('authorized', { expiresInMin: -10, payment: true }),
      inGrace:    await makeReg('ingrace',    { expiresInMin: -2,  payment: false }),
      inHold:     await makeReg('inhold',     { expiresInMin: 10,  payment: true }),
    };

    // What the fake Razorpay says. Anything not listed answers 'error', so the
    // pass can never expire a registration this script didn't create.
    const answers = {
      [ids.unpaid]: 'unpaid',
      [ids.noPayment]: 'unpaid',
      [ids.paid]: 'paid',
      [ids.errored]: 'error',
      [ids.authorized]: 'pending',
      [ids.inHold]: 'unpaid',
    };
    const called = [];
    const reconcile = async (id) => { called.push(id); return answers[id] || 'error'; };

    const summary = await runExpiryPass({ reconcile, eventId: event.id });
    console.log('summary:', JSON.stringify(summary));

    const load = (id) => prisma.registration.findUnique({ where: { id }, include: { payments: true } });
    const r = {};
    for (const [name, id] of Object.entries(ids)) r[name] = await load(id);

    check('unpaid after hold+grace -> EXPIRED', r.unpaid.status === 'EXPIRED');
    check('its open payment -> FAILED', r.unpaid.payments.every((p) => p.status === 'FAILED'));
    check('no payment at all, past grace -> EXPIRED', r.noPayment.status === 'EXPIRED');
    check("Razorpay says 'paid' -> job leaves it to confirmPayment", r.paid.status === 'PENDING');
    check('Razorpay unreachable -> seat NOT freed', r.errored.status === 'PENDING');
    check('authorized but not captured -> seat NOT freed', r.authorized.status === 'PENDING');
    check('inside grace period -> not even checked', r.inGrace.status === 'PENDING' && !called.includes(ids.inGrace));
    check('inside hold with open payment -> checked but kept',
      r.inHold.status === 'PENDING' && called.includes(ids.inHold) &&
      r.inHold.payments.every((p) => p.status === 'CREATED'));
  } finally {
    // Shared database: remove everything this script created.
    await prisma.registration.deleteMany({ where: { eventId: event.id } });
    await prisma.participant.deleteMany({ where: { email: { endsWith: `-${stamp}@test.com` } } });
    await prisma.event.delete({ where: { id: event.id } });
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.$disconnect();
  }

  console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
  process.exitCode = failures === 0 ? 0 : 1;
}

main();