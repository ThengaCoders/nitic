/**
 * Unit Test Suite for Organizer Auth, Route Authorization, and Event/Bank Invariants
 * Uses Node.js built-in test runner and mocked Prisma client (no DB required).
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-organizer-secret-key';
process.env.NODE_ENV = 'test';

// Stub Prisma before loading services/middleware/app
const prismaPath = require.resolve('../src/db/prisma');
const mockStore = {
  users: [],
  fests: [],
  festMembers: [],
  events: [],
  bankDetails: [],
  registrationFields: [],
  registrations: [],
  payments: []
};

function resetStore() {
  mockStore.users = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Fest Owner',
      email: 'owner@nitc.ac.in',
      passwordHash: null,
      organization: 'NITC',
      phoneNumber: '+91 90000 00001',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Fest Editor',
      email: 'editor@nitc.ac.in',
      passwordHash: null,
      organization: 'NITC',
      phoneNumber: '+91 90000 00002',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '33333333-3333-4333-8333-333333333333',
      name: 'Outsider User',
      email: 'outsider@nitc.ac.in',
      passwordHash: null,
      organization: 'Other',
      phoneNumber: '+91 90000 00003',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
  mockStore.fests = [
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      ownerId: '11111111-1111-4111-8111-111111111111',
      bankDetailsId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'Ragam 27',
      tagline: 'Cultural Fest',
      startDate: new Date('2026-10-14'),
      endDate: new Date('2026-10-17'),
      bankDetails: {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        accountHolder: 'Ragam Committee',
        bankName: 'SBI',
        accountNumber: '1234567890',
        ifsc: 'SBIN0001234',
        upiId: 'ragam@sbi'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
  mockStore.festMembers = [
    {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      festId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      userId: '22222222-2222-4222-8222-222222222222',
      role: 'EDITOR',
      addedAt: new Date()
    }
  ];
  mockStore.events = [
    {
      id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      festId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      createdById: '11111111-1111-4111-8111-111111111111',
      bankDetailsId: null,
      name: 'Pro-Night',
      description: 'Live concert',
      category: 'OTHERS',
      venue: 'Main Arena',
      date: new Date('2026-10-16'),
      time: '07:00 PM',
      registrationStartAt: null,
      registrationEndAt: null,
      capacity: 500,
      holdMinutes: 15,
      registrationFee: 399,
      status: 'OPEN',
      bankDetails: null,
      registrationFields: [],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      festId: null,
      createdById: '11111111-1111-4111-8111-111111111111',
      bankDetailsId: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
      name: 'Standalone AI Workshop',
      description: 'AI Bootcamp',
      category: 'WORKSHOPS',
      venue: 'Lab 3',
      date: new Date('2026-11-20'),
      time: '09:00 AM',
      registrationStartAt: null,
      registrationEndAt: null,
      capacity: 100,
      holdMinutes: 15,
      registrationFee: 499,
      status: 'OPEN',
      bankDetails: {
        id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
        accountHolder: 'AI Club',
        bankName: 'HDFC Bank',
        accountNumber: '9876543210',
        ifsc: 'HDFC0001234',
        upiId: null
      },
      registrationFields: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
  mockStore.bankDetails = [];
  mockStore.registrations = [];
  mockStore.payments = [];
}

resetStore();

const mockPrisma = {
  user: {
    findUnique: async ({ where }) => {
      if (where.id) return mockStore.users.find((u) => u.id === where.id) || null;
      if (where.email) return mockStore.users.find((u) => u.email === where.email) || null;
      return null;
    },
    findFirst: async ({ where }) => {
      return (
        mockStore.users.find(
          (u) => u.email === where.email && (!where.id?.not || u.id !== where.id.not)
        ) || null
      );
    },
    create: async ({ data }) => {
      const user = {
        id: '44444444-4444-4444-8444-444444444444',
        ...data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockStore.users.push(user);
      return user;
    },
    update: async ({ where, data }) => {
      const idx = mockStore.users.findIndex((u) => u.id === where.id);
      mockStore.users[idx] = { ...mockStore.users[idx], ...data, updatedAt: new Date() };
      return mockStore.users[idx];
    }
  },
  fest: {
    findUnique: async ({ where }) => mockStore.fests.find((f) => f.id === where.id) || null,
    findMany: async ({ where }) => mockStore.fests.filter((f) => f.ownerId === where.ownerId),
    update: async ({ where, data }) => {
      const idx = mockStore.fests.findIndex((f) => f.id === where.id);
      mockStore.fests[idx] = { ...mockStore.fests[idx], ...data, updatedAt: new Date() };
      return mockStore.fests[idx];
    }
  },
  festMember: {
    findUnique: async ({ where }) => {
      const key = where.festId_userId;
      if (key) {
        return (
          mockStore.festMembers.find(
            (m) => m.festId === key.festId && m.userId === key.userId
          ) || null
        );
      }
      return mockStore.festMembers.find((m) => m.id === where.id) || null;
    },
    findMany: async ({ where }) => {
      return mockStore.festMembers
        .filter((m) => (!where.userId || m.userId === where.userId) && (!where.festId || m.festId === where.festId))
        .map((m) => ({
          ...m,
          fest: mockStore.fests.find((f) => f.id === m.festId),
          user: mockStore.users.find((u) => u.id === m.userId)
        }));
    },
    delete: async ({ where }) => {
      mockStore.festMembers = mockStore.festMembers.filter((m) => m.id !== where.id);
      return { id: where.id };
    }
  },
  bankDetails: {
    create: async ({ data }) => {
      const bank = { id: '99999999-9999-4999-8999-999999999999', ...data };
      mockStore.bankDetails.push(bank);
      return bank;
    },
    update: async ({ where, data }) => {
      return { id: where.id, ...data };
    },
    delete: async ({ where }) => ({ id: where.id })
  },
  event: {
    findUnique: async ({ where }) => mockStore.events.find((e) => e.id === where.id) || null,
    findMany: async ({ where }) => {
      return mockStore.events.filter((e) => {
        if (where.festId !== undefined && e.festId !== where.festId) return false;
        if (where.createdById !== undefined && e.createdById !== where.createdById) return false;
        if (where.archivedAt === null && e.archivedAt) return false;
        return true;
      });
    },
    create: async ({ data }) => {
      const created = {
        id: '77777777-7777-4777-8777-777777777777',
        festId: data.festId ?? null,
        createdById: data.createdById,
        bankDetailsId: data.bankDetailsId ?? null,
        name: data.name,
        description: data.description || null,
        category: data.category || 'OTHERS',
        venue: data.venue || null,
        date: data.date || null,
        time: data.time || null,
        registrationStartAt: data.registrationStartAt || null,
        registrationEndAt: data.registrationEndAt || null,
        capacity: data.capacity ?? null,
        holdMinutes: 15,
        registrationFee: data.registrationFee ?? 0,
        status: data.status || 'DRAFT',
        bankDetails: data.bankDetailsId
          ? mockStore.bankDetails.find((b) => b.id === data.bankDetailsId) || null
          : null,
        registrationFields: data.registrationFields?.create || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockStore.events.push(created);
      return created;
    },
    update: async ({ where, data }) => {
      const idx = mockStore.events.findIndex((e) => e.id === where.id);
      mockStore.events[idx] = { ...mockStore.events[idx], ...data, updatedAt: new Date() };
      return mockStore.events[idx];
    },
    delete: async ({ where }) => {
      mockStore.events = mockStore.events.filter((e) => e.id !== where.id);
      return { id: where.id };
    }
  },
  registration: {
    groupBy: async () => [],
    findMany: async () => [],
    count: async () => 0,
    updateMany: async () => ({ count: 0 }),
    deleteMany: async () => ({ count: 0 })
  },
  registrationField: {
    deleteMany: async () => ({ count: 0 })
  },
  registrationFieldValue: {
    deleteMany: async () => ({ count: 0 })
  },
  ticket: {
    deleteMany: async () => ({ count: 0 })
  },
  payment: {
    findMany: async () => [],
    count: async () => 0,
    deleteMany: async () => ({ count: 0 })
  },
  $queryRaw: async () => [],
  $transaction: async (fn) => fn(mockPrisma)
};

require.cache[prismaPath] = {
  id: prismaPath,
  filename: prismaPath,
  loaded: true,
  exports: mockPrisma
};

const app = require('../src/server');
const { hashPassword, verifyPassword, signJwt, verifyJwt } = require('../src/utils/authCrypto');

async function callApi(server, method, path, { token, body } = {}) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('authCrypto: hashes password with scrypt and signs/verifies JWT', () => {
  const hash = hashPassword('supersecret123');
  assert.equal(verifyPassword('supersecret123', hash), true);
  assert.equal(verifyPassword('wrongpass', hash), false);

  const token = signJwt({ sub: '11111111-1111-4111-8111-111111111111', email: 'owner@nitc.ac.in' });
  const decoded = verifyJwt(token);
  assert.equal(decoded.sub, '11111111-1111-4111-8111-111111111111');

  const expired = signJwt({ sub: '11111111-1111-4111-8111-111111111111' }, -10);
  assert.equal(verifyJwt(expired), null);
});

test('Organizer API route enforcement and event/bank invariants', async (t) => {
  resetStore();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());

  const ownerToken = signJwt({ sub: '11111111-1111-4111-8111-111111111111' });
  const editorToken = signJwt({ sub: '22222222-2222-4222-8222-222222222222' });
  const outsiderToken = signJwt({ sub: '33333333-3333-4333-8333-333333333333' });

  const festId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const festEventId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  const standaloneEventId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

  await t.test('Register without OTP and login returns JWT token and sanitized user', async () => {
    const regRes = await callApi(server, 'POST', '/api/organizer/auth/register', {
      body: {
        name: 'New Organizer',
        email: 'neworg@nitc.ac.in',
        password: 'password123',
        organization: 'NIT Calicut',
        phoneNumber: '+91 99999 88888'
      }
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.json.success, true);
    assert.ok(regRes.json.data.token);
    assert.equal(regRes.json.data.user.email, 'neworg@nitc.ac.in');
    assert.equal(regRes.json.data.user.passwordHash, undefined);

    const loginRes = await callApi(server, 'POST', '/api/organizer/auth/login', {
      body: {
        email: 'neworg@nitc.ac.in',
        password: 'password123'
      }
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.json.data.token);
  });

  await t.test('Unauthenticated organizer requests return 401', async () => {
    const res = await callApi(server, 'GET', '/api/organizer/fests');
    assert.equal(res.status, 401);
  });

  await t.test('Editor is blocked (403) from all fest settings, team, orders, attendees, and child-event overview routes', async () => {
    const endpoints = [
      ['GET', `/api/organizer/fests/${festId}`],
      ['PATCH', `/api/organizer/fests/${festId}`, { name: 'Hacked Fest' }],
      ['DELETE', `/api/organizer/fests/${festId}`],
      ['GET', `/api/organizer/fests/${festId}/orders`],
      ['GET', `/api/organizer/fests/${festId}/attendees`],
      ['GET', `/api/organizer/fests/${festId}/members`],
      ['POST', `/api/organizer/fests/${festId}/members`, { email: 'outsider@nitc.ac.in' }],
      ['GET', `/api/organizer/fests/${festId}/events/${festEventId}`],
      ['GET', `/api/organizer/fests/${festId}/events/${festEventId}/orders`],
      ['GET', `/api/organizer/fests/${festId}/events/${festEventId}/attendees`]
    ];

    for (const [method, path, body] of endpoints) {
      const res = await callApi(server, method, path, { token: editorToken, body });
      assert.equal(res.status, 403, `Expected 403 for editor on ${method} ${path}, got ${res.status}`);
    }
  });

  await t.test('Editor CAN list, create, update, and delete events inside assigned fest; bankDetailsId remains null', async () => {
    const listRes = await callApi(server, 'GET', `/api/organizer/fests/${festId}/events`, {
      token: editorToken
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.data.length, 1);

    // Reject bank details on fest event
    const bankAttempt = await callApi(server, 'POST', `/api/organizer/fests/${festId}/events`, {
      token: editorToken,
      body: {
        name: 'Illegal Bank Event',
        bankDetails: {
          accountHolder: 'Test',
          bankName: 'SBI',
          accountNumber: '123',
          ifsc: 'SBIN0001234'
        }
      }
    });
    assert.equal(bankAttempt.status, 400);
    assert.equal(bankAttempt.json.error.code, 'BANK_DETAILS_NOT_ALLOWED');

    const createRes = await callApi(server, 'POST', `/api/organizer/fests/${festId}/events`, {
      token: editorToken,
      body: {
        name: 'Editor Created Hackathon',
        category: 'HACKATHONS',
        ticketPrice: 150,
        capacity: 120,
        status: 'OPEN'
      }
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.json.data.festId, festId);
    assert.equal(createRes.json.data.bankDetailsId, null);
    assert.equal(createRes.json.data.bankDetails, null);

    const createdId = createRes.json.data.id;
    const updateRes = await callApi(
      server,
      'PATCH',
      `/api/organizer/fests/${festId}/events/${createdId}`,
      {
        token: editorToken,
        body: { name: 'Editor Updated Hackathon' }
      }
    );
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.json.data.name, 'Editor Updated Hackathon');

    const deleteRes = await callApi(
      server,
      'DELETE',
      `/api/organizer/fests/${festId}/events/${createdId}`,
      { token: editorToken }
    );
    assert.equal(deleteRes.status, 200);
  });

  await t.test('Outsider is blocked (403) from fest event routes and standalone event routes', async () => {
    const festEventRes = await callApi(server, 'GET', `/api/organizer/fests/${festId}/events`, {
      token: outsiderToken
    });
    assert.equal(festEventRes.status, 403);

    const standaloneRes = await callApi(
      server,
      'GET',
      `/api/organizer/standalone-events/${standaloneEventId}`,
      { token: outsiderToken }
    );
    assert.equal(standaloneRes.status, 403);
  });

  await t.test('Standalone routes reject fest events and enforce festId === null with bankDetails support', async () => {
    const mismatchRes = await callApi(
      server,
      'GET',
      `/api/organizer/standalone-events/${festEventId}`,
      { token: ownerToken }
    );
    assert.equal(mismatchRes.status, 404);

    const createStandalone = await callApi(server, 'POST', '/api/organizer/standalone-events', {
      token: ownerToken,
      body: {
        name: 'Standalone Cloud Bootcamp',
        category: 'WORKSHOPS',
        ticketPrice: 299,
        capacity: 80,
        bankDetails: {
          accountHolder: 'Cloud Club',
          bankName: 'ICICI Bank',
          accountNumber: '1122334455',
          ifsc: 'ICIC0001234'
        }
      }
    });
    assert.equal(createStandalone.status, 201);
    assert.equal(createStandalone.json.data.festId, null);
    assert.ok(createStandalone.json.data.bankDetailsId);
    assert.equal(createStandalone.json.data.bankDetails.bankName, 'ICICI Bank');
  });

  await t.test('CORS allows https://nitic-chi.vercel.app and localhost on API routes while keeping widget public', async () => {
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const vercelPreflight = await fetch(`${baseUrl}/api/organizer/auth/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://nitic-chi.vercel.app',
        'Access-Control-Request-Method': 'POST'
      }
    });
    assert.equal(vercelPreflight.status, 204);
    assert.equal(vercelPreflight.headers.get('access-control-allow-origin'), 'https://nitic-chi.vercel.app');
    assert.equal(vercelPreflight.headers.get('access-control-allow-credentials'), 'true');

    const localRes = await fetch(`${baseUrl}/`, {
      headers: { Origin: 'http://localhost:5173' }
    });
    assert.equal(localRes.status, 200);
    assert.equal(localRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');

    const blockedRes = await fetch(`${baseUrl}/`, {
      headers: { Origin: 'https://unauthorized-site.example.com' }
    });
    assert.equal(blockedRes.headers.get('access-control-allow-origin'), null);

    const widgetRes = await fetch(`${baseUrl}/widget/widget.js`, {
      headers: { Origin: 'https://external-fest.example.com' }
    });
    assert.equal(widgetRes.status, 200);
    assert.equal(widgetRes.headers.get('access-control-allow-origin'), '*');
  });
});
