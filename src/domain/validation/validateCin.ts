import { COMPANY_TYPE_MAP } from '../../data/companyTypes.ts';
import { STATE_CODE_MAP } from '../../data/stateCodes.ts';
import { getCurrentIstYear, inspectCharacterIssues } from '../../utils/input.ts';
import type {
  DecodedCin,
  IdentifierValidationOutput,
  ValidationIssue,
  ValidationOptions,
} from '../types.ts';

const CIN_LENGTH = 21;
const FIVE_ASCII_DIGITS_RE = /^[0-9]{5}$/;
const TWO_ASCII_LETTERS_RE = /^[A-Z]{2}$/;
const FOUR_ASCII_DIGITS_RE = /^[0-9]{4}$/;
const THREE_ASCII_LETTERS_RE = /^[A-Z]{3}$/;
const SIX_ASCII_DIGITS_RE = /^[0-9]{6}$/;

/**
 * Earliest Indian statute for registering joint-stock companies (Act XLIII of 1850).
 * Used strictly as a non-blocking plausibility warning — NOT an official MCA cutoff.
 */
const JOINT_STOCK_ACT_YEAR = 1850;

/**
 * Pure, deterministic CIN format validator and segment decoder.
 * Validates all 6 segments independently when length permits positional parsing
 * and returns every identifiable error instead of stopping at the first failure.
 *
 * Format validity NEVER verifies actual MCA registration or active company status.
 */
export function validateCin(
  normalized: string,
  options: ValidationOptions = {},
): IdentifierValidationOutput {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const suggestions: string[] = [];

  errors.push(...inspectCharacterIssues(normalized));

  if (normalized.length !== CIN_LENGTH) {
    errors.push({
      code: 'CIN_INVALID_LENGTH',
      severity: 'error',
      segment: 'format',
      position: [1, Math.max(1, normalized.length)],
      message: `CIN must be exactly ${String(CIN_LENGTH)} characters long; received ${String(normalized.length)}.`,
    });

    return {
      kind: 'CIN',
      status: 'invalid',
      errors,
      warnings,
      suggestions,
    };
  }

  const listingChar = normalized.slice(0, 1);
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearSlice = normalized.slice(8, 12);
  const companyTypeCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  const decoded: DecodedCin = { entity: 'Company' };
  let hasUnconfirmedReference = false;

  // Position 1: Listing indicator (L or U)
  if (listingChar === 'L') {
    decoded.listingCode = 'L';
    decoded.listingStatus = 'Listed (per CIN prefix)';
  } else if (listingChar === 'U') {
    decoded.listingCode = 'U';
    decoded.listingStatus = 'Unlisted (per CIN prefix)';
  } else {
    errors.push({
      code: 'CIN_INVALID_LISTING_INDICATOR',
      severity: 'error',
      segment: 'listingStatus',
      position: [1, 1],
      message: `Listing indicator must be L or U; received ${listingChar}.`,
    });
  }

  // Positions 2–6: Five-digit industry code (leading zeros preserved)
  if (FIVE_ASCII_DIGITS_RE.test(industryCode)) {
    decoded.industryCode = industryCode;
    if (industryCode === '00000') {
      warnings.push({
        code: 'CIN_ALL_ZERO_INDUSTRY_CODE',
        severity: 'warning',
        segment: 'industryCode',
        position: [2, 6],
        message:
          'Industry code is 00000. This is a plausibility warning, not an official MCA format rule.',
      });
    }
  } else {
    errors.push({
      code: 'CIN_INVALID_INDUSTRY_CODE',
      severity: 'error',
      segment: 'industryCode',
      position: [2, 6],
      message: `Industry code must contain exactly five digits; received ${industryCode}.`,
    });
  }

  // Positions 7–8: Two-letter state or regional RoC code
  if (TWO_ASCII_LETTERS_RE.test(stateCode)) {
    const stateRecord = STATE_CODE_MAP.get(stateCode);
    if (!stateRecord) {
      errors.push({
        code: 'CIN_UNKNOWN_STATE_CODE',
        severity: 'error',
        segment: 'stateCode',
        position: [7, 8],
        message: `State code ${stateCode} is not recognized by the supported registry.`,
      });
    } else if (stateRecord.tier === 'unconfirmed') {
      hasUnconfirmedReference = true;
      decoded.stateCode = stateRecord.code;
      decoded.stateTier = 'unconfirmed';
      decoded.stateNote = stateRecord.notes ?? stateRecord.provenance;
      warnings.push({
        code: 'CIN_UNCONFIRMED_STATE_CODE',
        severity: 'warning',
        segment: 'stateCode',
        position: [7, 8],
        message: `State code ${stateCode} appears in third-party references (${stateRecord.name}) but is not confirmed against official MCA records. It is neither unconditionally valid nor confirmed nonexistent.`,
      });
    } else {
      decoded.stateCode = stateRecord.code;
      decoded.stateName = stateRecord.name;
      decoded.stateTier = stateRecord.tier;
      if (stateRecord.notes) {
        decoded.stateNote = stateRecord.notes;
      }
      if (stateRecord.tier === 'historically_observed') {
        warnings.push({
          code: 'CIN_HISTORICAL_STATE_CODE',
          severity: 'info',
          segment: 'stateCode',
          position: [7, 8],
          message: `${stateCode} is a historically observed or regional RoC code mapped to ${stateRecord.name}.`,
        });
      }
    }
  } else {
    errors.push({
      code: 'CIN_INVALID_STATE_FORMAT',
      severity: 'error',
      segment: 'stateCode',
      position: [7, 8],
      message: `State code must contain exactly two ASCII letters; received ${stateCode}.`,
    });
  }

  // Positions 9–12: Four-digit incorporation year (IST-aware future-year check)
  if (FOUR_ASCII_DIGITS_RE.test(yearSlice)) {
    const year = Number.parseInt(yearSlice, 10);
    const currentIstYear =
      options.referenceIstYear ?? getCurrentIstYear(options.referenceDate);

    if (year === 0) {
      errors.push({
        code: 'CIN_YEAR_ZERO',
        severity: 'error',
        segment: 'incorporationYear',
        position: [9, 12],
        message: 'Incorporation year cannot be 0000.',
      });
    } else if (year > currentIstYear) {
      errors.push({
        code: 'CIN_YEAR_FUTURE',
        severity: 'error',
        segment: 'incorporationYear',
        position: [9, 12],
        message: `Incorporation year ${yearSlice} cannot be in the future (current IST year: ${String(currentIstYear)}).`,
      });
    } else {
      decoded.incorporationYear = year;
      if (year < JOINT_STOCK_ACT_YEAR) {
        warnings.push({
          code: 'CIN_YEAR_PRE_1850',
          severity: 'warning',
          segment: 'incorporationYear',
          position: [9, 12],
          message: `Incorporation year ${yearSlice} pre-dates India's Joint Stock Companies Act, 1850. This is a plausibility warning, not an official MCA format rule.`,
        });
      }
    }
  } else {
    errors.push({
      code: 'CIN_INVALID_YEAR_FORMAT',
      severity: 'error',
      segment: 'incorporationYear',
      position: [9, 12],
      message: `Incorporation year must contain exactly four digits; received ${yearSlice}.`,
    });
  }

  // Positions 13–15: Three-letter company type code
  if (THREE_ASCII_LETTERS_RE.test(companyTypeCode)) {
    const companyTypeRecord = COMPANY_TYPE_MAP.get(companyTypeCode);
    if (!companyTypeRecord) {
      errors.push({
        code: 'CIN_UNKNOWN_COMPANY_TYPE',
        severity: 'error',
        segment: 'companyType',
        position: [13, 15],
        message: `Company type code ${companyTypeCode} is not recognized.`,
      });
    } else {
      decoded.entityTypeCode = companyTypeRecord.code;
      decoded.entityType = companyTypeRecord.name;
    }
  } else {
    errors.push({
      code: 'CIN_INVALID_COMPANY_TYPE_FORMAT',
      severity: 'error',
      segment: 'companyType',
      position: [13, 15],
      message: `Company type code must contain exactly three ASCII letters; received ${companyTypeCode}.`,
    });
  }

  // Positions 16–21: Six-digit registration number (leading zeros preserved)
  if (SIX_ASCII_DIGITS_RE.test(registrationNumber)) {
    decoded.registrationNumber = registrationNumber;
    if (registrationNumber === '000000') {
      warnings.push({
        code: 'CIN_ALL_ZERO_REGISTRATION_NUMBER',
        severity: 'warning',
        segment: 'registrationNumber',
        position: [16, 21],
        message:
          'Registration number is 000000. This is a plausibility warning, not an official MCA format rule.',
      });
    }
  } else {
    errors.push({
      code: 'CIN_INVALID_REGISTRATION_NUMBER',
      severity: 'error',
      segment: 'registrationNumber',
      position: [16, 21],
      message: `Registration number must contain exactly six digits; received ${registrationNumber}.`,
    });
  }

  const hasDecodedSegment =
    decoded.listingCode !== undefined ||
    decoded.industryCode !== undefined ||
    decoded.stateCode !== undefined ||
    decoded.incorporationYear !== undefined ||
    decoded.entityTypeCode !== undefined ||
    decoded.registrationNumber !== undefined;

  const status =
    errors.length > 0
      ? 'invalid'
      : hasUnconfirmedReference
        ? 'unconfirmed_reference'
        : 'valid_format';

  return {
    kind: 'CIN',
    status,
    ...(hasDecodedSegment ? { decodedCin: decoded } : {}),
    errors,
    warnings,
    suggestions,
  };
}
