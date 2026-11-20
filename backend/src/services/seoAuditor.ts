import { Page } from 'playwright';
import { SeoAuditResult, SeoCheckItem } from '../types/index.js';

export async function auditTechnicalSeo(page: Page, targetUrl: string): Promise<SeoAuditResult> {
  const parsedTarget = new URL(targetUrl);
  const origin = parsedTarget.origin;

  // 1. DOM SEO checks via Page evaluate
  const domData = await page.evaluate(() => {
    const doc = document;
    const titleEl = doc.querySelector('title');
    const titleText = titleEl ? (titleEl.textContent || '').trim() : '';

    const metaDescEl = doc.querySelector('meta[name="description"]');
    const descText = metaDescEl ? (metaDescEl.getAttribute('content') || '').trim() : '';

    const viewportEl = doc.querySelector('meta[name="viewport"]');
    const viewportContent = viewportEl ? (viewportEl.getAttribute('content') || '').trim() : '';

    const canonicalEl = doc.querySelector('link[rel="canonical"]');
    const canonicalHref = canonicalEl ? (canonicalEl.getAttribute('href') || '').trim() : '';

    const h1Elements = Array.from(doc.querySelectorAll('h1')) as HTMLElement[];
    const h1Texts = h1Elements.map((el) => (el.textContent || '').trim()).filter(Boolean);

    const faviconEl =
      doc.querySelector('link[rel="icon"]') ||
      doc.querySelector('link[rel="shortcut icon"]') ||
      doc.querySelector('link[rel="apple-touch-icon"]');
    const faviconHref = faviconEl ? (faviconEl.getAttribute('href') || '').trim() : '';

    return {
      title: titleText,
      description: descText,
      viewport: viewportContent,
      canonical: canonicalHref,
      h1Count: h1Elements.length,
      h1Texts,
      favicon: faviconHref,
    };
  });

  // 2. Network checks for robots.txt and sitemap.xml
  const [robotsStatus, sitemapStatus] = await Promise.all([
    checkEndpointAvailability(`${origin}/robots.txt`),
    checkEndpointAvailability(`${origin}/sitemap.xml`),
  ]);

  let errorsCount = 0;
  let warningsCount = 0;

  // Title evaluation
  let titleItem: SeoCheckItem;
  if (!domData.title) {
    errorsCount++;
    titleItem = {
      name: 'Page Title',
      status: 'error',
      message: 'Page is missing a <title> tag. Titles are fundamental for search ranking and social sharing.',
      recommendation: 'Add a descriptive <title> tag between 30 and 60 characters.',
    };
  } else if (domData.title.length < 20 || domData.title.length > 70) {
    warningsCount++;
    titleItem = {
      name: 'Page Title',
      status: 'warning',
      value: domData.title,
      message: `Page title length is ${domData.title.length} characters (ideal is 30–60 characters).`,
      recommendation: 'Adjust title length so search engines do not truncate it in search snippets.',
    };
  } else {
    titleItem = {
      name: 'Page Title',
      status: 'ok',
      value: domData.title,
      message: `Optimal title length (${domData.title.length} chars).`,
    };
  }

  // Meta Description evaluation
  let metaDescItem: SeoCheckItem;
  if (!domData.description) {
    warningsCount++;
    metaDescItem = {
      name: 'Meta Description',
      status: 'warning',
      message: 'Missing meta description. Search engines may generate random excerpts for your snippets.',
      recommendation: 'Add <meta name="description" content="..."> with 120–160 descriptive characters.',
    };
  } else if (domData.description.length < 50 || domData.description.length > 170) {
    warningsCount++;
    metaDescItem = {
      name: 'Meta Description',
      status: 'warning',
      value: domData.description,
      message: `Meta description length is ${domData.description.length} chars (ideal is 120–160 chars).`,
      recommendation: 'Refine description to avoid truncation in mobile or desktop search previews.',
    };
  } else {
    metaDescItem = {
      name: 'Meta Description',
      status: 'ok',
      value: domData.description,
      message: `Optimal meta description length (${domData.description.length} chars).`,
    };
  }

  // Viewport evaluation
  let viewportItem: SeoCheckItem;
  if (!domData.viewport) {
    errorsCount++;
    viewportItem = {
      name: 'Mobile Viewport',
      status: 'error',
      message: 'Missing <meta name="viewport"> tag. Mobile devices will render a non-responsive desktop layout.',
      recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0"> in <head>.',
    };
  } else {
    viewportItem = {
      name: 'Mobile Viewport',
      status: 'ok',
      value: domData.viewport,
      message: 'Mobile viewport tag is properly configured.',
    };
  }

  // Canonical evaluation
  let canonicalItem: SeoCheckItem;
  if (!domData.canonical) {
    warningsCount++;
    canonicalItem = {
      name: 'Canonical Tag',
      status: 'warning',
      message: 'No canonical URL tag found. Search engines may index duplicate URL parameters.',
      recommendation: 'Specify <link rel="canonical" href="..."> to point to the authoritative page version.',
    };
  } else {
    canonicalItem = {
      name: 'Canonical Tag',
      status: 'ok',
      value: domData.canonical,
      message: `Canonical link specified: ${domData.canonical}`,
    };
  }

  // H1 Heading evaluation
  let h1Item: SeoCheckItem;
  if (domData.h1Count === 0) {
    errorsCount++;
    h1Item = {
      name: 'H1 Heading',
      status: 'error',
      message: 'No <h1> heading detected on the page. H1 establishes primary semantic hierarchy.',
      recommendation: 'Add a single top-level <h1> heading summarizing the main page topic.',
    };
  } else if (domData.h1Count > 1) {
    warningsCount++;
    h1Item = {
      name: 'H1 Heading',
      status: 'warning',
      value: `${domData.h1Count} H1 tags detected`,
      message: `Found ${domData.h1Count} <h1> headings. Multiple H1 tags can dilute document hierarchy.`,
      recommendation: 'Use only one primary <h1> per document, and use <h2>–<h6> for subsections.',
    };
  } else {
    h1Item = {
      name: 'H1 Heading',
      status: 'ok',
      value: domData.h1Texts[0] || 'Present',
      message: 'Single H1 heading correctly defined.',
    };
  }

  // Favicon evaluation
  let faviconItem: SeoCheckItem;
  if (!domData.favicon) {
    warningsCount++;
    faviconItem = {
      name: 'Favicon Icon',
      status: 'warning',
      message: 'No explicit favicon <link> tag found in HTML.',
      recommendation: 'Add <link rel="icon" href="/favicon.ico"> for search snippets and tab branding.',
    };
  } else {
    faviconItem = {
      name: 'Favicon Icon',
      status: 'ok',
      value: domData.favicon,
      message: 'Favicon icon tag is present.',
    };
  }

  // Robots.txt evaluation
  let robotsItem: SeoCheckItem;
  if (!robotsStatus) {
    warningsCount++;
    robotsItem = {
      name: 'robots.txt',
      status: 'warning',
      message: 'robots.txt was not detected or returned a non-200 status code.',
      recommendation: 'Create a robots.txt file at site root to guide search engine crawlers.',
    };
  } else {
    robotsItem = {
      name: 'robots.txt',
      status: 'ok',
      message: 'robots.txt is accessible and available to crawlers.',
    };
  }

  // Sitemap.xml evaluation
  let sitemapItem: SeoCheckItem;
  if (!sitemapStatus) {
    warningsCount++;
    sitemapItem = {
      name: 'sitemap.xml',
      status: 'warning',
      message: 'sitemap.xml was not accessible at standard root URL.',
      recommendation: 'Deploy an XML sitemap at /sitemap.xml or reference it in robots.txt.',
    };
  } else {
    sitemapItem = {
      name: 'sitemap.xml',
      status: 'ok',
      message: 'sitemap.xml is accessible.',
    };
  }

  return {
    title: titleItem,
    metaDescription: metaDescItem,
    viewport: viewportItem,
    canonical: canonicalItem,
    h1: h1Item,
    favicon: faviconItem,
    robotsTxt: robotsItem,
    sitemapXml: sitemapItem,
    errorsCount,
    warningsCount,
  };
}

async function checkEndpointAvailability(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'WebCheck-Auditor/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res.status >= 200 && res.status < 400;
  } catch (_e) {
    clearTimeout(timeoutId);
    return false;
  }
}
