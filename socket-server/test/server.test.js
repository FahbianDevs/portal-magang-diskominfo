const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, test } = require('node:test');
const { io: createSocket } = require('socket.io-client');

let apiServer;
let socketServer;
let socketIo;
let socketUrl;

const listen = (server) =>
  new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server.address()));
  });

const connect = async (token) => {
  const client = createSocket(socketUrl, {
    auth: token ? { token } : {},
    transports: ['websocket'],
    reconnection: false,
  });

  await new Promise((resolve, reject) => {
    client.once('connect', resolve);
    client.once('connect_error', reject);
  });

  return client;
};

const nextEvent = (client, event) =>
  new Promise((resolve) => client.once(event, resolve));

before(async () => {
  apiServer = http.createServer((request, response) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    const users = {
      'admin-token': { id: 7, role: 'admin', email: 'admin@example.test' },
      'applicant-token': { id: 42, role: 'user', email: 'applicant@example.test' },
    };
    const user = users[token];

    response.writeHead(user ? 200 : 401, { 'content-type': 'application/json' });
    response.end(JSON.stringify(user ? { data: user } : { message: 'Unauthenticated' }));
  });

  const apiAddress = await listen(apiServer);
  process.env.LARAVEL_API_URL = `http://127.0.0.1:${apiAddress.port}`;
  process.env.SOCKET_INTERNAL_SECRET = 'test-internal-secret';

  ({ io: socketIo, server: socketServer } = require('../src/server'));
  const socketAddress = await listen(socketServer);
  socketUrl = `http://127.0.0.1:${socketAddress.port}`;
});

after(async () => {
  if (socketIo) {
    await new Promise((resolve) => socketIo.close(resolve));
  }

  if (apiServer) {
    await new Promise((resolve) => apiServer.close(resolve));
  }
});

test('internal emit requires the configured secret', async () => {
  const response = await fetch(`${socketUrl}/emit`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      event: 'application:updated',
      room: 'admin',
      data: { id: 9 },
    }),
  });

  assert.equal(response.status, 401);
});

test('application updates fan out only to the applicant and admin rooms with the original payload', async () => {
  const admin = await connect('admin-token');
  const applicant = await connect('applicant-token');
  const guest = await connect();
  const payload = { id: 9, user_id: 42, status: 'selesai' };
  let guestEventCount = 0;
  guest.on('application:updated', () => {
    guestEventCount += 1;
  });

  try {
    const adminEvent = nextEvent(admin, 'application:updated');
    const applicantEvent = nextEvent(applicant, 'application:updated');
    const response = await fetch(`${socketUrl}/emit`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-internal-secret': 'test-internal-secret',
      },
      body: JSON.stringify({
        event: 'application:updated',
        room: ['admin', 'user:42'],
        data: payload,
      }),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await adminEvent, payload);
    assert.deepEqual(await applicantEvent, payload);
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(guestEventCount, 0);
  } finally {
    admin.disconnect();
    applicant.disconnect();
    guest.disconnect();
  }
});

test('array rooms emit once to clients that belong to multiple rooms', async () => {
  const admin = await connect('admin-token');
  const guest = await connect();
  let adminEventCount = 0;
  let guestEventCount = 0;
  admin.on('quota:updated', () => {
    adminEventCount += 1;
  });
  guest.on('quota:updated', () => {
    guestEventCount += 1;
  });

  try {
    const response = await fetch(`${socketUrl}/emit`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-internal-secret': 'test-internal-secret',
      },
      body: JSON.stringify({
        event: 'quota:updated',
        room: ['public', 'admin'],
        data: { id: 12, sisa_kuota: 4 },
      }),
    });

    assert.equal(response.status, 200);
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(adminEventCount, 1);
    assert.equal(guestEventCount, 1);
  } finally {
    admin.disconnect();
    guest.disconnect();
  }
});
