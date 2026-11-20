import { chromium, Browser, BrowserContext } from 'playwright';
import crypto from 'crypto';
import { validateTargetUrl } from './security.js';
import { auditLinks } from './linkAuditor.js';
import { auditImages, RawImage } from './imageAuditor.js';
import { auditAccessibility } from './accessibilityAuditor.js';
import { auditPerformance } from './performanceAuditor.js';
import { auditTechnicalSeo } from './seoAuditor.js';
import { calculateHealthScores } from './scoringEngine.js';
import { saveScan } from '../db/database.js';
import { ScanResult } from '../types/index.js';

interface ActiveScanSession {
  id: string;
  url: string;
  cancelled: boolean;
  browser?: Browser;
  context?: BrowserContext;
  startTime: number;
}

const activeScans = new Map<string, ActiveScanSession>();

/**
 * Cancels an ongoing scan by ID.
 */
export async function cancelScan(scanId: string): Promise<boolean> {
  const session = activeScans.get(scanId);
  if (!session) return false;

  session.cancelled = true;
  try {
    if (session.context) await session.context.close().catch(() => {});
    if (session.browser) await session.browser.close().catch(() => {});
  } finally {
    activeScans.delete(scanId);
  }
  return true;
}

/**
 * Main coordinator function that executes an end-to-end website audit.
 */
export async function runScan(rawUrl: string, existingId?: string): Promise<ScanResult> {
  const scanId = existingId || crypto.randomUUID();
  const startTime = Date.now();

  // 1. Validation & SSRF Prevention
  const validation = validateTargetUrl(rawUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    throw new Error(validation.error || 'Invalid target URL');
  }

  const targetUrl = validation.normalizedUrl;

  const session: ActiveScanSession = {
    id: scanId,
    url: targetUrl,
    cancelled: false,
    startTime,
  };
  activeScans.set(scanId, session);

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;

  try {
    // 2. Launch Chromium with security & memory restrictions
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
      ],
    });
    session.browser = browser;

    context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 WebCheck/1.0',
      viewport: { width: 1280, height: 800 },
      ignoreHTTPSErrors: true,
    });
    session.context = context;

    if (session.cancelled) throw new Error('Scan was cancelled by user.');

    const page = await context.newPage();
    page.setDefaultTimeout(25000);
    page.setDefaultNavigationTimeout(25000);

    // 3. Navigate to target URL
    const response = await page.goto(targetUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 25000,
    });

    if (session.cancelled) throw new Error('Scan was cancelled by user.');

    const finalUrl = page.url() || targetUrl;

    if (!response) {
      throw new Error(`Target website at ${targetUrl} did not respond.`);
    }

    // 4. Extract raw DOM links and images
    const rawDom = await page.evaluate(() => {
      const doc = document;
      const anchorElements = Array.from(doc.querySelectorAll('a[href]')) as HTMLAnchorElement[];
      const links = anchorElements.map((a) => ({
        href: a.getAttribute('href') || '',
        text: (a.textContent || '').trim().slice(0, 100),
      }));

      const imgElements = Array.from(doc.querySelectorAll('img')) as HTMLImageElement[];
      const images = imgElements.map((img) => ({
        src: img.getAttribute('src') || '',
        alt: img.getAttribute('alt'),
        hasAlt: img.hasAttribute('alt'),
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        role: img.getAttribute('role'),
        ariaHidden: img.getAttribute('aria-hidden'),
      }));

      return { links, images };
    });

    if (session.cancelled) throw new Error('Scan was cancelled by user.');

    // 5. Run Audit Modules concurrently where appropriate
    const [brokenLinks, images, accessibility, performance, seo] = await Promise.all([
      auditLinks(rawDom.links, finalUrl),
      Promise.resolve(auditImages(rawDom.images as RawImage[], finalUrl)),
      auditAccessibility(page),
      auditPerformance(page, finalUrl),
      auditTechnicalSeo(page, finalUrl),
    ]);

    if (session.cancelled) throw new Error('Scan was cancelled by user.');

    // 6. Calculate Health Scores
    const scores = calculateHealthScores(brokenLinks, images, accessibility, performance, seo);

    const durationMs = Date.now() - startTime;

    const scanResult: ScanResult = {
      id: scanId,
      url: targetUrl,
      finalUrl,
      timestamp: new Date().toISOString(),
      durationMs,
      status: 'completed',
      scores,
      brokenLinks,
      images,
      accessibility,
      performance,
      seo,
    };

    // 7. Persist to SQLite Database
    await saveScan(scanResult);

    return scanResult;
  } finally {
    if (context) await context.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
    activeScans.delete(scanId);
  }
}
