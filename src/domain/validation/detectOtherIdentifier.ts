import type { ValidationIssue } from '../types.ts';

const FCRN_RE = /^F[0-9]{5}$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const DIN_RE = /^[0-9]{8}$/;

/**
 * Provides helpful diagnostics when an unsupported identifier matches a known
 * Indian corporate/tax registration format.
 *
 * Note: Foreign LLPIN (FLLPIN) is intentionally NOT matched by regex because
 * no authoritative public format specification was confirmed during research.
 */
export function detectOtherIdentifier(normalized: string): ValidationIssue | null {
  if (FCRN_RE.test(normalized)) {
    return {
      code: 'UNSUPPORTED_FCRN',
      severity: 'error',
      segment: 'format',
      position: [1, normalized.length],
      message:
        'Matches a Foreign Company Registration Number (FCRN) pattern. Foreign company identifiers are outside the scope of this CIN & LLPIN checker.',
    };
  }

  if (PAN_RE.test(normalized)) {
    return {
      code: 'UNSUPPORTED_PAN',
      severity: 'error',
      segment: 'format',
      position: [1, normalized.length],
      message:
        'Looks like a 10-character Permanent Account Number (PAN), not a CIN or LLPIN.',
    };
  }

  if (GSTIN_RE.test(normalized)) {
    return {
      code: 'UNSUPPORTED_GSTIN',
      severity: 'error',
      segment: 'format',
      position: [1, normalized.length],
      message:
        'Looks like a 15-character GSTIN, not a CIN or LLPIN.',
    };
  }

  if (DIN_RE.test(normalized)) {
    return {
      code: 'UNSUPPORTED_DIN',
      severity: 'error',
      segment: 'format',
      position: [1, normalized.length],
      message:
        'Looks like an 8-digit Director/Designated Partner Identification Number (DIN/DPIN), not a CIN or LLPIN.',
    };
  }

  return null;
}
