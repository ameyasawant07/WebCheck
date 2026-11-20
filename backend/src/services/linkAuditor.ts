import { BrokenLinkItem, BrokenLinksResult } from '../types/index.js';

interface RawLink {
  href: string;
  text?: string;
}

/**
 * Concurrently audits links extracted from a page with rate limiting and timeouts.
 */
export async function auditLinks(
  rawLinks: RawLink[],
  baseUrl: string,
  maxLinksToCheck = 40,
  concurrencyLimit = 5
): Promise<BrokenLinksResult> {
  const parsedBase = new URL(baseUrl);
  const seenUrls = new Set<string>();
  const candidates: Array<{ url: string; originalHref: string; type: 'internal' | 'external' }> = [];

  for (const item of rawLinks) {
    if (!item.href || typeof item.href !== 'string') continue;
    const cleanHref = item.href.trim();

    // Skip empty, anchors, mailto, tel, javascript
    if (
      !cleanHref ||
      cleanHref.startsWith('#') ||
      cleanHref.startsWith('mailto:') ||
      cleanHref.startsWith('tel:') ||
      cleanHref.startsWith('javascript:')
    ) {
      continue;
    }

    try {
      const resolved = new URL(cleanHref, baseUrl);
      // Only check HTTP and HTTPS links
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
        continue;
      }

      const fullUrl = resolved.href;
      if (seenUrls.has(fullUrl)) {
        continue;
      }
      seenUrls.add(fullUrl);

      const isInternal = resolved.hostname === parsedBase.hostname;
      candidates.push({
        url: fullUrl,
        originalHref: cleanHref,
        type: isInternal ? 'internal' : 'external',
      });

      if (candidates.length >= maxLinksToCheck) {
        break;
      }
    } catch (_err) {
      // Invalid URL syntax
      continue;
    }
  }

  // Check URLs with controlled concurrency
  const results: BrokenLinkItem[] = [];
  let index = 0;

  async function worker(): Promise<void> {
    while (index < candidates.length) {
      const currentIndex = index++;
      const item = candidates[currentIndex];
      const linkResult = await checkSingleUrl(item.url, item.originalHref, item.type);
      results.push(linkResult);
    }
  }

  const workers = Array.from({ length: Math.min(concurrencyLimit, candidates.length) }, () => worker());
  await Promise.all(workers);

  const brokenCount = results.filter((r) => r.isBroken).length;
  const redirectCount = results.filter((r) => r.isRedirect).length;

  return {
    totalChecked: results.length,
    brokenCount,
    redirectCount,
    links: results,
  };
}

async function checkSingleUrl(
  url: string,
  originalHref: string,
  type: 'internal' | 'external'
): Promise<BrokenLinkItem> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  try {
    // Try HEAD first for lightweight checking; fallback to GET if HEAD is rejected (405/403)
    const res = await fetch(url, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'WebCheck-Auditor/1.0 (+https://github.com/aaditya/webcheck)',
        Accept: '*/*',
      },
      redirect: 'manual',
      signal: controller.signal,
    }).catch(async (headErr) => {
      if (controller.signal.aborted) throw headErr;
      // Fallback to GET
      return await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'WebCheck-Auditor/1.0 (+https://github.com/aaditya/webcheck)',
          Accept: 'text/html,*/*',
        },
        redirect: 'manual',
        signal: controller.signal,
      });
    });

    clearTimeout(timeoutId);

    const status = res.status;
    const isRedirect = status >= 300 && status < 400;
    let isBroken = status >= 400 || status === 0;

    let recommendation = 'Link is healthy and returns HTTP 200.';
    let error: string | undefined = undefined;

    if (isRedirect) {
      const location = res.headers.get('location') || 'new destination';
      recommendation = `Link redirects (HTTP ${status}) to ${location}. Update link directly to target destination.`;
    } else if (status === 404) {
      isBroken = true;
      error = 'Page Not Found (HTTP 404)';
      recommendation = 'Remove this link or replace it with the updated destination page.';
    } else if (status === 403 || status === 401) {
      isBroken = true;
      error = `Access Forbidden/Unauthorized (HTTP ${status})`;
      recommendation = 'Verify resource permissions or replace with a public URL.';
    } else if (status >= 500) {
      isBroken = true;
      error = `Server Error (HTTP ${status})`;
      recommendation = 'Destination server returned an internal failure. Inspect target host reliability.';
    } else if (isBroken) {
      error = `HTTP Error ${status}`;
      recommendation = 'Investigate destination URL status.';
    }

    return {
      url,
      originalHref,
      status,
      statusText: res.statusText || (isBroken ? 'Error' : 'OK'),
      type,
      isBroken,
      isRedirect,
      error,
      recommendation,
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const message = err instanceof Error ? err.name === 'AbortError' ? 'Connection Timed Out (7s)' : err.message : 'Network failure';
    return {
      url,
      originalHref,
      status: null,
      statusText: 'Unreachable',
      type,
      isBroken: true,
      isRedirect: false,
      error: message,
      recommendation: 'Target server is unreachable or timed out. Verify destination host availability.',
    };
  }
}
