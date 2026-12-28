import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../src/domain/validation/index.ts';
import {
  filterAndSearchResults,
  paginateResults,
} from '../../src/utils/resultsFilter.ts';

const DEC_2026_IST = new Date('2026-12-28T11:00:00Z');

describe('resultsFilter & pagination utilities', () => {
  const sampleInput = [
    'L17110MH1973PLC019786',
    'U29299PN2002PTC017405',
    'aaa-1234',
    'U72900TS2024PTC123456',
    'AAA1234',
    'AAA-1234',
  ].join('\n');

  const { results } = validateBatch(sampleInput, { referenceDate: DEC_2026_IST });

  it('filters by each status while preserving original order and duplicate metadata', () => {
    const valid = filterAndSearchResults(results, 'valid_format', '');
    expect(valid.map((r) => r.lineNumber)).toEqual([1, 2, 3, 6]);
    expect(valid[3]?.isDuplicate).toBe(true);
    expect(valid[3]?.duplicateOfLine).toBe(3);

    const invalid = filterAndSearchResults(results, 'invalid', '');
    expect(invalid.map((r) => r.lineNumber)).toEqual([5]);

    const review = filterAndSearchResults(results, 'unconfirmed_reference', '');
    expect(review.map((r) => r.lineNumber)).toEqual([4]);
  });

  it('searches case-insensitively across raw, normalized, state, company type, year, entity, and error messages', () => {
    // Original raw lowercase
    expect(filterAndSearchResults(results, 'all', 'aaa-1234').map((r) => r.lineNumber)).toEqual([3, 6]);
    // State name
    expect(filterAndSearchResults(results, 'all', 'pune').map((r) => r.lineNumber)).toEqual([2]);
    // Company type
    expect(filterAndSearchResults(results, 'all', 'public limited').map((r) => r.lineNumber)).toEqual([1]);
    // Incorporation year
    expect(filterAndSearchResults(results, 'all', '1973').map((r) => r.lineNumber)).toEqual([1]);
    // Entity classification
    expect(filterAndSearchResults(results, 'all', 'LLP').map((r) => r.lineNumber)).toEqual([3, 5, 6]);
    // Validation error message
    expect(filterAndSearchResults(results, 'all', 'missing the required').map((r) => r.lineNumber)).toEqual([5]);
    // Combined status filter + search
    expect(filterAndSearchResults(results, 'valid_format', 'pune').map((r) => r.lineNumber)).toEqual([2]);
    expect(filterAndSearchResults(results, 'invalid', 'pune')).toEqual([]);
  });

  it('clamps out-of-range page numbers and slices accurately', () => {
    const items = Array.from({ length: 60 }, (_, i) => i + 1);

    const page1 = paginateResults(items, 1, 25);
    expect(page1.items).toHaveLength(25);
    expect(page1.startItem).toBe(1);
    expect(page1.endItem).toBe(25);
    expect(page1.totalPages).toBe(3);

    const page3 = paginateResults(items, 3, 25);
    expect(page3.items).toHaveLength(10);
    expect(page3.startItem).toBe(51);
    expect(page3.endItem).toBe(60);

    // Clamped high page
    const clamped = paginateResults(items, 99, 25);
    expect(clamped.currentPage).toBe(3);

    // Empty items
    const empty = paginateResults([], 2, 25);
    expect(empty).toEqual({
      items: [],
      currentPage: 1,
      totalPages: 1,
      startItem: 0,
      endItem: 0,
    });
  });
});
