import { Page } from 'playwright';
import axe from 'axe-core';
import { AccessibilityIssue, AccessibilityResult } from '../types/index.js';

export async function auditAccessibility(page: Page): Promise<AccessibilityResult> {
  try {
    // Inject axe-core source into the page context
    await page.evaluate(axe.source);

    // Execute axe analysis with standard WCAG 2.0 / 2.1 rules
    const rawResults = await page.evaluate(async () => {
      // @ts-expect-error window.axe is injected
      return await window.axe.run({
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
        },
      });
    });

    const issues: AccessibilityIssue[] = [];
    let criticalCount = 0;
    let seriousCount = 0;
    let moderateCount = 0;
    let minorCount = 0;

    for (const violation of rawResults.violations || []) {
      const impact = (violation.impact || 'minor') as 'critical' | 'serious' | 'moderate' | 'minor';

      if (impact === 'critical') criticalCount++;
      else if (impact === 'serious') seriousCount++;
      else if (impact === 'moderate') moderateCount++;
      else minorCount++;

      for (const node of violation.nodes || []) {
        const selector = Array.isArray(node.target) ? node.target.join(' ') : String(node.target || '');
        const htmlSnippet = node.html || '';
        const fixRecommendation =
          node.failureSummary ||
          violation.help ||
          'Review the affected element against WCAG standards.';

        issues.push({
          id: violation.id,
          impact,
          description: violation.description || violation.help || 'Accessibility violation detected.',
          helpUrl: violation.helpUrl,
          selector,
          htmlSnippet: htmlSnippet.length > 250 ? htmlSnippet.slice(0, 250) + '...' : htmlSnippet,
          fixRecommendation,
          tags: violation.tags || [],
        });

        // Limit individual issue nodes to avoid overflowing payload size
        if (issues.length >= 80) break;
      }
      if (issues.length >= 80) break;
    }

    return {
      totalIssues: issues.length,
      criticalCount,
      seriousCount,
      moderateCount,
      minorCount,
      issues,
      notice:
        'Automated accessibility testing with axe-core covers ~30-50% of WCAG criteria. Manual verification with screen readers and keyboard navigation is still recommended for complete compliance.',
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Axe-core execution failed';
    return {
      totalIssues: 0,
      criticalCount: 0,
      seriousCount: 0,
      moderateCount: 0,
      minorCount: 0,
      issues: [],
      notice: `Accessibility audit could not run completely: ${errorMsg}`,
    };
  }
}
