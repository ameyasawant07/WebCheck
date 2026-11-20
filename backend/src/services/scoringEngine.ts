import {
  AuditRating,
  BrokenLinksResult,
  HealthScores,
  ImageAuditResult,
  AccessibilityResult,
  PerformanceResult,
  ScoreDeduction,
  SeoAuditResult,
} from '../types/index.js';

export function calculateHealthScores(
  brokenLinks: BrokenLinksResult,
  images: ImageAuditResult,
  accessibility: AccessibilityResult,
  performance: PerformanceResult,
  seo: SeoAuditResult
): HealthScores {
  const deductions: ScoreDeduction[] = [];

  // 1. Broken Links: 25 points max
  let brokenLinksScore = 25;
  if (brokenLinks.brokenCount > 0) {
    // Deduct 5 points per broken link up to 25 points
    const loss = Math.min(25, brokenLinks.brokenCount * 5);
    brokenLinksScore -= loss;
    deductions.push({
      category: 'Broken Links',
      reason: `${brokenLinks.brokenCount} broken link(s) found (-${loss} pts)`,
      pointsLost: loss,
    });
  }

  // 2. Accessibility: 25 points max
  let accessibilityScore = 25;
  let a11yLoss = 0;
  // Critical issues: -5 pts each
  if (accessibility.criticalCount > 0) {
    const critLoss = Math.min(15, accessibility.criticalCount * 5);
    a11yLoss += critLoss;
    deductions.push({
      category: 'Accessibility',
      reason: `${accessibility.criticalCount} critical accessibility issue(s) (-${critLoss} pts)`,
      pointsLost: critLoss,
    });
  }
  // Serious issues: -3 pts each
  if (accessibility.seriousCount > 0) {
    const seriousLoss = Math.min(10, accessibility.seriousCount * 3);
    a11yLoss += seriousLoss;
    deductions.push({
      category: 'Accessibility',
      reason: `${accessibility.seriousCount} serious accessibility issue(s) (-${seriousLoss} pts)`,
      pointsLost: seriousLoss,
    });
  }
  // Moderate issues: -1 pt each
  if (accessibility.moderateCount > 0) {
    const modLoss = Math.min(5, accessibility.moderateCount * 1);
    a11yLoss += modLoss;
    deductions.push({
      category: 'Accessibility',
      reason: `${accessibility.moderateCount} moderate accessibility issue(s) (-${modLoss} pts)`,
      pointsLost: modLoss,
    });
  }
  accessibilityScore = Math.max(0, 25 - a11yLoss);

  // 3. Images: 15 points max
  let imageScore = 15;
  let imageLoss = 0;
  if (images.missingAltCount > 0) {
    const missingLoss = Math.min(10, images.missingAltCount * 2);
    imageLoss += missingLoss;
    deductions.push({
      category: 'Images',
      reason: `${images.missingAltCount} image(s) missing alt text (-${missingLoss} pts)`,
      pointsLost: missingLoss,
    });
  }
  if (images.emptyAltCount > 0) {
    const emptyLoss = Math.min(5, images.emptyAltCount * 1);
    imageLoss += emptyLoss;
    deductions.push({
      category: 'Images',
      reason: `${images.emptyAltCount} image(s) with empty alt text (-${emptyLoss} pts)`,
      pointsLost: emptyLoss,
    });
  }
  imageScore = Math.max(0, 15 - imageLoss);

  // 4. Performance: 25 points max (scaled from 0-100 performance score)
  let performanceScore = 25;
  if (performance.score < 90) {
    performanceScore = Math.round((performance.score / 100) * 25);
    const perfLoss = 25 - performanceScore;
    deductions.push({
      category: 'Performance',
      reason: `Performance score ${performance.score}/100 below target (-${perfLoss} pts)`,
      pointsLost: perfLoss,
    });
  }

  // 5. Technical SEO: 10 points max
  let seoScore = 10;
  let seoLoss = 0;
  if (seo.errorsCount > 0) {
    const errLoss = Math.min(7, seo.errorsCount * 3);
    seoLoss += errLoss;
    deductions.push({
      category: 'Technical SEO',
      reason: `${seo.errorsCount} critical SEO error(s) (-${errLoss} pts)`,
      pointsLost: errLoss,
    });
  }
  if (seo.warningsCount > 0) {
    const warnLoss = Math.min(3, Math.ceil(seo.warningsCount * 0.5));
    seoLoss += warnLoss;
    deductions.push({
      category: 'Technical SEO',
      reason: `${seo.warningsCount} SEO warning(s) (-${warnLoss} pts)`,
      pointsLost: warnLoss,
    });
  }
  seoScore = Math.max(0, 10 - seoLoss);

  // Overall Total
  const overall = Math.min(
    100,
    Math.max(0, brokenLinksScore + accessibilityScore + imageScore + performanceScore + seoScore)
  );

  let rating: AuditRating = 'Poor';
  if (overall >= 90) rating = 'Excellent';
  else if (overall >= 75) rating = 'Good';
  else if (overall >= 50) rating = 'Needs Improvement';
  else rating = 'Poor';

  return {
    overall,
    brokenLinks: brokenLinksScore,
    accessibility: accessibilityScore,
    images: imageScore,
    performance: performanceScore,
    seo: seoScore,
    rating,
    deductions,
  };
}
