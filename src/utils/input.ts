import type { ValidationIssue } from '../domain/types.ts';

export interface SplitLine {
  /** 1-indexed line number in the original input. */
  lineNumber: number;
  /** Exact original line content without line endings. */
  raw: string;
}

export interface SplitInputResult {
  totalRawLines: number;
  blankLinesSkipped: number;
  lines: SplitLine[];
}

const ASCII_LOWERCASE_RE = /[a-z]/g;
const LINE_SPLIT_RE = /\r\n|\n|\r/;
const WHITESPACE_CHAR_RE = /\s/;

/**
 * Converts only ASCII lowercase letters ('a'–'z') to uppercase ('A'–'Z').
 * Avoids locale-sensitive Unicode case folding (e.g. 'ß' -> 'SS', 'ı' -> 'I').
 */
export function toAsciiUppercase(value: string): string {
  return value.replace(ASCII_LOWERCASE_RE, (char) => char.toUpperCase());
}

/**
 * Applies the only approved normalizations:
 * 1. Trim surrounding whitespace.
 * 2. Convert lowercase ASCII letters to uppercase.
 *
 * Does NOT insert hyphens, strip internal spaces, or replace Unicode lookalikes.
 */
export function normalizeIdentifier(raw: string): string {
  return toAsciiUppercase(raw.trim());
}

/**
 * Splits multiline input across CRLF, LF, and CR endings.
 * Ignores blank/whitespace-only lines while preserving original 1-indexed line numbers.
 */
export function splitInputLines(input: string): SplitInputResult {
  if (input.length === 0) {
    return { totalRawLines: 0, blankLinesSkipped: 0, lines: [] };
  }

  const rawLines = input.split(LINE_SPLIT_RE);
  const lines: SplitLine[] = [];
  let blankLinesSkipped = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i] ?? '';
    if (raw.trim().length === 0) {
      blankLinesSkipped += 1;
      continue;
    }
    lines.push({
      lineNumber: i + 1,
      raw,
    });
  }

  return {
    totalRawLines: rawLines.length,
    blankLinesSkipped,
    lines,
  };
}

/**
 * Formats a character's Unicode code point as e.g. 'U+2013'.
 */
export function formatCodePoint(char: string): string {
  const codePoint = char.codePointAt(0);
  if (codePoint === undefined) {
    return 'U+0000';
  }
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
}

/**
 * Reports non-ASCII characters (including emoji/astral code points without
 * splitting UTF-16 surrogate pairs), internal whitespace, and ASCII control
 * characters without modifying the value.
 */
export function inspectCharacterIssues(value: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  let pos = 0;

  for (const char of value) {
    pos += 1;
    const codePoint = char.codePointAt(0);
    if (codePoint === undefined) {
      continue;
    }

    if (codePoint > 0x7f) {
      issues.push({
        code: 'NON_ASCII_CHARACTER',
        severity: 'error',
        segment: 'format',
        position: [pos, pos],
        message: `Unexpected non-ASCII character "${char}" (${formatCodePoint(char)}) at position ${String(pos)}. Only standard ASCII characters are allowed.`,
      });
    } else if (WHITESPACE_CHAR_RE.test(char)) {
      issues.push({
        code: 'INTERNAL_WHITESPACE',
        severity: 'error',
        segment: 'format',
        position: [pos, pos],
        message: `Unexpected internal whitespace at position ${String(pos)}. Identifiers must not contain spaces or tabs.`,
      });
    } else if (codePoint < 0x20 || codePoint === 0x7f) {
      issues.push({
        code: 'CONTROL_CHARACTER',
        severity: 'error',
        segment: 'format',
        position: [pos, pos],
        message: `Unexpected control character (${formatCodePoint(char)}) at position ${String(pos)}. Only printable ASCII characters are allowed.`,
      });
    }
  }

  return issues;
}

const IST_YEAR_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
});

/**
 * Returns the current calendar year in India Standard Time (Asia/Kolkata).
 * Reuses a cached Intl.DateTimeFormat instance to avoid repeated allocation.
 */
export function getCurrentIstYear(referenceDate: Date = new Date()): number {
  const formatted = IST_YEAR_FORMATTER.format(referenceDate);
  const year = Number.parseInt(formatted, 10);
  if (Number.isNaN(year)) {
    throw new Error('Failed to determine current IST year from reference date.');
  }
  return year;
}
