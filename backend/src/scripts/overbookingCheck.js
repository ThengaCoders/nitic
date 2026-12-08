const prisma = require('../db/prisma');
const { createRegistration } = require('../services/eventRegistrationService');

const CAPACITY = 5;
const REQUESTS = 20;

async function main() {
  const user = await prisma.user.create({
    data: { name: 'Test Organizer', email: `org-${Date.now()}@test.com` },
  });
  const event = await prisma.event.create({
    data: {
      name: 'Overbooking Check Event',
      createdById: user.id,
      status: 'OPEN',
      capacity: CAPACITY,
      registrationFee: 0,
    },
  });

  // All requests start at the same moment (no waiting for one to finish).
  const results = await Promise.allSettled(
    Array.from({ length: REQUESTS }, (_, i) =>
      createRegistration(event.id, {
        participant: { name: `Person ${i}`, email: `p${i}-${Date.now()}@test.com` },
        fieldValues: [],
        initialStatus: 'CONFIRMED',
      })
    )
  );

  const registered = results.filter((r) => r.status === 'fulfilled').length;
  const full = results.filter((r) => r.status === 'rejected' && r.reason.code === 'EVENT_FULL').length;
  const other = results.filter((r) => r.status === 'rejected' && r.reason.code !== 'EVENT_FULL');

  const inDb = await prisma.registration.count({
    where: { eventId: event.id, status: 'CONFIRMED' },
  });

  console.log(`Requests: ${REQUESTS}, capacity: ${CAPACITY}`);
  console.log(`Registered: ${registered}`);
  console.log(`Rejected with EVENT_FULL: ${full}`);
  console.log(`Other errors: ${other.length}`);
  if (other.length) {
    console.log(`  first one: ${String(other[0].reason.message).trim().split('\n').pop()}`);
  }
  console.log(`Confirmed in database: ${inDb}`);
  console.log(inDb <= CAPACITY ? 'PASS: not overbooked' : 'FAIL: overbooked!');

  await prisma.$disconnect();
}

main();