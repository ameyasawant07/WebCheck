import test from 'node:test';
import assert from 'node:assert';
import initSqlJs from 'sql.js';

test('sql.js initializes and executes queries', async () => {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run('CREATE TABLE scans (id TEXT PRIMARY KEY, url TEXT, score INTEGER);');
  db.run('INSERT INTO scans VALUES (?, ?, ?);', ['scan-1', 'https://example.com', 95]);
  const res = db.exec('SELECT * FROM scans WHERE id = "scan-1"');
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].values[0][1], 'https://example.com');
  assert.strictEqual(res[0].values[0][2], 95);
  db.close();
});
