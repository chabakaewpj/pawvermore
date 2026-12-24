// End-to-end API tests against a real MongoDB, including a server restart.
// Uses a throw-away database that is dropped before and after the run.
//   npm test                                   (local MongoDB)
//   MONGODB_URI_TEST="mongodb+srv://..." npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/pawvermore_test';
const port = 3999;
const password = crypto.randomBytes(12).toString('hex'); // admin, generated per run
const userPassword = crypto.randomBytes(12).toString('hex');
const env = {
  ...process.env,
  PORT: String(port),
  MONGODB_URI: uri,
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  ADMIN_EMAIL: 'admin@test.local',
  ADMIN_PASSWORD: password,
};
const root = path.join(__dirname, '..');
let server;

async function dropDatabase() {
  const connection = await mongoose.createConnection(uri).asPromise();
  assert.match(connection.name, /test/i, 'refusing to drop a database without "test" in its name');
  await connection.dropDatabase();
  await connection.close();
}

const run = (file) =>
  new Promise((resolve, reject) => {
    spawn(process.execPath, [file], { cwd: root, env, stdio: 'ignore' })
      .on('exit', (code) => (code ? reject(new Error(`${file} exited ${code}`)) : resolve()));
  });

async function start() {
  server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`http://localhost:${port}/api/health`)).ok) return;
    } catch { /* not listening yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Server did not start');
}

async function stop() {
  if (!server) return;
  const exited = new Promise((r) => server.once('exit', r));
  server.kill();
  await exited;
  server = null;
}

async function call(method, url, { token, body } = {}) {
  const res = await fetch(`http://localhost:${port}${url}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const petData = {
  name: 'Test Pet', type: 'Dog', breed: 'Mixed', age: 2, gender: 'Male', status: 'Available',
  health: 'Good', vaccine: 'Done', desc: 'A test pet', image: 'https://example.com/a.jpg',
};
let admin, alice, bob, petId;

const register = async (name) => {
  const res = await call('POST', '/api/auth/register', {
    body: { name, email: `${name}@test.local`, phone: '0812345678', password: userPassword, role: 'admin' },
  });
  assert.equal(res.status, 201);
  return { token: res.body.token, ...res.body.user };
};

before(async () => {
  await dropDatabase();
  await run('scripts/seed.js');
  await start();
});

after(async () => {
  await stop();
  await dropDatabase();
});

test('seed loads 20 pets and serves all pages', async () => {
  assert.equal((await call('GET', '/api/pets')).body.length, 20);
  for (const p of ['', 'pets.html', 'tracking.html', 'profile.html', 'contact.html', 'admin.html']) {
    assert.equal((await fetch(`http://localhost:${port}/${p}`)).status, 200, p);
  }
});

test('login and registration', async () => {
  const res = await call('POST', '/api/auth/login', { body: { email: 'admin@test.local', password } });
  assert.equal(res.status, 200);
  assert.equal(res.body.user.passwordHash, undefined);
  admin = { token: res.body.token, ...res.body.user };
  alice = await register('alice');
  bob = await register('bob');
  assert.equal(alice.role, 'customer', 'role in req.body must be ignored');
  const dup = await call('POST', '/api/auth/register', { body: { name: 'x', email: 'ALICE@test.local', phone: '0812345678', password: userPassword } });
  assert.equal(dup.status, 409);
  const bad = await call('POST', '/api/auth/login', { body: { email: 'alice@test.local', password: 'wrong' } });
  assert.equal(bad.status, 401);
  const injection = await call('POST', '/api/auth/login', { body: { email: { $ne: null }, password: 'x' } });
  assert.equal(injection.status, 400);
});

test('access control', async () => {
  assert.equal((await call('POST', '/api/pets', { body: petData })).status, 401);
  assert.equal((await call('POST', '/api/pets', { body: petData, token: alice.token })).status, 403);
  for (const url of ['/api/users', '/api/messages', '/api/logs', '/api/followups']) {
    assert.equal((await call('GET', url, { token: alice.token })).status, 403, url);
  }
  assert.equal((await call('GET', '/api/auth/me', { token: 'forged.token.value' })).status, 401);
});

test('pet CRUD with validation and errors', async () => {
  const created = await call('POST', '/api/pets', { body: petData, token: admin.token });
  assert.equal(created.status, 201);
  petId = created.body.id;
  const updated = await call('PUT', `/api/pets/${petId}`, { body: { name: 'Renamed' }, token: admin.token });
  assert.equal(updated.body.name, 'Renamed');
  assert.equal((await call('GET', `/api/pets/${petId}`)).body.name, 'Renamed');
  assert.equal((await call('POST', '/api/pets', { body: { name: 'x' }, token: admin.token })).status, 400);
  assert.equal((await call('PUT', `/api/pets/${petId}`, { body: { image: 'javascript:alert(1)' }, token: admin.token })).status, 400);
  assert.equal((await call('GET', '/api/pets/not-an-id')).status, 400);
  assert.equal((await call('GET', '/api/pets/000000000000000000000000')).status, 404);
  assert.equal((await call('GET', '/api/nothing')).status, 404);
});

test('adoption application workflow', async () => {
  const body = { petId, housing: 'House', reason: 'Love dogs' };
  const results = await Promise.all([alice, bob].map((u) => call('POST', '/api/applications', { body, token: u.token })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409], 'only one of two simultaneous requests wins');
  const winner = results[0].status === 201 ? alice : bob;
  const loser = winner === alice ? bob : alice;
  const id = results.find((r) => r.status === 201).body.id;

  assert.equal((await call('GET', `/api/applications/${id}`, { token: loser.token })).status, 404);
  assert.equal((await call('PUT', `/api/applications/${id}`, { body: { reason: 'New reason' }, token: winner.token })).status, 200);
  assert.equal((await call('PUT', `/api/applications/${id}`, { body: { status: 'Approved' }, token: winner.token })).status, 403);
  assert.equal((await call('PUT', `/api/pets/${petId}`, { body: { status: 'Available' }, token: admin.token })).status, 409);
  assert.equal((await call('DELETE', `/api/applications/${id}`, { token: winner.token })).status, 200);
  assert.equal((await call('GET', `/api/pets/${petId}`)).body.status, 'Available');

  const again = await call('POST', '/api/applications', { body, token: alice.token });
  const approved = await call('PUT', `/api/applications/${again.body.id}`, { body: { status: 'Approved' }, token: admin.token });
  assert.equal(approved.body.status, 'Approved');
  assert.equal((await call('GET', `/api/pets/${petId}`)).body.status, 'Adopted');
  assert.equal((await call('GET', '/api/applications/mine', { token: alice.token })).body.length, 1);
});

test('follow-ups and messages CRUD', async () => {
  const token = admin.token;
  const f = await call('POST', '/api/followups', { body: { petId, note: 'Doing well' }, token });
  assert.equal(f.status, 201);
  assert.equal((await call('PUT', `/api/followups/${f.body.id}`, { body: { note: 'Great' }, token })).body.note, 'Great');
  assert.equal((await call('DELETE', `/api/followups/${f.body.id}`, { token })).status, 200);

  const m = await call('POST', '/api/messages', { body: { name: 'N', email: 'n@test.local', subject: 'S', message: 'Hi' } });
  assert.equal(m.status, 201);
  assert.equal((await call('GET', `/api/messages/${m.body.id}`, { token })).body.message, 'Hi');
  assert.equal((await call('PUT', `/api/messages/${m.body.id}`, { body: { subject: 'S2' }, token })).body.subject, 'S2');
  assert.equal((await call('DELETE', `/api/messages/${m.body.id}`, { token })).status, 200);
});

test('profile, roles and user deletion', async () => {
  const me = await call('PUT', '/api/auth/me', { body: { address: 'Bangkok', role: 'admin' }, token: alice.token });
  assert.equal(me.body.address, 'Bangkok');
  assert.equal(me.body.role, 'customer');

  const role = (user, value, token) => call('PUT', `/api/users/${user.id}`, { body: { role: value }, token });
  assert.equal((await role(bob, 'staff', admin.token)).body.role, 'staff');
  assert.equal((await role(bob, 'admin', bob.token)).status, 403, 'staff cannot change roles');
  assert.equal((await role(admin, 'customer', admin.token)).status, 409);

  const pet = await call('POST', '/api/pets', { body: petData, token: admin.token });
  await call('POST', '/api/applications', { body: { petId: pet.body.id, housing: 'Condo', reason: 'x' }, token: alice.token });
  assert.equal((await call('DELETE', `/api/users/${alice.id}`, { token: admin.token })).status, 200);
  assert.equal((await call('GET', `/api/pets/${pet.body.id}`)).body.status, 'Available', 'pending pet is released');
  assert.equal((await call('GET', '/api/auth/me', { token: alice.token })).status, 401);
  assert.equal((await call('DELETE', `/api/pets/${pet.body.id}`, { token: admin.token })).status, 200);
});

test('data survives a server restart', async () => {
  const before = (await call('GET', '/api/pets')).body;
  await stop();
  await start();
  const afterRestart = (await call('GET', '/api/pets')).body;
  assert.deepEqual(afterRestart, before);
  assert.equal((await call('GET', `/api/pets/${petId}`)).body.name, 'Renamed');
});
