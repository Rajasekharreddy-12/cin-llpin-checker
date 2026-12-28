import { describe, expect, it } from 'vitest';
import { validateIdentifier } from '../../src/domain/validation/index.ts';
import { inspectCharacterIssues, normalizeIdentifier } from '../../src/utils/input.ts';

const DEC_2026_IST = new Date('2026-12-28T11:00:00Z');

describe('Unicode, control characters, and security edge cases', () => {
  it('rejects Cyrillic and Greek homoglyphs in CIN and LLPIN', () => {
    // Cyrillic 'М' (U+041C) at pos 7
    const cyrillicCin = validateIdentifier('L17110\u041CH1973PLC019786', {
      referenceDate: DEC_2026_IST,
    });
    expect(cyrillicCin.status).toBe('invalid');
    expect(cyrillicCin.errors.some((e) => e.code === 'NON_ASCII_CHARACTER')).toBe(true);
    expect(cyrillicCin.decodedCin?.stateName).toBeUndefined();

    // Greek 'Α' (U+0391) at pos 1
    const greekLlpin = validateIdentifier('\u0391AA-1234');
    expect(greekLlpin.status).toBe('invalid');
    expect(greekLlpin.errors.some((e) => e.code === 'NON_ASCII_CHARACTER')).toBe(true);
  });

  it('rejects full-width Latin letters and digits', () => {
    // Full-width 'Ａ' (U+FF21) and '１' (U+FF11)
    const res = validateIdentifier('\uFF21AA-\uFF11234');
    expect(res.status).toBe('invalid');
    expect(res.errors.some((e) => e.code === 'NON_ASCII_CHARACTER')).toBe(true);
  });

  it('rejects zero-width spaces and internal non-breaking spaces / BOM', () => {
    for (const bad of [
      '\u200BL17110MH1973PLC019786',
      'AAA\u200B-1234',
      'AAA\u00A01234',
      'L17110\uFEFFMH1973PLC019786',
    ]) {
      const res = validateIdentifier(bad, { referenceDate: DEC_2026_IST });
      expect(res.status).toBe('invalid');
      expect(res.errors.some((e) => e.code === 'NON_ASCII_CHARACTER')).toBe(true);
    }
  });

  it('reports emoji as a single code-point error instead of two broken UTF-16 surrogates (regression)', () => {
    const issues = inspectCharacterIssues('AAA-1234😀');
    expect(issues).toHaveLength(1);
    expect(issues[0]?.code).toBe('NON_ASCII_CHARACTER');
    expect(issues[0]?.position).toEqual([9, 9]);
    expect(issues[0]?.message).toContain('U+1F600');
  });

  it('rejects Unicode dash variants (en-dash, em-dash, minus sign, figure dash)', () => {
    for (const dash of ['\u2013', '\u2014', '\u2212', '\u2012', '\u2015']) {
      const res = validateIdentifier(`AAA${dash}1234`);
      expect(res.status).toBe('invalid');
      expect(res.errors.some((e) => e.code === 'NON_ASCII_CHARACTER')).toBe(true);
      expect(res.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(true);
      expect(res.suggestions).toEqual(['AAA-1234']);
    }
  });

  it('rejects ASCII null and control characters with explicit diagnostic (regression)', () => {
    const issues = inspectCharacterIssues('AAA\x001234');
    expect(issues).toHaveLength(1);
    expect(issues[0]?.code).toBe('CONTROL_CHARACTER');
    expect(issues[0]?.position).toEqual([4, 4]);
    expect(issues[0]?.message).toContain('U+0000');

    const res = validateIdentifier('AAA\x001234');
    expect(res.status).toBe('invalid');
    expect(res.errors.some((e) => e.code === 'CONTROL_CHARACTER')).toBe(true);
  });

  it('does not execute or crash on HTML/script-like strings or extremely long lines', () => {
    const xss = '<script>alert("xss")</script>';
    const xssRes = validateIdentifier(xss, { referenceDate: DEC_2026_IST });
    expect(xssRes.kind).toBe('UNKNOWN');
    expect(xssRes.status).toBe('invalid');

    const longLine = 'A'.repeat(10_000);
    const longRes = validateIdentifier(longLine, { referenceDate: DEC_2026_IST });
    expect(longRes.kind).toBe('UNKNOWN');
    expect(longRes.status).toBe('invalid');
    expect(longRes.errors[0]?.position).toEqual([1, 10_000]);
  });

  it('avoids locale-sensitive Unicode case folding during normalization', () => {
    expect(normalizeIdentifier('aa\u0131-1234')).toBe('AA\u0131-1234');
    expect(normalizeIdentifier('a\u00DF-1234')).toBe('A\u00DF-1234');
  });
});
