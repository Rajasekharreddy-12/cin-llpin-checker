import type { ValidationResult, ValidationStatus } from '../domain/types.ts';

export type StatusFilter = 'all' | ValidationStatus;

function getResultSearchTokens(result: ValidationResult): string[] {
  const tokens: string[] = [
    result.raw,
    result.normalized,
    result.kind,
  ];

  if (result.decodedCin) {
    const c = result.decodedCin;
    tokens.push(c.entity);
    if (c.stateCode) tokens.push(c.stateCode);
    if (c.stateName) tokens.push(c.stateName);
    if (c.entityType) tokens.push(c.entityType);
    if (c.entityTypeCode) tokens.push(c.entityTypeCode);
    if (c.incorporationYear !== undefined) tokens.push(String(c.incorporationYear));
  }

  if (result.decodedLlpin) {
    const l = result.decodedLlpin;
    tokens.push(l.entity, l.entityType);
  }

  for (const err of result.errors) {
    tokens.push(err.message);
  }

  return tokens;
}

/**
 * Pure filter + case-insensitive search over a validated batch.
 * Preserves original result order, line numbers, and duplicate metadata.
 */
export function filterAndSearchResults(
  results: readonly ValidationResult[],
  statusFilter: StatusFilter,
  searchQuery: string,
): ValidationResult[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return results.filter((result) => {
    if (statusFilter !== 'all' && result.status !== statusFilter) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const tokens = getResultSearchTokens(result);
    return tokens.some((token) => token.toLowerCase().includes(normalizedQuery));
  });
}

export interface PageSlice<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  startItem: number;
  endItem: number;
}

/**
 * Clamps page number to valid bounds and slices the matching results.
 */
export function paginateResults<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number,
): PageSlice<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  if (items.length === 0) {
    return {
      items: [],
      currentPage: 1,
      totalPages: 1,
      startItem: 0,
      endItem: 0,
    };
  }

  const startIndex = (currentPage - 1) * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, items.length);

  return {
    items: items.slice(startIndex, endIndex),
    currentPage,
    totalPages,
    startItem: startIndex + 1,
    endItem: endIndex,
  };
}
