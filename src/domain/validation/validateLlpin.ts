import { inspectCharacterIssues } from '../../utils/input.ts';
import type { IdentifierValidationOutput, ValidationIssue } from '../types.ts';

const VALID_LLPIN_RE = /^([A-Z]{3})-([0-9]{4})$/;
const HYPHENLESS_LLPIN_RE = /^([A-Z]{3})([0-9]{4})$/;
const WRONG_SEPARATOR_LLPIN_RE = /^([A-Z]{3})([^-])([0-9]{4})$/;
const THREE_ASCII_LETTERS_RE = /^[A-Z]{3}$/;
const FOUR_ASCII_DIGITS_RE = /^[0-9]{4}$/;
const DASH_LIKE_SEPARATORS = new Set(['\u2013', '\u2014', '\u2212', '\u2012', '\u2015', '_']);

/**
 * Pure, deterministic domestic LLPIN format validator.
 *
 * Canonical format: three ASCII letters, a standard ASCII hyphen ('-'),
 * and four ASCII digits (e.g. AAA-1234).
 *
 * Does NOT silently insert hyphens, remove internal spaces, or replace
 * Unicode lookalikes. Does NOT infer year, state, entity size, or status.
 */
export function validateLlpin(normalized: string): IdentifierValidationOutput {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const suggestions: string[] = [];

  errors.push(...inspectCharacterIssues(normalized));

  // Valid canonical domestic LLPIN
  const validMatch = VALID_LLPIN_RE.exec(normalized);
  if (validMatch && errors.length === 0) {
    const prefix = validMatch[1] ?? '';
    const sequence = validMatch[2] ?? '';

    if (sequence === '0000') {
      warnings.push({
        code: 'LLPIN_ALL_ZERO_SEQUENCE',
        severity: 'warning',
        segment: 'sequence',
        position: [5, 8],
        message:
          'LLPIN sequence is 0000. Observed LLPIN series begin at 0001; this is a plausibility warning, not a confirmed official MCA format rule.',
      });
    }

    return {
      kind: 'LLPIN',
      status: 'valid_format',
      decodedLlpin: {
        entity: 'LLP',
        prefix,
        sequence,
        listingStatus: 'Not applicable',
        state: 'Not encoded in LLPIN',
        incorporationYear: 'Not encoded in LLPIN',
        entityType: 'Limited Liability Partnership',
      },
      errors,
      warnings,
      suggestions,
    };
  }

  // Hyphenless LLPIN (e.g. AAA1234) — rejected as invalid with explicit suggestion
  const hyphenlessMatch = HYPHENLESS_LLPIN_RE.exec(normalized);
  if (hyphenlessMatch) {
    const prefix = hyphenlessMatch[1] ?? '';
    const sequence = hyphenlessMatch[2] ?? '';
    const suggestion = `${prefix}-${sequence}`;
    errors.push({
      code: 'LLPIN_MISSING_HYPHEN',
      severity: 'error',
      segment: 'separator',
      position: [4, 4],
      message: `LLPIN is missing the required standard ASCII hyphen (-) between the prefix and numeric segment.`,
      suggestion,
    });
    suggestions.push(suggestion);

    return {
      kind: 'LLPIN',
      status: 'invalid',
      errors,
      warnings,
      suggestions,
    };
  }

  // Wrong separator at position 4 (e.g. en-dash AAA–1234, em-dash, underscore, space)
  const wrongSepMatch = WRONG_SEPARATOR_LLPIN_RE.exec(normalized);
  if (wrongSepMatch) {
    const prefix = wrongSepMatch[1] ?? '';
    const separator = wrongSepMatch[2] ?? '';
    const sequence = wrongSepMatch[3] ?? '';
    const suggestion = `${prefix}-${sequence}`;
    const isDashLike = DASH_LIKE_SEPARATORS.has(separator);

    errors.push({
      code: 'LLPIN_INVALID_SEPARATOR',
      severity: 'error',
      segment: 'separator',
      position: [4, 4],
      message: isDashLike
        ? `Invalid separator "${separator}". LLPIN requires a standard ASCII hyphen (-).`
        : `Invalid separator at position 4. LLPIN requires a standard ASCII hyphen (-).`,
      suggestion,
    });
    suggestions.push(suggestion);

    return {
      kind: 'LLPIN',
      status: 'invalid',
      errors,
      warnings,
      suggestions,
    };
  }

  // Standard hyphen-delimited structure with malformed prefix and/or sequence
  const hyphenIndex = normalized.indexOf('-');
  if (hyphenIndex !== -1) {
    const prefix = normalized.slice(0, hyphenIndex);
    const sequence = normalized.slice(hyphenIndex + 1);

    if (sequence.includes('-')) {
      errors.push({
        code: 'LLPIN_MULTIPLE_HYPHENS',
        severity: 'error',
        segment: 'separator',
        position: [1, normalized.length],
        message: 'LLPIN must contain exactly one standard ASCII hyphen (-).',
      });
    } else {
      if (prefix.length !== 3) {
        errors.push({
          code: 'LLPIN_INVALID_PREFIX_LENGTH',
          severity: 'error',
          segment: 'prefix',
          position: [1, Math.max(1, prefix.length)],
          message: `LLPIN letter prefix must contain exactly three ASCII letters; received ${String(prefix.length)} character(s) (${prefix || 'empty'}).`,
        });
      } else if (!THREE_ASCII_LETTERS_RE.test(prefix)) {
        errors.push({
          code: 'LLPIN_INVALID_PREFIX_CHARACTERS',
          severity: 'error',
          segment: 'prefix',
          position: [1, 3],
          message: `LLPIN prefix must contain only ASCII letters A–Z; received ${prefix}.`,
        });
      }

      const seqStart = hyphenIndex + 2;
      if (sequence.length !== 4) {
        errors.push({
          code: 'LLPIN_INVALID_SEQUENCE_LENGTH',
          severity: 'error',
          segment: 'sequence',
          position: [seqStart, Math.max(seqStart, normalized.length)],
          message: `LLPIN numeric segment must contain exactly four ASCII digits; received ${String(sequence.length)} character(s) (${sequence || 'empty'}).`,
        });
      } else if (!FOUR_ASCII_DIGITS_RE.test(sequence)) {
        errors.push({
          code: 'LLPIN_INVALID_SEQUENCE_CHARACTERS',
          severity: 'error',
          segment: 'sequence',
          position: [seqStart, normalized.length],
          message: `LLPIN numeric segment must contain only ASCII digits 0–9; received ${sequence}.`,
        });
      }
    }

    return {
      kind: 'LLPIN',
      status: 'invalid',
      errors,
      warnings,
      suggestions,
    };
  }

  // Fallback generic LLPIN format error
  errors.push({
    code: 'LLPIN_INVALID_FORMAT',
    severity: 'error',
    segment: 'format',
    position: [1, Math.max(1, normalized.length)],
    message:
      'Invalid LLPIN format. Expected three ASCII letters, a standard ASCII hyphen (-), and four ASCII digits (e.g. AAA-1234).',
  });

  return {
    kind: 'LLPIN',
    status: 'invalid',
    errors,
    warnings,
    suggestions,
  };
}
