import { Download, Search, X } from 'lucide-react';
import type { BatchSummary } from '../domain/types.ts';
import type { StatusFilter } from '../utils/resultsFilter.ts';

interface ResultsToolbarProps {
  summary: BatchSummary;
  activeFilter: StatusFilter;
  searchQuery: string;
  matchingCount: number;
  isStale: boolean;
  onFilterChange: (filter: StatusFilter) => void;
  onSearchChange: (query: string) => void;
  onExportCsv: () => void;
}

export function ResultsToolbar({
  summary,
  activeFilter,
  searchQuery,
  matchingCount,
  isStale,
  onFilterChange,
  onSearchChange,
  onExportCsv,
}: ResultsToolbarProps) {
  const filters: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: summary.totalProcessed },
    { id: 'valid_format', label: 'Valid format', count: summary.validFormatCount },
    { id: 'invalid', label: 'Invalid', count: summary.invalidCount },
    { id: 'unconfirmed_reference', label: 'Needs review', count: summary.unconfirmedReferenceCount },
  ];

  const exportDisabled = isStale || summary.totalProcessed === 0;

  return (
    <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-[var(--shadow-card)] sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Status filter pills */}
        <div
          role="group"
          aria-label="Filter results by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  onFilterChange(filter.id);
                }}
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0 font-mono text-[11px] ${
                    isActive
                      ? 'bg-white/90 text-[var(--brand-primary)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {filter.count.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Export All CSV action */}
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={exportDisabled}
            title={
              isStale
                ? 'Check identifiers again before exporting updated results'
                : `Export all ${String(summary.totalProcessed)} checked results as CSV`
            }
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Export all ({summary.totalProcessed.toLocaleString()}) CSV</span>
          </button>
        </div>
      </div>

      {/* Compact search input + matching count */}
      <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="results-search" className="sr-only">
            Search within results
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id="results-search"
            type="text"
            value={searchQuery}
            onChange={(event) => {
              onSearchChange(event.target.value);
            }}
            placeholder="Search ID, state, company type, year, or error..."
            className="block min-h-[40px] w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] py-1.5 pr-10 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-tint-strong)]"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                onSearchChange('');
              }}
              className="absolute top-1/2 right-1 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <p
          aria-live="polite"
          className="text-xs font-medium text-[var(--text-muted)]"
        >
          {matchingCount === 1
            ? '1 matching result'
            : `${matchingCount.toLocaleString()} matching results`}
        </p>
      </div>
    </div>
  );
}
