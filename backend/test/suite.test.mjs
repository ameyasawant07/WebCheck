import test from 'node:test';
import assert from 'node:assert';
import { validateTargetUrl } from '../dist/services/security.js';
import { auditLinks } from '../dist/services/linkAuditor.js';
import { auditImages } from '../dist/services/imageAuditor.js';
import { calculateHealthScores } from '../dist/services/scoringEngine.js';
import { saveScan, getScans, getScanById, deleteScan, clearAllScans, compareScans } from '../dist/db/database.js';
import { generateJsonReport, generateCsvReport } from '../dist/services/reportGenerator.js';

test('Security & SSRF: blocks private IP ranges and localhost', () => {
  // Localhost blocks
  assert.strictEqual(validateTargetUrl('http://localhost:3000').valid, false);
  assert.strictEqual(validateTargetUrl('https://127.0.0.1').valid, false);
  assert.strictEqual(validateTargetUrl('http://0.0.0.0').valid, false);
  assert.strictEqual(validateTargetUrl('http://app.internal').valid, false);

  // Private RFC 1918 blocks
  assert.strictEqual(validateTargetUrl('http://192.168.1.1').valid, false);
  assert.strictEqual(validateTargetUrl('http://10.0.0.50').valid, false);
  assert.strictEqual(validateTargetUrl('http://172.16.0.1').valid, false);
  assert.strictEqual(validateTargetUrl('http://169.254.169.254').valid, false); // AWS/cloud metadata

  // Protocol blocks
  assert.strictEqual(validateTargetUrl('file:///etc/passwd').valid, false);
  assert.strictEqual(validateTargetUrl('javascript:alert(1)').valid, false);
  assert.strictEqual(validateTargetUrl('ftp://example.com').valid, false);

  // Valid public URLs
  const validHttps = validateTargetUrl('https://example.com');
  assert.strictEqual(validHttps.valid, true);
  assert.strictEqual(validHttps.normalizedUrl, 'https://example.com/');

  const validNoProto = validateTargetUrl('example.com/test');
  assert.strictEqual(validNoProto.valid, true);
  assert.strictEqual(validNoProto.normalizedUrl, 'https://example.com/test');
});

test('Image Auditor: identifies missing and empty alt tags', () => {
  const sampleImages = [
    { src: '/img1.png', alt: null, hasAlt: false },
    { src: '/img2.png', alt: '', hasAlt: true },
    { src: '/img3.png', alt: 'A beautiful mountain landscape', hasAlt: true },
    { src: '/img4.png', alt: '', hasAlt: true, role: 'presentation' }, // decorative
  ];

  const result = auditImages(sampleImages, 'https://example.com');
  assert.strictEqual(result.totalImages, 4);
  assert.strictEqual(result.missingAltCount, 1);
  assert.strictEqual(result.emptyAltCount, 1);
  assert.strictEqual(result.problematicCount, 2);
  assert.strictEqual(result.images[0].issue, 'missing_alt');
  assert.strictEqual(result.images[1].issue, 'empty_alt');
  assert.strictEqual(result.images[2].issue, 'valid');
  assert.strictEqual(result.images[3].issue, 'valid');
});

test('Scoring Engine: accurately calculates 100-point health score and deductions', () => {
  // Perfect result
  const mockBrokenLinks = { totalChecked: 5, brokenCount: 0, redirectCount: 0, links: [] };
  const mockImages = { totalImages: 4, problematicCount: 0, missingAltCount: 0, emptyAltCount: 0, images: [] };
  const mockA11y = { totalIssues: 0, criticalCount: 0, seriousCount: 0, moderateCount: 0, minorCount: 0, issues: [], notice: '' };
  const mockPerf = { score: 95, firstContentfulPaintMs: 1200, largestContentfulPaintMs: 1800, totalBlockingTimeMs: 50, cumulativeLayoutShift: 0.01, speedIndexMs: 1500, domContentLoadedMs: 800, loadTimeMs: 1100, opportunities: [], status: 'ok' };
  const mockSeo = {
    title: { name: 'Title', status: 'ok', message: 'Ok' },
    metaDescription: { name: 'Meta', status: 'ok', message: 'Ok' },
    viewport: { name: 'Viewport', status: 'ok', message: 'Ok' },
    canonical: { name: 'Canonical', status: 'ok', message: 'Ok' },
    h1: { name: 'H1', status: 'ok', message: 'Ok' },
    favicon: { name: 'Favicon', status: 'ok', message: 'Ok' },
    robotsTxt: { name: 'Robots', status: 'ok', message: 'Ok' },
    sitemapXml: { name: 'Sitemap', status: 'ok', message: 'Ok' },
    errorsCount: 0,
    warningsCount: 0,
  };

  const perfectScore = calculateHealthScores(mockBrokenLinks, mockImages, mockA11y, mockPerf, mockSeo);
  assert.strictEqual(perfectScore.overall, 100);
  assert.strictEqual(perfectScore.rating, 'Excellent');
  assert.strictEqual(perfectScore.deductions.length, 0);

  // Flawed result
  const flawedBrokenLinks = { totalChecked: 10, brokenCount: 2, redirectCount: 1, links: [] };
  const flawedImages = { totalImages: 5, problematicCount: 2, missingAltCount: 2, emptyAltCount: 0, images: [] };
  const flawedA11y = { totalIssues: 3, criticalCount: 1, seriousCount: 1, moderateCount: 1, minorCount: 0, issues: [], notice: '' };
  const flawedPerf = { ...mockPerf, score: 60 };
  const flawedSeo = { ...mockSeo, errorsCount: 1, warningsCount: 2 };

  const flawedScore = calculateHealthScores(flawedBrokenLinks, flawedImages, flawedA11y, flawedPerf, flawedSeo);
  assert.ok(flawedScore.overall < 75);
  assert.strictEqual(flawedScore.brokenLinks, 15); // -10 pts for 2 broken links
  assert.strictEqual(flawedScore.images, 11); // -4 pts for 2 missing alts
  assert.ok(flawedScore.deductions.length >= 5);
});

test('SQLite Database: saves, retrieves, searches, compares and deletes scans', async () => {
  await clearAllScans();

  const mockScan1 = {
    id: 'test-scan-1',
    url: 'https://site-alpha.com',
    finalUrl: 'https://site-alpha.com/',
    timestamp: new Date().toISOString(),
    durationMs: 2500,
    status: 'completed',
    scores: {
      overall: 85,
      brokenLinks: 25,
      accessibility: 20,
      images: 15,
      performance: 18,
      seo: 7,
      rating: 'Good',
      deductions: [],
    },
    brokenLinks: { totalChecked: 10, brokenCount: 0, redirectCount: 0, links: [] },
    images: { totalImages: 5, problematicCount: 0, missingAltCount: 0, emptyAltCount: 0, images: [] },
    accessibility: { totalIssues: 2, criticalCount: 0, seriousCount: 1, moderateCount: 1, minorCount: 0, issues: [], notice: '' },
    performance: { score: 72, firstContentfulPaintMs: 1800, largestContentfulPaintMs: 2600, totalBlockingTimeMs: 150, cumulativeLayoutShift: 0.05, speedIndexMs: 2200, domContentLoadedMs: 900, loadTimeMs: 1300, opportunities: [], status: 'ok' },
    seo: {
      title: { name: 'Title', status: 'ok', message: 'Ok' },
      metaDescription: { name: 'Meta', status: 'ok', message: 'Ok' },
      viewport: { name: 'Viewport', status: 'ok', message: 'Ok' },
      canonical: { name: 'Canonical', status: 'ok', message: 'Ok' },
      h1: { name: 'H1', status: 'ok', message: 'Ok' },
      favicon: { name: 'Favicon', status: 'ok', message: 'Ok' },
      robotsTxt: { name: 'Robots', status: 'ok', message: 'Ok' },
      sitemapXml: { name: 'Sitemap', status: 'ok', message: 'Ok' },
      errorsCount: 0,
      warningsCount: 2,
    },
  };

  const mockScan2 = {
    ...mockScan1,
    id: 'test-scan-2',
    scores: {
      ...mockScan1.scores,
      overall: 95,
      rating: 'Excellent',
    },
    accessibility: { totalIssues: 0, criticalCount: 0, seriousCount: 0, moderateCount: 0, minorCount: 0, issues: [], notice: '' },
  };

  await saveScan(mockScan1);
  await saveScan(mockScan2);

  // Search
  const history = await getScans('site-alpha');
  assert.strictEqual(history.length, 2);

  // Get by ID
  const retrieved = await getScanById('test-scan-1');
  assert.ok(retrieved);
  assert.strictEqual(retrieved.id, 'test-scan-1');
  assert.strictEqual(retrieved.scores.overall, 85);

  // Compare
  const comparison = await compareScans('test-scan-1', 'test-scan-2');
  assert.ok(comparison);
  assert.strictEqual(comparison.overallDiff, 10); // 95 - 85
  assert.strictEqual(comparison.accessibilityDiff, -2); // 0 - 2

  // Delete
  await deleteScan('test-scan-1');
  const afterDelete = await getScanById('test-scan-1');
  assert.strictEqual(afterDelete, null);
});

test('Report Generator: produces valid JSON and CSV content', async () => {
  const sampleScan = {
    id: 'report-scan-1',
    url: 'https://test.org',
    finalUrl: 'https://test.org/',
    timestamp: new Date().toISOString(),
    durationMs: 1800,
    status: 'completed',
    scores: {
      overall: 92,
      brokenLinks: 25,
      accessibility: 25,
      images: 15,
      performance: 20,
      seo: 7,
      rating: 'Excellent',
      deductions: [],
    },
    brokenLinks: {
      totalChecked: 2,
      brokenCount: 0,
      redirectCount: 1,
      links: [
        { url: 'https://test.org/about', originalHref: '/about', status: 200, statusText: 'OK', type: 'internal', isBroken: false, isRedirect: false, recommendation: 'Good' },
        { url: 'https://test.org/old', originalHref: '/old', status: 301, statusText: 'Moved', type: 'internal', isBroken: false, isRedirect: true, recommendation: 'Update link' },
      ],
    },
    images: { totalImages: 1, problematicCount: 0, missingAltCount: 0, emptyAltCount: 0, images: [] },
    accessibility: { totalIssues: 0, criticalCount: 0, seriousCount: 0, moderateCount: 0, minorCount: 0, issues: [], notice: '' },
    performance: { score: 80, firstContentfulPaintMs: 1400, largestContentfulPaintMs: 2100, totalBlockingTimeMs: 80, cumulativeLayoutShift: 0.02, speedIndexMs: 1700, domContentLoadedMs: 700, loadTimeMs: 1000, opportunities: [], status: 'ok' },
    seo: {
      title: { name: 'Title', status: 'ok', value: 'Test Title', message: 'Ok' },
      metaDescription: { name: 'Meta', status: 'ok', value: 'Test description', message: 'Ok' },
      viewport: { name: 'Viewport', status: 'ok', message: 'Ok' },
      canonical: { name: 'Canonical', status: 'ok', message: 'Ok' },
      h1: { name: 'H1', status: 'ok', value: 'Heading', message: 'Ok' },
      favicon: { name: 'Favicon', status: 'ok', message: 'Ok' },
      robotsTxt: { name: 'Robots', status: 'ok', message: 'Ok' },
      sitemapXml: { name: 'Sitemap', status: 'ok', message: 'Ok' },
      errorsCount: 0,
      warningsCount: 0,
    },
  };

  const jsonReport = generateJsonReport(sampleScan);
  assert.ok(jsonReport.includes('"id": "report-scan-1"'));
  assert.ok(jsonReport.includes('"overall": 92'));

  const csvReport = generateCsvReport(sampleScan);
  assert.ok(csvReport.includes('"Category","Item / Finding"'));
  assert.ok(csvReport.includes('"Health Score","Excellent"'));
  assert.ok(csvReport.includes('"https://test.org/old"'));
});
