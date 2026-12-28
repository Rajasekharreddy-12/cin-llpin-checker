import { SearchCheck } from 'lucide-react';

interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section
      aria-label="No results yet"
      className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-10 text-center"
    >
      <span
        className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-tint)] text-[var(--brand-primary)]"
        aria-hidden="true"
      >
        <SearchCheck className="h-5 w-5" />
      </span>
      <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
        No identifiers checked yet
      </h2>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-secondary)]">
        Paste one or more CINs or LLPINs above and click <strong>Check identifiers</strong> to
        inspect format validity, decoded fields, and any errors.
      </p>
      <button
        type="button"
        onClick={onLoadSample}
        className="mt-4 inline-flex min-h-[36px] cursor-pointer items-center rounded-[var(--radius-sm)] px-3 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
      >
        Load illustrative sample data
      </button>
    </section>
  );
}
