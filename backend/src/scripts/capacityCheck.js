const prisma = require('../db/prisma');
const { createRegistration, getPublicEvent } = require('../services/eventRegistrationService');

async function main() {
  const user = await prisma.user.create({
    data: { name: 'Test Organizer', email: `org-${Date.now()}@test.com` },
  });
  const event = await prisma.event.create({
    data: { name: 'Smoke Test Event', createdById: user.id, status: 'OPEN', capacity: 2, registrationFee: 0 },
  });

  for (const n of [1, 2, 3]) {
    try {
      const reg = await createRegistration(event.id, {
        participant: { name: `Person ${n}`, email: `p${n}-${Date.now()}@test.com` },
        fieldValues: [],
        initialStatus: 'CONFIRMED',
      });
      console.log(`Person ${n}: registered (${reg.status})`);
    } catch (err) {
      console.log(`Person ${n}: rejected with ${err.code || err.message}`);
    }
  }

  const info = await getPublicEvent(event.id);
  console.log(`Seats taken: ${info.currentRegistrationsCount} of ${info.capacity}`);
  await prisma.$disconnect();
}

main();