/**
 * Verifier passes + gate check-in: HTTP-level tests with a stubbed
 * verifierService and a minimal mocked Prisma (no database needed).
 */

const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-verifier-secret-key';
process.env.NODE_ENV = 'test';

const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_USER_ID = '33333333-3333-4333-8333-333333333333';
const FEST_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PASS_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const users = [
  { id: OWNER_ID, name: 'Owner', email: 'owner@nitc.ac.in' },
  { id: OTHER_USER_ID, name: 'Outsider', email: 'outsider@nitc.ac.in' }
];
const fests = [{ id: FEST_ID, ownerId: OWNER_ID, name: 'Ragam 27', endDate: null, bankDetails: null }];

const mockPrisma = {
  user: { findUnique: async ({ where }) => users.find((u) => u.id === where.id) || null },
  fest: { findUnique: async ({ where }) => fests.find((f) => f.id === where.id) || null },
  festMember: { findUnique: async () => null }
};

const state = { pass: null, created: [], checkInResult: null, lastCheckIn: null };

function makePass(overrides = {}) {
  return {
    id: PASS_ID,
    festId: FEST_ID,
    eventId: null,
    label: 'Gate 1',
    codeHash: 'unused',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    revokedAt: null,
    lastUsedAt: null,
    createdAt: new Date(),
    fest: { id: FEST_ID, name: 'Ragam 27' },
    event: null,
    ...overrides
  };
}

const stubVerifierService = {
  async createVerifierPass(input) {
    state.created.push(input);
    return makePass({ ...input, id: PASS_ID });
  },
  async listVerifierPasses() {
    return [{ ...makePass(), checkInsCount: 3 }];
  },
  async revokeVerifierPass({ passId }) {
    return passId === PASS_ID ? makePass({ revokedAt: new Date() }) : null;
  },
  async findPassByCodeHash(codeHash) {
    return state.pass && state.pass.codeHash === codeHash ? state.pass : null;
  },
  async getPassById(id) {
    return state.pass && state.pass.id === id ? state.pass : null;
  },
  async checkInTicket(input) {
    state.lastCheckIn = input;
    return state.checkInResult;
  }
};

function stubModule(relPath, exports) {
  const resolved = require.resolve(relPath);
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports };
}

stubModule('../src/db/prisma', mockPrisma);
stubModule('../src/services/verifierService', stubVerifierService);

const app = require('../src/server');
const { signJwt } = require('../src/utils/authCrypto');
const { hashVerifierCode, generateVerifierCode, normalizeVerifierCode } = require('../src/utils/verifierCode');

async function withServer(fn) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    await fn(async (method, path, { token, body } = {}) => {
      const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
      return { status: res.status, json: await res.json() };
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const ownerToken = signJwt({ sub: OWNER_ID, email: 'owner@nitc.ac.in' });
const outsiderToken = signJwt({ sub: OTHER_USER_ID, email: 'outsider@nitc.ac.in' });

// ---------------------------------------------------------------------------
// Code helpers
// ---------------------------------------------------------------------------

test('verifierCode: generates readable codes and hashes them case/format-insensitively', () => {
  const code = generateVerifierCode();
  assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.doesNotMatch(code, /[01ILO]/);
  assert.equal(normalizeVerifierCode(` ${code.toLowerCase().replace(/-/g, ' ')} `), code.replace(/-/g, ''));
  assert.equal(hashVerifierCode(code.toLowerCase()), hashVerifierCode(code));
  assert.notEqual(generateVerifierCode(), code);
});

// ---------------------------------------------------------------------------
// Owner: pass management
// ---------------------------------------------------------------------------

test('owner can create, list and revoke verifier passes; others cannot', async () => {
  await withServer(async (call) => {
    const created = await call('POST', `/api/organizer/fests/${FEST_ID}/verifier-passes`, {
      token: ownerToken,
      body: { label: '  Gate 2 - Morning  ' }
    });
    assert.equal(created.status, 201);
    assert.match(created.json.data.code, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    assert.equal(created.json.data.status, 'ACTIVE');

    const stored = state.created.at(-1);
    assert.equal(stored.label, 'Gate 2 - Morning');
    assert.equal(stored.festId, FEST_ID);
    assert.equal(stored.eventId, null);
    assert.equal(stored.createdById, OWNER_ID);
    assert.equal(stored.codeHash, hashVerifierCode(created.json.data.code), 'only the hash is stored');
    assert.ok(stored.expiresAt > new Date(), 'default expiry is in the future');

    const badLabel = await call('POST', `/api/organizer/fests/${FEST_ID}/verifier-passes`, {
      token: ownerToken,
      body: { label: '' }
    });
    assert.equal(badLabel.status, 400);

    const pastExpiry = await call('POST', `/api/organizer/fests/${FEST_ID}/verifier-passes`, {
      token: ownerToken,
      body: { label: 'Gate 3', expiresAt: '2020-01-01T00:00:00Z' }
    });
    assert.equal(pastExpiry.status, 400);

    const listed = await call('GET', `/api/organizer/fests/${FEST_ID}/verifier-passes`, { token: ownerToken });
    assert.equal(listed.status, 200);
    assert.equal(listed.json.data[0].checkInsCount, 3);
    assert.equal(listed.json.data[0].code, undefined, 'codes are never listed');
    assert.equal(listed.json.data[0].codeHash, undefined, 'hashes are never listed');

    const revoked = await call('POST', `/api/organizer/fests/${FEST_ID}/verifier-passes/${PASS_ID}/revoke`, {
      token: ownerToken
    });
    assert.equal(revoked.status, 200);
    assert.equal(revoked.json.data.status, 'REVOKED');

    const missing = await call(
      'POST',
      `/api/organizer/fests/${FEST_ID}/verifier-passes/eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee/revoke`,
      { token: ownerToken }
    );
    assert.equal(missing.status, 404);

    const outsider = await call('GET', `/api/organizer/fests/${FEST_ID}/verifier-passes`, { token: outsiderToken });
    assert.equal(outsider.status, 403);
  });
});

// ---------------------------------------------------------------------------
// Volunteer: session
// ---------------------------------------------------------------------------

test('verifier session: accepts an active code in any format, rejects bad/revoked/expired ones', async () => {
  const code = 'K7QM-2XPA-9RTD';
  await withServer(async (call) => {
    state.pass = makePass({ codeHash: hashVerifierCode(code) });

    const malformed = await call('POST', '/api/verifier/session', { body: { code: 'ABC' } });
    assert.equal(malformed.status, 400);

    const unknown = await call('POST', '/api/verifier/session', { body: { code: 'AAAA-BBBB-CCCC' } });
    assert.equal(unknown.status, 401);
    assert.equal(unknown.json.error.code, 'VERIFIER_PASS_INVALID');

    const ok = await call('POST', '/api/verifier/session', { body: { code: 'k7qm 2xpa 9rtd' } });
    assert.equal(ok.status, 200);
    assert.ok(ok.json.data.token);
    assert.deepEqual(ok.json.data.pass.scope, { type: 'FEST', id: FEST_ID, name: 'Ragam 27' });
    assert.ok(new Date(ok.json.data.expiresAt) <= state.pass.expiresAt, 'session never outlives the pass');

    const me = await call('GET', '/api/verifier/me', { token: ok.json.data.token });
    assert.equal(me.status, 200);
    assert.equal(me.json.data.pass.label, 'Gate 1');

    state.pass = makePass({ codeHash: hashVerifierCode(code), revokedAt: new Date() });
    const revoked = await call('POST', '/api/verifier/session', { body: { code } });
    assert.equal(revoked.status, 401);
    assert.equal(revoked.json.error.code, 'VERIFIER_PASS_REVOKED');

    state.pass = makePass({ codeHash: hashVerifierCode(code), expiresAt: new Date(Date.now() - 1000) });
    const expired = await call('POST', '/api/verifier/session', { body: { code } });
    assert.equal(expired.status, 401);
    assert.equal(expired.json.error.code, 'VERIFIER_PASS_EXPIRED');
  });
});

test('verifier and organizer tokens cannot be swapped', async () => {
  await withServer(async (call) => {
    state.pass = makePass();
    const verifierToken = signJwt({ sub: PASS_ID, typ: 'verifier' });

    const onOrganizerApi = await call('GET', '/api/organizer/auth/me', { token: verifierToken });
    assert.equal(onOrganizerApi.status, 401);

    const onVerifierApi = await call('GET', '/api/verifier/me', { token: ownerToken });
    assert.equal(onVerifierApi.status, 401);
  });
});

// ---------------------------------------------------------------------------
// Volunteer: check-in
// ---------------------------------------------------------------------------

test('check-in maps each service outcome to the right response', async () => {
  await withServer(async (call) => {
    state.pass = makePass();
    const token = signJwt({ sub: PASS_ID, typ: 'verifier' });
    const attendee = { name: 'Clark Kent', email: 'clark@dailyplanet.com' };
    const event = { id: 'evt-1', name: 'Pro Night' };
    const checkedInAt = new Date('2026-12-20T10:00:00Z');

    const missing = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: '   ' } });
    assert.equal(missing.status, 400);

    state.checkInResult = {
      outcome: 'CHECKED_IN',
      ticket: { id: 't1', checkedInAt, checkedInByLabel: 'Gate 1' },
      attendee,
      event
    };
    const admitted = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: '  abc123  ' } });
    assert.equal(admitted.status, 200);
    assert.equal(admitted.json.data.outcome, 'CHECKED_IN');
    assert.equal(admitted.json.data.attendee.name, 'Clark Kent');
    assert.equal(admitted.json.data.attendee.email, undefined, 'volunteers do not see attendee emails');
    assert.equal(state.lastCheckIn.qrToken, 'abc123');

    // Ticket QRs print hex tokens in capitals; the API looks them up in lowercase.
    {
      const upper = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'ABC123' } });
      assert.equal(upper.status, 200);
      assert.equal(state.lastCheckIn.qrToken, 'abc123');
    }
    assert.equal(state.lastCheckIn.pass.id, PASS_ID);

    state.checkInResult = {
      outcome: 'ALREADY_CHECKED_IN',
      ticket: { id: 't1', checkedInAt, checkedInByLabel: 'Gate 4' },
      attendee,
      event
    };
    const reused = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'abc123' } });
    assert.equal(reused.status, 409);
    assert.equal(reused.json.error.code, 'ALREADY_CHECKED_IN');
    assert.equal(reused.json.error.details.checkedInBy, 'Gate 4');
    assert.equal(reused.json.error.details.attendee.name, 'Clark Kent');

    state.checkInResult = { outcome: 'NOT_CONFIRMED', attendee, event };
    const pending = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'abc123' } });
    assert.equal(pending.status, 422);

    state.checkInResult = { outcome: 'WRONG_SCOPE' };
    const otherFest = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'abc123' } });
    assert.equal(otherFest.status, 403);
    assert.equal(otherFest.json.error.details, undefined, 'no attendee details for other fests');

    state.checkInResult = { outcome: 'TICKET_NOT_FOUND' };
    const unknown = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'nope' } });
    assert.equal(unknown.status, 404);

    // Revoking in the dashboard cuts off an already signed-in scanner on its next scan.
    state.pass = makePass({ revokedAt: new Date() });
    const afterRevoke = await call('POST', '/api/verifier/check-in', { token, body: { qrToken: 'abc123' } });
    assert.equal(afterRevoke.status, 401);
    assert.equal(afterRevoke.json.error.code, 'VERIFIER_PASS_REVOKED');
  });
});
