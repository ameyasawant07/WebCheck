import test from 'node:test';
import assert from 'node:assert';
import { createApp } from '../dist/app.js';

test('GET /api/health returns 200 and ok status', async () => {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 5000;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.status, 'ok');
    assert.strictEqual(body.service, 'WebCheck Backend API');
    assert.strictEqual(typeof body.uptime, 'number');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
