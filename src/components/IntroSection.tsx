import { Layers, ShieldCheck, Zap } from 'lucide-react';

export function IntroSection() {
  return (
    <section className="pt-8 pb-5 sm:pt-10 sm:pb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[32px] sm:leading-[1.2]">
        Decode any <span className="text-[var(--brand-primary)]">CIN or LLPIN</span>.
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)] sm:text-[15px]">
        Validate Indian corporate identifiers in bulk and inspect their encoded structure,
        classification, state, incorporation year, and company type instantly.
      </p>

      <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-muted)]">
        <li className="inline-flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
          Bulk validation
        </li>
        <li className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
          100% client-side privacy
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
          Instant format decoding
        </li>
      </ul>
    </section>
  );
}
