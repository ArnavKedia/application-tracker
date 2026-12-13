// Run with: npm test   (MongoDB must be running locally)
// These tests start the real Express app, talk to it over HTTP and check the
// real database. They use a separate "-test" database, never your normal data.
import 'dotenv/config';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, beforeEach, describe, it } from 'node:test';
import { connectDB, disconnectDB } from '../config/db.js';
import app from '../app.js';
import Application from '../models/Application.js';

const TEST_URI =
  process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/application-tracker-test';

let server;
let baseUrl;

// "YYYY-MM-DD" for today plus/minus some days (UTC, like the API stores dates).
function dateOffset(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function validApplication(overrides = {}) {
  return {
    company: 'Zoho',
    role: 'Software Developer Intern',
    status: 'Applied',
    appliedDate: dateOffset(-1),
    deadline: dateOffset(5),
    link: 'https://example.com/careers',
    notes: 'Referral from a senior',
    ...overrides,
  };
}

async function api(method, path, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

before(async () => {
  if (!/test/i.test(TEST_URI)) {
    throw new Error('MONGO_URI_TEST must contain "test" so real data is never deleted.');
  }
  await connectDB(TEST_URI);
  server = app.listen(0); // port 0 = pick any free port
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  await Application.deleteMany({});
});

after(async () => {
  await Application.deleteMany({});
  await disconnectDB();
  server.closeAllConnections?.();
  server.close();
});

describe('health and unknown routes', () => {
  it('GET /api/health reports the database connection', async () => {
    const res = await api('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.database, 'connected');
  });

  it('returns a JSON 404 for an unknown route', async () => {
    const res = await api('GET', '/api/nothing-here');
    assert.equal(res.status, 404);
    assert.match(res.body.message, /not found/i);
  });

  it('returns 400 for a malformed JSON body', async () => {
    const res = await api('POST', '/api/applications', '{ this is not json');
    assert.equal(res.status, 400);
    assert.match(res.body.message, /json/i);
  });
});

describe('POST /api/applications', () => {
  it('creates an application, trims text and saves it to the database', async () => {
    const res = await api('POST', '/api/applications', validApplication({ company: '  Zoho  ' }));
    assert.equal(res.status, 201);
    assert.equal(res.body.company, 'Zoho');

    const saved = await Application.findById(res.body._id);
    assert.ok(saved, 'document should exist in MongoDB');
    assert.equal(saved.company, 'Zoho');
    assert.equal(saved.status, 'Applied');
  });

  it('defaults the status to Applied', async () => {
    const res = await api('POST', '/api/applications', { company: 'Juspay', role: 'Intern' });
    assert.equal(res.status, 201);
    assert.equal(res.body.status, 'Applied');
  });

  it('rejects a missing company', async () => {
    const res = await api('POST', '/api/applications', validApplication({ company: '' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.company);
  });

  it('rejects an unknown status', async () => {
    const res = await api('POST', '/api/applications', validApplication({ status: 'Ghosted' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.status);
  });

  it('rejects a deadline in the past', async () => {
    const res = await api('POST', '/api/applications', validApplication({ deadline: dateOffset(-5) }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.deadline);
  });

  it('rejects an applied date in the future', async () => {
    const res = await api('POST', '/api/applications', validApplication({ appliedDate: dateOffset(5) }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.appliedDate);
  });

  it('rejects an invalid link', async () => {
    const res = await api('POST', '/api/applications', validApplication({ link: 'not-a-url' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.link);
  });

  it('rejects an invalid date value', async () => {
    const res = await api('POST', '/api/applications', validApplication({ deadline: 'abc' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.deadline);
  });

  it('rejects notes longer than 500 characters', async () => {
    const res = await api('POST', '/api/applications', validApplication({ notes: 'x'.repeat(501) }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.notes);
  });

  it('ignores fields that are not editable', async () => {
    const res = await api('POST', '/api/applications', {
      ...validApplication(),
      _id: '64b7f0c2a1b2c3d4e5f60718',
      createdAt: '2000-01-01',
    });
    assert.equal(res.status, 201);
    assert.notEqual(res.body._id, '64b7f0c2a1b2c3d4e5f60718');
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await Application.create([
      { company: 'Zoho', role: 'SDE Intern', status: 'Applied', createdAt: new Date('2026-01-01') },
      { company: 'Razorpay', role: 'Backend Intern', status: 'Interview', createdAt: new Date('2026-01-02') },
      { company: 'Zoho Cloud', role: 'QA Intern', status: 'Rejected', createdAt: new Date('2026-01-03') },
    ]);
  });

  it('returns all applications, newest first', async () => {
    const res = await api('GET', '/api/applications');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.map((a) => a.company), ['Zoho Cloud', 'Razorpay', 'Zoho']);
  });

  it('filters by status', async () => {
    const res = await api('GET', '/api/applications?status=Interview');
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].company, 'Razorpay');
  });

  it('searches company names, ignoring case', async () => {
    const res = await api('GET', '/api/applications?search=zoho');
    assert.equal(res.body.length, 2);
  });

  it('combines status and search', async () => {
    const res = await api('GET', '/api/applications?status=Rejected&search=zoho');
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].company, 'Zoho Cloud');
  });

  it('treats special characters in search as plain text', async () => {
    const res = await api('GET', '/api/applications?search=(');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('rejects an invalid status filter', async () => {
    const res = await api('GET', '/api/applications?status=Ghosted');
    assert.equal(res.status, 400);
  });
});

describe('GET /api/applications/stats', () => {
  it('counts applications per status (and is not mistaken for an id)', async () => {
    await Application.create([
      { company: 'A', role: 'R', status: 'Applied' },
      { company: 'B', role: 'R', status: 'Applied' },
      { company: 'C', role: 'R', status: 'Offer' },
    ]);
    const res = await api('GET', '/api/applications/stats');
    assert.equal(res.status, 200);
    const counts = Object.fromEntries(res.body.map((row) => [row._id, row.count]));
    assert.deepEqual(counts, { Applied: 2, Offer: 1 });
  });

  it('returns an empty array when there is no data', async () => {
    const res = await api('GET', '/api/applications/stats');
    assert.deepEqual(res.body, []);
  });
});

describe('GET /api/applications/:id', () => {
  it('returns one application', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern' });
    const res = await api('GET', `/api/applications/${created._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.company, 'Zoho');
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await api('GET', '/api/applications/64b7f0c2a1b2c3d4e5f60718');
    assert.equal(res.status, 404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await api('GET', '/api/applications/abc');
    assert.equal(res.status, 400);
  });
});

describe('PUT /api/applications/:id', () => {
  it('updates only the fields that were sent', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern', notes: 'keep me' });
    const res = await api('PUT', `/api/applications/${created._id}`, { status: 'Interview' });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'Interview');
    assert.equal(res.body.company, 'Zoho');

    const saved = await Application.findById(created._id);
    assert.equal(saved.status, 'Interview');
    assert.equal(saved.notes, 'keep me');
  });

  it('clears a deadline when null is sent', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern', deadline: new Date() });
    const res = await api('PUT', `/api/applications/${created._id}`, { deadline: null });
    assert.equal(res.status, 200);
    assert.equal(res.body.deadline, null);
  });

  it('rejects an invalid status', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern' });
    const res = await api('PUT', `/api/applications/${created._id}`, { status: 'Ghosted' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.status);
  });

  it('rejects an empty body', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern' });
    const res = await api('PUT', `/api/applications/${created._id}`, {});
    assert.equal(res.status, 400);
  });

  it('allows editing other fields when the existing deadline is already in the past', async () => {
    const created = await Application.create({
      company: 'Zoho',
      role: 'Intern',
      deadline: new Date(`${dateOffset(-10)}T00:00:00.000Z`),
    });
    const same = await api('PUT', `/api/applications/${created._id}`, {
      deadline: dateOffset(-10),
      notes: 'Updated notes',
    });
    assert.equal(same.status, 200);

    const changed = await api('PUT', `/api/applications/${created._id}`, { deadline: dateOffset(-8) });
    assert.equal(changed.status, 400);
    assert.ok(changed.body.errors.deadline);
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await api('PUT', '/api/applications/64b7f0c2a1b2c3d4e5f60718', { status: 'OA' });
    assert.equal(res.status, 404);
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes the application from the database', async () => {
    const created = await Application.create({ company: 'Zoho', role: 'Intern' });
    const res = await api('DELETE', `/api/applications/${created._id}`);
    assert.equal(res.status, 200);
    assert.equal(await Application.findById(created._id), null);

    const again = await api('DELETE', `/api/applications/${created._id}`);
    assert.equal(again.status, 404);
  });
});
