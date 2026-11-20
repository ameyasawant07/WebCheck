import { chromium } from 'playwright';
import { ScanResult } from '../types/index.js';

export function generateJsonReport(scan: ScanResult): string {
  return JSON.stringify(scan, null, 2);
}

export function generateCsvReport(scan: ScanResult): string {
  const rows: Array<[string, string, string, string, string]> = [
    ['Category', 'Item / Finding', 'Severity / Status', 'Value / Details', 'Recommendation'],
  ];

  // Overview
  rows.push(['Overview', 'Health Score', scan.scores.rating, `${scan.scores.overall} / 100`, 'Target is 90+ for Excellent health']);
  rows.push(['Overview', 'Broken Links Score', 'Score', `${scan.scores.brokenLinks} / 25`, 'Fix all broken links']);
  rows.push(['Overview', 'Accessibility Score', 'Score', `${scan.scores.accessibility} / 25`, 'Resolve critical and serious WCAG violations']);
  rows.push(['Overview', 'Images Score', 'Score', `${scan.scores.images} / 15`, 'Provide alt attributes on all meaningful images']);
  rows.push(['Overview', 'Performance Score', 'Score', `${scan.scores.performance} / 25`, 'Optimize Core Web Vitals']);
  rows.push(['Overview', 'SEO Score', 'Score', `${scan.scores.seo} / 10`, 'Resolve SEO errors and warnings']);

  // Broken Links
  for (const link of scan.brokenLinks.links) {
    rows.push([
      'Broken Links',
      link.url,
      link.isBroken ? 'Broken' : link.isRedirect ? 'Redirect' : 'Valid',
      link.status ? `HTTP ${link.status}` : link.statusText,
      link.recommendation,
    ]);
  }

  // Images
  for (const img of scan.images.images) {
    if (img.issue !== 'valid') {
      rows.push([
        'Images',
        img.src,
        img.issue,
        img.hasAlt ? 'Empty alt' : 'Missing alt',
        img.recommendation,
      ]);
    }
  }

  // Accessibility
  for (const issue of scan.accessibility.issues) {
    rows.push([
      'Accessibility',
      issue.description,
      issue.impact,
      issue.selector,
      issue.fixRecommendation,
    ]);
  }

  // Performance
  rows.push(['Performance', 'First Contentful Paint (FCP)', 'Metric', `${scan.performance.firstContentfulPaintMs} ms`, 'Target < 1,800 ms']);
  rows.push(['Performance', 'Largest Contentful Paint (LCP)', 'Metric', `${scan.performance.largestContentfulPaintMs} ms`, 'Target < 2,500 ms']);
  rows.push(['Performance', 'Total Blocking Time (TBT)', 'Metric', `${scan.performance.totalBlockingTimeMs} ms`, 'Target < 200 ms']);
  rows.push(['Performance', 'Cumulative Layout Shift (CLS)', 'Metric', `${scan.performance.cumulativeLayoutShift}`, 'Target < 0.1']);

  // SEO
  rows.push(['SEO', scan.seo.title.name, scan.seo.title.status, String(scan.seo.title.value || ''), scan.seo.title.recommendation || '']);
  rows.push(['SEO', scan.seo.metaDescription.name, scan.seo.metaDescription.status, String(scan.seo.metaDescription.value || ''), scan.seo.metaDescription.recommendation || '']);
  rows.push(['SEO', scan.seo.viewport.name, scan.seo.viewport.status, String(scan.seo.viewport.value || ''), scan.seo.viewport.recommendation || '']);
  rows.push(['SEO', scan.seo.h1.name, scan.seo.h1.status, String(scan.seo.h1.value || ''), scan.seo.h1.recommendation || '']);

  // Escape CSV fields
  return rows
    .map((row) =>
      row
        .map((field) => {
          const str = String(field || '').replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    )
    .join('\r\n');
}

/**
 * Generates a clean PDF audit document using Playwright headless Chromium.
 */
export async function generatePdfReport(scan: ScanResult): Promise<Buffer> {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>WebCheck Audit Report - ${scan.url}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; padding: 30px; margin: 0; }
    .header { border-bottom: 2px solid #3b82f6; padding-bottom: 15px; margin-bottom: 25px; }
    .title { font-size: 24px; font-weight: bold; color: #0f172a; margin: 0; }
    .subtitle { font-size: 14px; color: #64748b; margin-top: 5px; }
    .score-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 25px; display: flex; align-items: center; justify-content: space-between; }
    .overall-score { font-size: 48px; font-weight: 800; color: #3b82f6; }
    .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 25px; }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; text-align: center; }
    .card-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
    .card-value { font-size: 18px; font-weight: bold; color: #0f172a; margin-top: 4px; }
    h2 { font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; margin-top: 30px; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
    th { background: #f1f5f9; text-align: left; padding: 8px; border: 1px solid #e2e8f0; }
    td { padding: 8px; border: 1px solid #e2e8f0; vertical-align: top; }
    .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600; }
    .badge-error { background: #fee2e2; color: #991b1b; }
    .badge-warning { background: #fef3c7; color: #92400e; }
    .badge-ok { background: #dcfce7; color: #166534; }
    .footer { margin-top: 40px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">WebCheck — Quality Audit Report</h1>
    <div class="subtitle">Audited URL: <strong>${scan.url}</strong> | Date: ${new Date(scan.timestamp).toLocaleString()}</div>
  </div>

  <div class="score-card">
    <div>
      <div style="font-size: 14px; color: #64748b;">Overall Website Health Score</div>
      <div class="overall-score">${scan.scores.overall} / 100</div>
      <div style="font-size: 14px; font-weight: 600; color: #0f172a;">Rating: ${scan.scores.rating}</div>
    </div>
    <div style="text-align: right; font-size: 12px; color: #64748b;">
      Scan duration: ${(scan.durationMs / 1000).toFixed(1)}s<br>
      Deductions applied: ${scan.scores.deductions.length}
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="card-label">Links</div>
      <div class="card-value">${scan.scores.brokenLinks}/25</div>
    </div>
    <div class="card">
      <div class="card-label">Accessibility</div>
      <div class="card-value">${scan.scores.accessibility}/25</div>
    </div>
    <div class="card">
      <div class="card-label">Images</div>
      <div class="card-value">${scan.scores.images}/15</div>
    </div>
    <div class="card">
      <div class="card-label">Performance</div>
      <div class="card-value">${scan.scores.performance}/25</div>
    </div>
    <div class="card">
      <div class="card-label">SEO</div>
      <div class="card-value">${scan.scores.seo}/10</div>
    </div>
  </div>

  <h2>Deduction Breakdown</h2>
  <table>
    <tr><th>Category</th><th>Reason</th><th>Points Deducted</th></tr>
    ${
      scan.scores.deductions.length > 0
        ? scan.scores.deductions
            .map(
              (d) =>
                `<tr><td>${d.category}</td><td>${d.reason}</td><td style="color:#dc2626; font-weight:bold;">-${d.pointsLost} pts</td></tr>`
            )
            .join('')
        : '<tr><td colspan="3" style="color:#16a34a;">No score deductions! Outstanding site quality.</td></tr>'
    }
  </table>

  <h2>Core Web Vitals & Performance</h2>
  <table>
    <tr><th>Metric</th><th>Measured Value</th><th>Target</th></tr>
    <tr><td>First Contentful Paint (FCP)</td><td>${scan.performance.firstContentfulPaintMs} ms</td><td>&lt; 1,800 ms</td></tr>
    <tr><td>Largest Contentful Paint (LCP)</td><td>${scan.performance.largestContentfulPaintMs} ms</td><td>&lt; 2,500 ms</td></tr>
    <tr><td>Total Blocking Time (TBT)</td><td>${scan.performance.totalBlockingTimeMs} ms</td><td>&lt; 200 ms</td></tr>
    <tr><td>Cumulative Layout Shift (CLS)</td><td>${scan.performance.cumulativeLayoutShift}</td><td>&lt; 0.1</td></tr>
  </table>

  <h2>Broken Links Summary (${scan.brokenLinks.brokenCount} broken / ${scan.brokenLinks.totalChecked} checked)</h2>
  <table>
    <tr><th>Target URL</th><th>Status</th><th>Type</th><th>Recommendation</th></tr>
    ${
      scan.brokenLinks.links
        .slice(0, 10)
        .map(
          (l) =>
            `<tr><td style="word-break:break-all;">${l.url}</td><td><span class="badge ${l.isBroken ? 'badge-error' : l.isRedirect ? 'badge-warning' : 'badge-ok'}">${l.status ? 'HTTP ' + l.status : l.statusText}</span></td><td>${l.type}</td><td>${l.recommendation}</td></tr>`
        )
        .join('')
    }
  </table>

  <h2>Accessibility Violations (${scan.accessibility.totalIssues} detected)</h2>
  <table>
    <tr><th>Impact</th><th>Description</th><th>Selector</th><th>Remediation</th></tr>
    ${
      scan.accessibility.issues.length > 0
        ? scan.accessibility.issues
            .slice(0, 8)
            .map(
              (i) =>
                `<tr><td><span class="badge ${i.impact === 'critical' ? 'badge-error' : 'badge-warning'}">${i.impact}</span></td><td>${i.description}</td><td><code>${i.selector}</code></td><td>${i.fixRecommendation}</td></tr>`
            )
            .join('')
        : '<tr><td colspan="4" style="color:#16a34a;">No automated accessibility violations detected.</td></tr>'
    }
  </table>

  <div class="footer">
    Generated automatically by WebCheck — Zero-Budget Website Quality Auditor • https://github.com/aaditya/webcheck
  </div>
</body>
</html>
  `;

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' },
    });
    return pdfBuffer;
  } finally {
    await browser.close();
  }
}
