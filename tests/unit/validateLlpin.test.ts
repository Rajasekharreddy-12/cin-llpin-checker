import { describe, expect, it } from 'vitest';
import { validateIdentifier } from '../../src/domain/validation/index.ts';
import { normalizeIdentifier } from '../../src/utils/input.ts';

describe('validateLlpin — table-driven QA suite', () => {
  it.each([
    ['AAA-1234', 'AAA', '1234', false],
    ['aaa-1234', 'AAA', '1234', false],
    ['ZZZ-9999', 'ZZZ', '9999', false],
    ['AAA-0000', 'AAA', '0000', true],
  ])('validates %s as valid_format with explicit LLP display fields', (raw, prefix, sequence, expectZeroWarning) => {
    const normalized = normalizeIdentifier(raw);
    const res = validateIdentifier(normalized);

    expect(res.kind).toBe('LLPIN');
    expect(res.status).toBe('valid_format');
    expect(res.errors).toEqual([]);
    expect(res.decodedLlpin).toEqual({
      entity: 'LLP',
      prefix,
      sequence,
      listingStatus: 'Not applicable',
      state: 'Not encoded in LLPIN',
      incorporationYear: 'Not encoded in LLPIN',
      entityType: 'Limited Liability Partnership',
    });
    expect(res.warnings.some((w) => w.code === 'LLPIN_ALL_ZERO_SEQUENCE')).toBe(
      expectZeroWarning,
    );
  });

  it.each([
    ['AAA1234', 'LLPIN_MISSING_HYPHEN', 'AAA-1234'],
    ['AA-1234', 'LLPIN_INVALID_PREFIX_LENGTH', undefined],
    ['AAAA-1234', 'LLPIN_INVALID_PREFIX_LENGTH', undefined],
    ['AAA-123', 'LLPIN_INVALID_SEQUENCE_LENGTH', undefined],
    ['AAA-12345', 'LLPIN_INVALID_SEQUENCE_LENGTH', undefined],
    ['A1A-1234', 'LLPIN_INVALID_PREFIX_CHARACTERS', undefined],
    ['AAA-12A4', 'LLPIN_INVALID_SEQUENCE_CHARACTERS', undefined],
    ['AAA--1234', 'LLPIN_MULTIPLE_HYPHENS', undefined],
    ['AAA - 1234', 'INTERNAL_WHITESPACE', undefined],
    ['AAA\u20131234', 'LLPIN_INVALID_SEPARATOR', 'AAA-1234'],
    ['AAA\u20141234', 'LLPIN_INVALID_SEPARATOR', 'AAA-1234'],
  ])('rejects %s as invalid (%s) without silently altering input', (input, expectedErrorCode, expectedSuggestion) => {
    const original = input;
    const res = validateIdentifier(input);

    expect(res.kind).toBe('LLPIN');
    expect(res.status).toBe('invalid');
    expect(res.decodedLlpin).toBeUndefined();
    expect(res.errors.some((e) => e.code === expectedErrorCode)).toBe(true);
    expect(input).toBe(original);

    if (expectedSuggestion !== undefined) {
      expect(res.suggestions).toEqual([expectedSuggestion]);
    }
  });
});
