export type AuditRating = 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
export type ScanStatus = 'idle' | 'scanning' | 'completed' | 'failed' | 'cancelled';
export type NavSection =
  | 'overview'
  | 'new-scan'
  | 'history'
  | 'broken-links'
  | 'accessibility'
  | 'performance'
  | 'seo'
  | 'reports'
  | 'settings';

export interface ScoreDeduction {
  category: 'Broken Links' | 'Accessibility' | 'Images' | 'Performance' | 'Technical SEO';
  reason: string;
  pointsLost: number;
}

export interface HealthScores {
  overall: number;
  brokenLinks: number;
  accessibility: number;
  images: number;
  performance: number;
  seo: number;
  rating: AuditRating;
  deductions: ScoreDeduction[];
}

export interface BrokenLinkItem {
  url: string;
  originalHref: string;
  status: number | null;
  statusText: string;
  type: 'internal' | 'external';
  isBroken: boolean;
  isRedirect: boolean;
  error?: string;
  recommendation: string;
}

export interface BrokenLinksResult {
  totalChecked: number;
  brokenCount: number;
  redirectCount: number;
  links: BrokenLinkItem[];
}

export interface ImageAuditItem {
  src: string;
  alt: string | null;
  hasAlt: boolean;
  isAltEmpty: boolean;
  width?: number;
  height?: number;
  issue: 'missing_alt' | 'empty_alt' | 'valid';
  recommendation: string;
}

export interface ImageAuditResult {
  totalImages: number;
  problematicCount: number;
  missingAltCount: number;
  emptyAltCount: number;
  images: ImageAuditItem[];
}

export interface AccessibilityIssue {
  id: string;
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  helpUrl?: string;
  selector: string;
  htmlSnippet: string;
  fixRecommendation: string;
  tags: string[];
}

export interface AccessibilityResult {
  totalIssues: number;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  issues: AccessibilityIssue[];
  notice: string;
}

export interface PerformanceOpportunity {
  title: string;
  description: string;
  savings?: string;
}

export interface PerformanceResult {
  score: number;
  firstContentfulPaintMs: number;
  largestContentfulPaintMs: number;
  totalBlockingTimeMs: number;
  cumulativeLayoutShift: number;
  speedIndexMs: number;
  domContentLoadedMs: number;
  loadTimeMs: number;
  opportunities: PerformanceOpportunity[];
  status: 'ok' | 'partial' | 'error';
  errorMessage?: string;
}

export interface SeoCheckItem {
  name: string;
  status: 'ok' | 'warning' | 'error';
  message: string;
  value?: string | number;
  recommendation?: string;
}

export interface SeoAuditResult {
  title: SeoCheckItem;
  metaDescription: SeoCheckItem;
  viewport: SeoCheckItem;
  canonical: SeoCheckItem;
  h1: SeoCheckItem;
  favicon: SeoCheckItem;
  robotsTxt: SeoCheckItem;
  sitemapXml: SeoCheckItem;
  errorsCount: number;
  warningsCount: number;
}

export interface ScanResult {
  id: string;
  url: string;
  finalUrl: string;
  timestamp: string;
  durationMs: number;
  status: ScanStatus;
  errorMessage?: string;
  scores: HealthScores;
  brokenLinks: BrokenLinksResult;
  images: ImageAuditResult;
  accessibility: AccessibilityResult;
  performance: PerformanceResult;
  seo: SeoAuditResult;
}

export interface ScanSummary {
  id: string;
  url: string;
  timestamp: string;
  durationMs: number;
  overallScore: number;
  rating: AuditRating;
  brokenLinksCount: number;
  accessibilityIssuesCount: number;
  imageIssuesCount: number;
  performanceScore: number;
  seoErrorsCount: number;
}

export interface ScanComparison {
  scan1: ScanSummary;
  scan2: ScanSummary;
  overallDiff: number;
  brokenLinksDiff: number;
  accessibilityDiff: number;
  performanceDiff: number;
  seoDiff: number;
}

export interface HealthStatus {
  status: string;
  service: string;
  version: string;
  timestamp: string;
  uptime: number;
}
