import type { ValidationResult, ValidationStatus } from '../domain/types.ts';

export const CSV_HEADERS: readonly string[] = [
  'Original line number',
  'Original input',
  'Normalized identifier',
  'Identifier classification',
  'Validation status',
  'Entity',
  'Listing status',
  'State code',
  'State name',
  'Incorporation year',
  'Company type code',
  'Company type',
  'Industry code',
  'Registration number',
  'Duplicate of line',
  'Errors',
  'Warnings',
  'Suggested correction',
];

const FORMULA_PREFIX_CHARS = new Set(['=', '+', '-', '@', '\t', '\r']);
const NEEDS_CSV_QUOTING_RE = /[",\r\n]/;

function startsWithFormulaTrigger(value: string): boolean {
  for (const char of value) {
    if (FORMULA_PREFIX_CHARS.has(char)) {
      return true;
    }
    const codePoint = char.codePointAt(0);
    if (codePoint === undefined) {
      return false;
    }
    // Skip any leading whitespace or ASCII control characters before checking trigger
    if (/\s/.test(char) || codePoint < 0x20 || codePoint === 0x7f) {
      continue;
    }
    return false;
  }
  return false;
}

/**
 * Neutralizes spreadsheet formula injection (CSV/DDE injection) by prefixing
 * a single apostrophe when a cell begins with '=', '+', '-', '@', tab, CR,
 * or leading whitespace/control chars followed by a formula trigger.
 *
 * Note: Leading zeros (e.g. '019786', '01110') are preserved verbatim in the
 * raw UTF-8 CSV output. Spreadsheet applications such as Excel may still
 * automatically reinterpret numeric-looking CSV cells on import; this utility
 * intentionally never uses spreadsheet formulas (like ="019786") to force types.
 */
export function sanitizeCsvCell(value: string): string {
  if (value.length === 0) {
    return '';
  }

  const neutralized = startsWithFormulaTrigger(value) ? `'${value}` : value;

  if (NEEDS_CSV_QUOTING_RE.test(neutralized)) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }

  return neutralized;
}

function formatStatusLabel(status: ValidationStatus): string {
  switch (status) {
    case 'valid_format':
      return 'Valid format';
    case 'unconfirmed_reference':
      return 'Needs review';
    case 'invalid':
      return 'Invalid';
  }
}

function formatClassificationLabel(result: ValidationResult): string {
  if (result.kind === 'CIN') return 'CIN';
  if (result.kind === 'LLPIN') return 'LLPIN';
  return 'Unknown';
}

/**
 * Maps a single ValidationResult to its 18-column CSV row values.
 * Unavailable or non-encoded fields use empty strings or explicit domain values.
 */
export function formatResultToCsvRow(result: ValidationResult): string[] {
  const cin = result.decodedCin;
  const llpin = result.decodedLlpin;

  const entity = cin?.entity ?? llpin?.entity ?? '';
  const listingStatus = cin?.listingStatus ?? llpin?.listingStatus ?? '';
  const stateCode = cin?.stateCode ?? '';
  const stateName =
    cin?.stateName ??
    (cin?.stateTier === 'unconfirmed' ? 'Unconfirmed' : llpin?.state ?? '');
  const incorporationYear =
    cin?.incorporationYear !== undefined
      ? String(cin.incorporationYear)
      : llpin?.incorporationYear ?? '';
  const companyTypeCode = cin?.entityTypeCode ?? '';
  const companyType = cin?.entityType ?? llpin?.entityType ?? '';
  const industryCode = cin?.industryCode ?? '';
  const registrationNumber = cin?.registrationNumber ?? '';
  const duplicateOfLine =
    result.isDuplicate && result.duplicateOfLine !== undefined
      ? String(result.duplicateOfLine)
      : '';
  const errors = result.errors.map((e) => e.message).join(' | ');
  const warnings = result.warnings.map((w) => w.message).join(' | ');
  const suggestedCorrection = result.suggestedCorrection ?? '';

  return [
    String(result.lineNumber),
    result.raw,
    result.normalized,
    formatClassificationLabel(result),
    formatStatusLabel(result.status),
    entity,
    listingStatus,
    stateCode,
    stateName,
    incorporationYear,
    companyTypeCode,
    companyType,
    industryCode,
    registrationNumber,
    duplicateOfLine,
    errors,
    warnings,
    suggestedCorrection,
  ];
}

/**
 * Serializes the complete validated batch into an RFC 4180 UTF-8 CSV string
 * with formula-injection neutralization and original row ordering preserved.
 */
export function serializeResultsToCsv(results: readonly ValidationResult[]): string {
  const headerLine = CSV_HEADERS.map(sanitizeCsvCell).join(',');
  const dataLines = results.map((result) =>
    formatResultToCsvRow(result).map(sanitizeCsvCell).join(','),
  );

  return [headerLine, ...dataLines].join('\r\n');
}

const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Generates a descriptive filename such as `cin-llpin-validation-2026-12-28.csv`
 * using India Standard Time (Asia/Kolkata).
 */
export function buildCsvFilename(referenceDate: Date = new Date()): string {
  const datePart = IST_DATE_FORMATTER.format(referenceDate);
  return `cin-llpin-validation-${datePart}.csv`;
}

/**
 * Triggers a client-side UTF-8 CSV download and revokes the temporary object URL.
 */
export function downloadCsvFile(
  results: readonly ValidationResult[],
  referenceDate: Date = new Date(),
): string {
  const csvContent = serializeResultsToCsv(results);
  const filename = buildCsvFilename(referenceDate);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return filename;
}
