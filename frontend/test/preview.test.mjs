import test from 'node:test';
import assert from 'node:assert';
import { preview } from 'vite';

test('Vite preview server starts and serves index.html', async () => {
  const previewServer = await preview({
    preview: { port: 4173, host: 'localhost' },
  });

  try {
    const res = await fetch('http://localhost:4173/');
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('<title>WebCheck — Website Quality Auditor</title>'));
    assert.ok(html.includes('id="root"'));
  } finally {
    await previewServer.close();
  }
});
