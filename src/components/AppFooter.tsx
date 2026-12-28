import { ExternalLink } from 'lucide-react';

export function AppFooter() {
  return (
    <footer className="mt-12 bg-[var(--footer-bg)] py-8 text-xs text-[var(--footer-muted)]">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-xl space-y-1.5">
          <p className="text-sm font-semibold text-[var(--footer-text)]">
            CIN &amp; LLPIN Checker
          </p>
          <p className="leading-5">
            This tool performs client-side <strong className="text-[var(--footer-text)]">format validation</strong> only.
            It does not verify live company registration, active status, or current listing status
            with the Ministry of Corporate Affairs (MCA).
          </p>
          <p className="leading-5">
            Independent take-home implementation. Not affiliated with, endorsed by, or operated
            by FileSure or the Government of India / MCA.
          </p>
        </div>

        <a
          href="https://www.mca.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-[var(--radius-sm)] border border-[var(--footer-border)] px-3 text-xs font-medium text-[var(--footer-text)] transition-colors hover:border-[#c79bd4] hover:text-[#e4cee9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c79bd4] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)]"
        >
          Official MCA Portal
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
