import { ImageAuditItem, ImageAuditResult } from '../types/index.js';

export interface RawImage {
  src: string;
  alt: string | null;
  hasAlt: boolean;
  width?: number;
  height?: number;
  role?: string | null;
  ariaHidden?: string | null;
}

/**
 * Audits image tags on the page for missing or empty alt attributes.
 */
export function auditImages(rawImages: RawImage[], baseUrl: string): ImageAuditResult {
  const images: ImageAuditItem[] = [];
  let problematicCount = 0;
  let missingAltCount = 0;
  let emptyAltCount = 0;

  for (const img of rawImages) {
    let resolvedSrc = img.src || '';
    if (resolvedSrc && !resolvedSrc.startsWith('data:')) {
      try {
        resolvedSrc = new URL(resolvedSrc, baseUrl).href;
      } catch (_e) {
        // keep raw src if resolution fails
      }
    }

    const hasAlt = img.hasAlt;
    const rawAlt = img.alt;
    const isAltEmpty = hasAlt && (rawAlt === null || rawAlt.trim().length === 0);
    const isPurelyDecorative = img.role === 'presentation' || img.ariaHidden === 'true';

    let issue: 'missing_alt' | 'empty_alt' | 'valid' = 'valid';
    let recommendation = 'Image has appropriate alternative text.';

    if (!hasAlt) {
      issue = 'missing_alt';
      missingAltCount++;
      problematicCount++;
      recommendation = 'Add a descriptive alt attribute explaining the image context for screen readers and search engines.';
    } else if (isAltEmpty) {
      if (isPurelyDecorative) {
        issue = 'valid';
        recommendation = 'Decorative image correctly uses empty alt and aria-hidden/presentation role.';
      } else {
        issue = 'empty_alt';
        emptyAltCount++;
        problematicCount++;
        recommendation = 'Alt attribute is empty. If this image conveys meaning, provide a descriptive label. If decorative, mark role="presentation".';
      }
    }

    images.push({
      src: resolvedSrc || '(inline or missing src)',
      alt: rawAlt,
      hasAlt,
      isAltEmpty,
      width: img.width,
      height: img.height,
      issue,
      recommendation,
    });
  }

  return {
    totalImages: images.length,
    problematicCount,
    missingAltCount,
    emptyAltCount,
    images,
  };
}
