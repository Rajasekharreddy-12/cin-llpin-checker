import { getCurrentIstYear, normalizeIdentifier, splitInputLines } from '../../utils/input.ts';
import type {
  BatchSummary,
  BatchValidationResult,
  ValidationOptions,
  ValidationResult,
} from '../types.ts';
import { validateIdentifier } from './validateIdentifier.ts';

/**
 * Validates a multiline batch of CIN/LLPIN identifiers in O(n) time.
 *
 * - Preserves original line numbers while skipping blank lines.
 * - Preserves input order and duplicate occurrences (linking back to first occurrence).
 * - Uses a Map for O(1) duplicate lookup rather than scanning previous results.
 * - Never silently truncates identifiers or batches.
 */
export function validateBatch(
  input: string,
  options: ValidationOptions = {},
): BatchValidationResult {
  const { totalRawLines, blankLinesSkipped, lines } = splitInputLines(input);
  const seenFirstLine = new Map<string, number>();
  const results: ValidationResult[] = [];
  const effectiveOptions: ValidationOptions =
    lines.length > 0 && options.referenceIstYear === undefined
      ? {
          ...options,
          referenceIstYear: getCurrentIstYear(options.referenceDate),
        }
      : options;

  let validFormatCount = 0;
  let unconfirmedReferenceCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  let cinCount = 0;
  let llpinCount = 0;
  let unknownCount = 0;

  for (const line of lines) {
    const normalized = normalizeIdentifier(line.raw);
    const firstLine = seenFirstLine.get(normalized);
    const isDuplicate = firstLine !== undefined;

    if (!isDuplicate) {
      seenFirstLine.set(normalized, line.lineNumber);
    } else {
      duplicateCount += 1;
    }

    const output = validateIdentifier(normalized, effectiveOptions);

    if (output.status === 'valid_format') {
      validFormatCount += 1;
    } else if (output.status === 'unconfirmed_reference') {
      unconfirmedReferenceCount += 1;
    } else {
      invalidCount += 1;
    }

    if (output.kind === 'CIN') {
      cinCount += 1;
    } else if (output.kind === 'LLPIN') {
      llpinCount += 1;
    } else {
      unknownCount += 1;
    }

    const primarySuggestion =
      output.suggestions[0] ??
      output.errors.find((issue) => issue.suggestion !== undefined)?.suggestion;

    const result: ValidationResult = {
      lineNumber: line.lineNumber,
      raw: line.raw,
      normalized,
      kind: output.kind,
      status: output.status,
      ...(output.decodedCin ? { decodedCin: output.decodedCin } : {}),
      ...(output.decodedLlpin ? { decodedLlpin: output.decodedLlpin } : {}),
      errors: output.errors,
      warnings: output.warnings,
      ...(primarySuggestion !== undefined
        ? { suggestedCorrection: primarySuggestion }
        : {}),
      isDuplicate,
      ...(isDuplicate ? { duplicateOfLine: firstLine } : {}),
    };

    results.push(result);
  }

  const summary: BatchSummary = {
    totalRawLines,
    blankLinesSkipped,
    totalProcessed: results.length,
    validFormatCount,
    unconfirmedReferenceCount,
    invalidCount,
    uniqueCount: seenFirstLine.size,
    duplicateCount,
    cinCount,
    llpinCount,
    unknownCount,
  };

  return { results, summary };
}
