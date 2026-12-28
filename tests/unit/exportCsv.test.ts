import { describe, expect, it, vi } from 'vitest';
import { validateBatch } from '../../src/domain/validation/index.ts';
import {
  buildCsvFilename,
  CSV_HEADERS,
  downloadCsvFile,
  sanitizeCsvCell,
  serializeResultsToCsv,
} from '../../src/utils/exportCsv.ts';

const DEC_2026_IST = new Date('2026-12-28T11:00:00Z');

describe('exportCsv utilities', () => {
  it('escapes commas, double quotes, and line breaks per RFC 4180', () => {
    expect(sanitizeCsvCell('simple')).toBe('simple');
    expect(sanitizeCsvCell('Maharashtra, Pune')).toBe('"Maharashtra, Pune"');
    expect(sanitizeCsvCell('He said "hello"')).toBe('"He said ""hello"""');
    expect(sanitizeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('neutralizes spreadsheet formula injection triggers (=, +, -, @, tab, CR, leading spaces)', () => {
    expect(sanitizeCsvCell('=CMD()')).toBe("'=CMD()");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-1+1')).toBe("'-1+1");
    expect(sanitizeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(sanitizeCsvCell('\t=1+1')).toBe("'\t=1+1");
    expect(sanitizeCsvCell('\r=1+1')).toBe('"\'\r=1+1"');
    expect(sanitizeCsvCell('  =HYPERLINK("http://evil")')).toBe(
      '"\'  =HYPERLINK(""http://evil"")"',
    );
    // Leading ASCII control char and Unicode NBSP before formula trigger
    expect(sanitizeCsvCell('\x01=1+1')).toBe("'\x01=1+1");
    expect(sanitizeCsvCell('\u00A0+cmd')).toBe("'\u00A0+cmd");
  });

  it('serializes the complete validated batch with 18 columns, leading zeros intact, and no spreadsheet formulas', () => {
    const input = [
      'U01110KA2015PTC000042',
      'AAA-1234',
      'AAA-1234',
      '=1+1',
      'U72900TS2024PTC123456',
    ].join('\n');

    const { results } = validateBatch(input, { referenceDate: DEC_2026_IST });
    const csv = serializeResultsToCsv(results);
    const lines = csv.split('\r\n');

    expect(lines).toHaveLength(6); // header + 5 rows
    expect(lines[0]).toBe(CSV_HEADERS.join(','));

    // Row 1: leading zeros preserved as plain values (not ="01110")
    expect(lines[1]).toContain(',01110,000042,');
    expect(lines[1]).not.toContain('="01110"');

    // Row 2: LLPIN explicit unavailable fields
    expect(lines[2]).toContain(',LLP,Not applicable,,Not encoded in LLPIN,Not encoded in LLPIN,,Limited Liability Partnership,');

    // Row 3: Duplicate of line 2
    expect(lines[3]).toContain(',2,,,');

    // Row 4: Malicious formula input neutralized in Original input & Normalized identifier
    expect(lines[4]).toContain("'=1+1,'=1+1");

    // Row 5: Unconfirmed reference status
    expect(lines[5]).toContain(',Needs review,Company,Unlisted (per CIN prefix),TS,Unconfirmed,');
  });

  it('builds a descriptive IST-dated filename and revokes temporary object URL on download', () => {
    expect(buildCsvFilename(DEC_2026_IST)).toBe('cin-llpin-validation-2026-12-28.csv');

    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL,
      revokeObjectURL,
    });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    const { results } = validateBatch('AAA-1234', { referenceDate: DEC_2026_IST });
    const filename = downloadCsvFile(results, DEC_2026_IST);

    expect(filename).toBe('cin-llpin-validation-2026-12-28.csv');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});
