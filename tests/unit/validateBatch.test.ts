import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../src/domain/validation/index.ts';

const DEC_2026_IST = new Date('2026-12-28T11:00:00Z');

describe('validateBatch', () => {
  it('handles empty and whitespace-only input safely', () => {
    expect(validateBatch('')).toEqual({
      results: [],
      summary: {
        totalRawLines: 0,
        blankLinesSkipped: 0,
        totalProcessed: 0,
        validFormatCount: 0,
        unconfirmedReferenceCount: 0,
        invalidCount: 0,
        uniqueCount: 0,
        duplicateCount: 0,
        cinCount: 0,
        llpinCount: 0,
        unknownCount: 0,
      },
    });

    const blankOnly = validateBatch('   \r\n\t\n  \r  ');
    expect(blankOnly.results).toEqual([]);
    expect(blankOnly.summary.totalRawLines).toBe(4);
    expect(blankOnly.summary.blankLinesSkipped).toBe(4);
  });

  it('supports CRLF, LF, and standalone CR while preserving line numbers, order, and raw values', () => {
    const input =
      '  l17110mh1973plc019786  \r\n\r\naaa-1234\n   \rAAA-1234\r\nAAA1234\naaa1234\rU72900TS2024PTC123456\nL17110MH1973PLC019786';

    const { results, summary } = validateBatch(input, { referenceDate: DEC_2026_IST });

    expect(results.map((r) => r.lineNumber)).toEqual([1, 3, 5, 6, 7, 8, 9]);
    expect(results[0]?.raw).toBe('  l17110mh1973plc019786  ');
    expect(results[0]?.normalized).toBe('L17110MH1973PLC019786');

    // Duplicate valid LLPIN (case-insensitive)
    expect(results[2]?.isDuplicate).toBe(true);
    expect(results[2]?.duplicateOfLine).toBe(3);

    // Duplicate invalid identifier
    expect(results[3]?.status).toBe('invalid');
    expect(results[3]?.suggestedCorrection).toBe('AAA-1234');
    expect(results[4]?.status).toBe('invalid');
    expect(results[4]?.isDuplicate).toBe(true);
    expect(results[4]?.duplicateOfLine).toBe(6);

    // Unconfirmed reference
    expect(results[5]?.status).toBe('unconfirmed_reference');

    // Duplicate valid CIN (whitespace + casing)
    expect(results[6]?.isDuplicate).toBe(true);
    expect(results[6]?.duplicateOfLine).toBe(1);

    // Summary invariants
    expect(summary.totalRawLines - summary.blankLinesSkipped).toBe(summary.totalProcessed);
    expect(
      summary.validFormatCount + summary.unconfirmedReferenceCount + summary.invalidCount,
    ).toBe(summary.totalProcessed);
    expect(summary.uniqueCount + summary.duplicateCount).toBe(summary.totalProcessed);
    expect(summary.cinCount + summary.llpinCount + summary.unknownCount).toBe(
      summary.totalProcessed,
    );
    expect(summary).toEqual({
      totalRawLines: 9,
      blankLinesSkipped: 2,
      totalProcessed: 7,
      validFormatCount: 4,
      unconfirmedReferenceCount: 1,
      invalidCount: 2,
      uniqueCount: 4,
      duplicateCount: 3,
      cinCount: 3,
      llpinCount: 4,
      unknownCount: 0,
    });
  });

  it('processes 1,000-line and 10,000-line batches without dropping any identifiers', () => {
    for (const count of [1_000, 10_000]) {
      const lines = Array.from({ length: count }, (_, i) =>
        i % 2 === 0
          ? `U72900MH2020PTC${String(i).padStart(6, '0')}`
          : `AAA-${String(i % 10_000).padStart(4, '0')}`,
      );
      const { results, summary } = validateBatch(lines.join('\n'), {
        referenceDate: DEC_2026_IST,
      });

      expect(results).toHaveLength(count);
      expect(summary.totalProcessed).toBe(count);
      expect(summary.duplicateCount).toBe(0);
      expect(summary.validFormatCount).toBe(count);
    }
  });
});
