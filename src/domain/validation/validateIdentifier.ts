import { inspectCharacterIssues } from '../../utils/input.ts';
import type { IdentifierValidationOutput, ValidationOptions } from '../types.ts';
import { detectOtherIdentifier } from './detectOtherIdentifier.ts';
import { validateCin } from './validateCin.ts';
import { validateLlpin } from './validateLlpin.ts';

const CIN_LENGTH = 21;
const LLPIN_CANDIDATE_HYPHENLESS_RE = /^[A-Z]{3}[0-9]{4}$/;
const LLPIN_CANDIDATE_WRONG_SEP_RE = /^[A-Z]{3}[^0-9A-Z][0-9]{4}$/;
const LLPIN_CANDIDATE_WITH_HYPHEN_RE = /^[A-Z0-9\s]{0,6}-[A-Z0-9\s]{0,7}$/;
const CIN_CANDIDATE_PREFIX_RE =
  /^(?:[A-Z]{1,2}[0-9]{5}(?:\s|[A-Z]{2})|[0-9]{5}[A-Z]{2}[0-9]{3,4})/;

/**
 * Classifies a normalized identifier string and routes it to the appropriate
 * validator without silently modifying the input.
 */
export function validateIdentifier(
  normalized: string,
  options: ValidationOptions = {},
): IdentifierValidationOutput {
  if (normalized.length === 0) {
    return {
      kind: 'UNKNOWN',
      status: 'invalid',
      errors: [
        {
          code: 'EMPTY_IDENTIFIER',
          severity: 'error',
          segment: 'format',
          message: 'Identifier is empty.',
        },
      ],
      warnings: [],
      suggestions: [],
    };
  }

  // Known non-CIN/non-LLPIN Indian identifiers (FCRN, PAN, GSTIN, DIN)
  const otherIssue = detectOtherIdentifier(normalized);
  if (otherIssue) {
    return {
      kind: 'UNKNOWN',
      status: 'invalid',
      errors: [otherIssue],
      warnings: [],
      suggestions: [],
    };
  }

  // LLPIN candidates (canonical, hyphenless, wrong separator, malformed hyphenated)
  if (
    LLPIN_CANDIDATE_HYPHENLESS_RE.test(normalized) ||
    LLPIN_CANDIDATE_WRONG_SEP_RE.test(normalized) ||
    (normalized.includes('-') &&
      normalized.length <= 14 &&
      (LLPIN_CANDIDATE_WITH_HYPHEN_RE.test(normalized) ||
        normalized.split('-').length > 2))
  ) {
    return validateLlpin(normalized);
  }

  // CIN candidates: exact 21 chars (no hyphen) or clearly CIN-like pattern (including missing/extra leading char or internal whitespace)
  if (
    (normalized.length === CIN_LENGTH && !normalized.includes('-')) ||
    (normalized.length >= 16 &&
      normalized.length <= 26 &&
      CIN_CANDIDATE_PREFIX_RE.test(normalized))
  ) {
    return validateCin(normalized, options);
  }

  // Unrecognized identifier format
  const charIssues = inspectCharacterIssues(normalized);
  return {
    kind: 'UNKNOWN',
    status: 'invalid',
    errors: [
      ...charIssues,
      {
        code: 'UNKNOWN_IDENTIFIER_FORMAT',
        severity: 'error',
        segment: 'format',
        position: [1, normalized.length],
        message:
          'Unrecognized identifier format. Enter a 21-character CIN (e.g. L17110MH1973PLC019786) or a domestic LLPIN (e.g. AAA-1234).',
      },
    ],
    warnings: [],
    suggestions: [],
  };
}
