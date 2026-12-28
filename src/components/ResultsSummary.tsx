import type { BatchSummary } from '../domain/types.ts';

interface ResultsSummaryProps {
  summary: BatchSummary;
}

export function ResultsSummary({ summary }: ResultsSummaryProps) {
  const showNeedsReview = summary.unconfirmedReferenceCount > 0;

  return (
    <section
      aria-label="Validation summary"
      aria-live="polite"
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--shadow-card)] sm:px-5"
    >
      <div
        className={`grid gap-3 ${
          showNeedsReview ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total checked</p>
          <p className="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {summary.totalProcessed.toLocaleString()}
          </p>
        </div>

        <div className="min-w-0 border-l border-[var(--border)] pl-3 sm:pl-4">
          <p className="text-xs font-medium text-[var(--valid-fg)]">Valid format</p>
          <p className="mt-0.5 font-mono text-xl font-semibold text-[var(--valid-fg)]">
            {summary.validFormatCount.toLocaleString()}
          </p>
        </div>

        <div
          className={`min-w-0 ${
            showNeedsReview ? 'sm:border-l sm:border-[var(--border)] sm:pl-4' : 'border-l border-[var(--border)] pl-3 sm:pl-4'
          }`}
        >
          <p className="text-xs font-medium text-[var(--invalid-fg)]">Invalid</p>
          <p className="mt-0.5 font-mono text-xl font-semibold text-[var(--invalid-fg)]">
            {summary.invalidCount.toLocaleString()}
          </p>
        </div>

        {showNeedsReview && (
          <div className="min-w-0 border-l border-[var(--border)] pl-3 sm:pl-4">
            <p className="text-xs font-medium text-[var(--review-fg)]">Needs review</p>
            <p className="mt-0.5 font-mono text-xl font-semibold text-[var(--review-fg)]">
              {summary.unconfirmedReferenceCount.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {(summary.duplicateCount > 0 || summary.blankLinesSkipped > 0) && (
        <p className="mt-3 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text-muted)]">
          {summary.duplicateCount > 0 && (
            <span>
              {summary.duplicateCount.toLocaleString()} duplicate{' '}
              {summary.duplicateCount === 1 ? 'entry' : 'entries'} preserved in place
            </span>
          )}
          {summary.duplicateCount > 0 && summary.blankLinesSkipped > 0 && ' · '}
          {summary.blankLinesSkipped > 0 && (
            <span>
              {summary.blankLinesSkipped.toLocaleString()} blank{' '}
              {summary.blankLinesSkipped === 1 ? 'line' : 'lines'} skipped
            </span>
          )}
        </p>
      )}
    </section>
  );
}
