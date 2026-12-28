import { ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE_OPTIONS = [25, 50, 100] as const;

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  startItem: number;
  endItem: number;
  totalMatching: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function PaginationControls({
  currentPage,
  totalPages,
  pageSize,
  startItem,
  endItem,
  totalMatching,
  onPageChange,
  onPageSizeChange,
}: PaginationControlsProps) {
  if (totalMatching === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Results pagination"
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs text-[var(--text-secondary)]">
        Showing{' '}
        <span className="font-mono font-semibold text-[var(--text-primary)]">
          {startItem.toLocaleString()}–{endItem.toLocaleString()}
        </span>{' '}
        of{' '}
        <span className="font-mono font-semibold text-[var(--text-primary)]">
          {totalMatching.toLocaleString()}
        </span>{' '}
        matching {totalMatching === 1 ? 'result' : 'results'}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="page-size-select"
            className="text-xs text-[var(--text-muted)]"
          >
            Per page
          </label>
          <select
            id="page-size-select"
            value={pageSize}
            onChange={(event) => {
              onPageSizeChange(Number(event.target.value));
            }}
            className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-tint-strong)]"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              onPageChange(currentPage - 1);
            }}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </button>

          <span className="font-mono text-xs text-[var(--text-secondary)]">
            Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              onPageChange(currentPage + 1);
            }}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
}
