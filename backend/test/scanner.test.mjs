import test from 'node:test';
import assert from 'node:assert';
import { runScan } from '../dist/services/scanner.js';
import { getScanById } from '../dist/db/database.js';

test('End-to-End Scanner: runs full audit on example.com with Playwright, axe-core, SEO, and SQLite', async () => {
  const result = await runScan('https://example.com');

  assert.ok(result);
  assert.strictEqual(result.status, 'completed');
  assert.ok(result.id);
  assert.ok(result.url.includes('example.com'));
  assert.ok(typeof result.scores.overall === 'number');
  assert.ok(result.scores.overall > 0);
  assert.ok(result.scores.rating);

  // Link audit check
  assert.ok(result.brokenLinks.totalChecked >= 1);
  assert.strictEqual(result.brokenLinks.brokenCount, 0);

  // SEO check
  assert.ok(result.seo.title.status === 'ok' || result.seo.title.status === 'warning');
  assert.strictEqual(result.seo.title.value, 'Example Domain');

  // Performance check
  assert.ok(result.performance.score > 0);
  assert.ok(result.performance.firstContentfulPaintMs >= 0);

  // Accessibility check
  assert.ok(result.accessibility.notice.includes('axe-core'));

  // Database verification
  const saved = await getScanById(result.id);
  assert.ok(saved);
  assert.strictEqual(saved.id, result.id);
  assert.strictEqual(saved.scores.overall, result.scores.overall);
});
