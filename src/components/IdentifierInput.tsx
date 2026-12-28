import { type KeyboardEvent } from 'react';
import { ArrowRight, FileText, Trash2 } from 'lucide-react';

interface IdentifierInputProps {
  value: string;
  identifierCount: number;
  isSampleLoaded: boolean;
  isProcessing: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onClear: () => void;
}

export function IdentifierInput({
  value,
  identifierCount,
  isSampleLoaded,
  isProcessing,
  onChange,
  onSubmit,
  onLoadSample,
  onClear,
}: IdentifierInputProps) {
  const canSubmit = identifierCount > 0 && !isProcessing;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <section
      aria-label="Identifier input"
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor="identifier-input"
          className="text-sm font-semibold text-[var(--text-primary)]"
        >
          CIN or LLPIN identifiers
        </label>
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {identifierCount === 0
            ? '0 identifiers'
            : identifierCount === 1
              ? '1 identifier'
              : `${identifierCount.toLocaleString()} identifiers`}
        </span>
      </div>

      <p id="identifier-input-hint" className="mt-1 text-xs text-[var(--text-secondary)]">
        Enter one identifier per line. Blank lines are skipped; original line numbers are
        preserved.
      </p>

      <textarea
        id="identifier-input"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        aria-describedby="identifier-input-hint"
        rows={6}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder={'L17110MH1973PLC019786\nAAA-1234'}
        className="mt-3 block w-full resize-y rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-3 font-mono text-sm leading-6 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus-visible:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-tint-strong)]"
      />

      {isSampleLoaded && (
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Illustrative sample data loaded — format-validation fixtures only, not live MCA
          verification records.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isProcessing}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            Try sample data
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={value.length === 0 || isProcessing}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-transparent px-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <span>{isProcessing ? 'Checking…' : 'Check identifiers'}</span>
          {!isProcessing && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      <p className="mt-2.5 hidden text-right text-[11px] text-[var(--text-muted)] sm:block">
        Tip: Press{' '}
        <kbd className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
          Ctrl
        </kbd>{' '}
        +{' '}
        <kbd className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
          Enter
        </kbd>{' '}
        to check
      </p>
    </section>
  );
}
