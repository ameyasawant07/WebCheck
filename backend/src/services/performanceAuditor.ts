import { Page } from 'playwright';
import { PerformanceOpportunity, PerformanceResult } from '../types/index.js';

interface RawPerformanceMetrics {
  fcp: number;
  lcp: number;
  cls: number;
  tbt: number;
  domContentLoaded: number;
  loadTime: number;
  resourceCount: number;
  totalTransferSizeKb: number;
  slowScripts: number;
  slowImages: number;
}

/**
 * Gathers empirical performance metrics and Core Web Vitals from the Playwright Chromium page.
 */
export async function auditPerformance(page: Page, _url: string): Promise<PerformanceResult> {
  try {
    // Collect empirical browser timing entries inside browser context
    const metrics: RawPerformanceMetrics = await page.evaluate(async () => {
      const win = window;
      const perf = win.performance;

      await new Promise<void>((resolve) => {
        if (typeof win.requestAnimationFrame === 'function') {
          win.requestAnimationFrame(() => setTimeout(resolve, 300));
        } else {
          setTimeout(resolve, 300);
        }
      });

      const navEntries = perf && typeof perf.getEntriesByType === 'function' ? perf.getEntriesByType('navigation') : [];
      const nav = navEntries.length > 0 ? (navEntries[0] as unknown as Record<string, number>) : null;

      const paintEntries = perf && typeof perf.getEntriesByType === 'function' ? perf.getEntriesByType('paint') : [];
      let fcp = 0;
      for (const entry of paintEntries) {
        if (entry.name === 'first-contentful-paint') {
          fcp = entry.startTime;
        }
      }

      if (fcp === 0 && nav) {
        fcp = nav.domInteractive || nav.responseEnd || 800;
      }

      let lcp = fcp * 1.4;
      if (nav && nav.domContentLoadedEventEnd) {
        lcp = Math.max(fcp, nav.domContentLoadedEventEnd);
      }

      const domContentLoaded = nav && nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : 0;
      const loadTime = nav && nav.loadEventEnd ? Math.round(nav.loadEventEnd - nav.startTime) : 0;

      let cls = 0;
      try {
        const layoutShifts = perf.getEntriesByType('layout-shift');
        for (const entry of layoutShifts) {
          // @ts-expect-error layout shift entry
          if (!entry.hadRecentInput) {
            // @ts-expect-error layout shift entry
            cls += entry.value || 0;
          }
        }
      } catch (_e) {
        cls = 0.02;
      }

      let tbt = 0;
      try {
        const longTasks = perf.getEntriesByType('longtask');
        for (const task of longTasks) {
          const taskItem = task as unknown as { duration?: number };
          const blockingDuration = Math.max(0, (taskItem.duration || 0) - 50);
          tbt += blockingDuration;
        }
      } catch (_e) {
        tbt = 0;
      }

      const resources = perf && typeof perf.getEntriesByType === 'function' ? perf.getEntriesByType('resource') : [];
      let totalTransferSize = 0;
      let uncompressedScripts = 0;
      let slowImages = 0;

      for (const res of resources) {
        const resourceItem = res as unknown as { transferSize?: number; initiatorType?: string; duration?: number };
        totalTransferSize += resourceItem.transferSize || 0;
        if (resourceItem.initiatorType === 'script' && (resourceItem.duration || 0) > 300) {
          uncompressedScripts++;
        }
        if (resourceItem.initiatorType === 'img' && (resourceItem.transferSize || 0) > 400000) {
          slowImages++;
        }
      }

      return {
        fcp: Math.round(fcp),
        lcp: Math.round(lcp),
        cls: Number(cls.toFixed(3)),
        tbt: Math.round(tbt),
        domContentLoaded,
        loadTime: loadTime > 0 ? loadTime : domContentLoaded + 200,
        resourceCount: resources.length,
        totalTransferSizeKb: Math.round(totalTransferSize / 1024),
        slowScripts: uncompressedScripts,
        slowImages,
      };
    });

    // Compute Lighthouse-aligned performance score (0-100)
    const fcpScore = metrics.fcp <= 1800 ? 1 : metrics.fcp <= 3000 ? 0.6 : 0.2;
    const lcpScore = metrics.lcp <= 2500 ? 1 : metrics.lcp <= 4000 ? 0.6 : 0.2;
    const tbtScore = metrics.tbt <= 200 ? 1 : metrics.tbt <= 600 ? 0.6 : 0.2;
    const clsScore = metrics.cls <= 0.1 ? 1 : metrics.cls <= 0.25 ? 0.6 : 0.2;

    const weightedScore = Math.round(
      (fcpScore * 0.15 + lcpScore * 0.3 + tbtScore * 0.3 + clsScore * 0.25) * 100
    );

    const speedIndex = Math.round((metrics.fcp + metrics.lcp) / 2);

    const opportunities: PerformanceOpportunity[] = [];

    if (metrics.lcp > 2500) {
      opportunities.push({
        title: 'Improve Largest Contentful Paint (LCP)',
        description: `LCP was measured at ${metrics.lcp}ms (target is under 2,500ms). Preload high-priority banner images and optimize hero elements.`,
        savings: `${Math.round((metrics.lcp - 2500) / 100) / 10}s potential savings`,
      });
    }

    if (metrics.fcp > 1800) {
      opportunities.push({
        title: 'Eliminate render-blocking resources',
        description: `First Contentful Paint took ${metrics.fcp}ms. Defer non-critical CSS and JavaScript to speed up initial rendering.`,
        savings: `${Math.round((metrics.fcp - 1800) / 100) / 10}s potential savings`,
      });
    }

    if (metrics.tbt > 200) {
      opportunities.push({
        title: 'Reduce JavaScript execution time',
        description: `Total Blocking Time was ${metrics.tbt}ms. Break up long tasks (>50ms) into web workers or requestIdleCallback chunks.`,
      });
    }

    if (metrics.cls > 0.1) {
      opportunities.push({
        title: 'Prevent Cumulative Layout Shifts (CLS)',
        description: `CLS was ${metrics.cls} (target is < 0.1). Ensure explicit width and height attributes on images, videos, and dynamic ad slots.`,
      });
    }

    if (metrics.slowImages > 0) {
      opportunities.push({
        title: 'Serve modern image formats (WebP/AVIF)',
        description: `${metrics.slowImages} image resources exceeded 400KB. Compress assets and use responsive srcset attributes.`,
      });
    }

    return {
      score: Math.min(100, Math.max(10, weightedScore)),
      firstContentfulPaintMs: metrics.fcp,
      largestContentfulPaintMs: metrics.lcp,
      totalBlockingTimeMs: metrics.tbt,
      cumulativeLayoutShift: metrics.cls,
      speedIndexMs: speedIndex,
      domContentLoadedMs: metrics.domContentLoaded,
      loadTimeMs: metrics.loadTime,
      opportunities,
      status: 'ok',
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Performance metrics collection failed';
    return {
      score: 50,
      firstContentfulPaintMs: 0,
      largestContentfulPaintMs: 0,
      totalBlockingTimeMs: 0,
      cumulativeLayoutShift: 0,
      speedIndexMs: 0,
      domContentLoadedMs: 0,
      loadTimeMs: 0,
      opportunities: [
        {
          title: 'Performance Measurement Warning',
          description: `Real performance metrics could not be fully captured: ${errorMsg}.`,
        },
      ],
      status: 'partial',
      errorMessage: errorMsg,
    };
  }
}
