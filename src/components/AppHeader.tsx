import { FileCheck2 } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex h-[60px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 rounded-[var(--radius-sm)] text-[var(--text-primary)] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
        >
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--text-primary)] text-white"
            aria-hidden="true"
          >
            <FileCheck2 className="h-4 w-4 text-[#d8b4e2]" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight sm:text-base">
            CIN &amp; LLPIN Checker
          </span>
        </a>

        <nav aria-label="Primary navigation">
          <a
            href="#format-guide"
            className="inline-flex min-h-[40px] items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
          >
            Format Guide
          </a>
        </nav>
      </div>
    </header>
  );
}
