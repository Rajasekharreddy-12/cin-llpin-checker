const CIN_SEGMENTS = [
  {
    code: 'L',
    pos: 'Pos 1',
    title: 'Listing status',
    detail: 'L = Listed or U = Unlisted (as recorded in the CIN prefix at issuance).',
  },
  {
    code: '17110',
    pos: 'Pos 2–6',
    title: 'Industry code',
    detail: '5-digit economic activity code (NIC-2004 or NIC-2008 depending on era).',
  },
  {
    code: 'MH',
    pos: 'Pos 7–8',
    title: 'State / RoC code',
    detail: '2-letter state, UT, or regional RoC code (e.g., MH, DL, PN for Pune, TZ for Coimbatore).',
  },
  {
    code: '1973',
    pos: 'Pos 9–12',
    title: 'Incorporation year',
    detail: '4-digit calendar year of incorporation.',
  },
  {
    code: 'PLC',
    pos: 'Pos 13–15',
    title: 'Company type',
    detail: '3-letter entity classification (e.g., PTC, PLC, OPC, NPL, GOI, SGC).',
  },
  {
    code: '019786',
    pos: 'Pos 16–21',
    title: 'Registration no.',
    detail: '6-digit sequential number issued by the Registrar of Companies (leading zeros matter).',
  },
] as const;

export function FormatGuide() {
  return (
    <section
      id="format-guide"
      aria-labelledby="format-guide-heading"
      className="scroll-mt-20 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <h2
        id="format-guide-heading"
        className="text-lg font-semibold tracking-tight text-[var(--text-primary)]"
      >
        Identifier format guide
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        How to read the structure of a 21-character Indian CIN and a domestic LLPIN.
      </p>

      {/* CIN segmented example */}
      <div className="mt-5">
        <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] uppercase">
          CIN — 21 characters (6 segments)
        </h3>

        <div
          aria-label="Example CIN segmented into six parts"
          className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-3 font-mono text-sm sm:gap-2 sm:text-base"
        >
          {CIN_SEGMENTS.map((seg, idx) => (
            <div key={seg.pos} className="inline-flex items-center gap-1.5 sm:gap-2">
              <span className="inline-flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--surface)] px-2 py-1">
                <span className="font-semibold text-[var(--text-primary)]">{seg.code}</span>
                <span className="font-sans text-[10px] font-medium text-[var(--brand-primary)]">
                  {seg.pos}
                </span>
              </span>
              {idx < CIN_SEGMENTS.length - 1 && (
                <span className="hidden text-[var(--text-muted)] sm:inline" aria-hidden="true">
                  |
                </span>
              )}
            </div>
          ))}
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {CIN_SEGMENTS.map((seg) => (
            <div key={seg.pos} className="min-w-0">
              <dt className="text-xs font-semibold text-[var(--text-primary)]">
                <span className="font-mono text-[var(--brand-primary)]">{seg.code}</span>
                <span className="ml-1.5">{seg.title}</span>
              </dt>
              <dd className="mt-0.5 text-xs leading-5 text-[var(--text-secondary)]">
                {seg.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* LLPIN segmented example */}
      <div className="mt-6 border-t border-[var(--border)] pt-5">
        <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] uppercase">
          LLPIN — 3 letters, hyphen, 4 digits (2 segments)
        </h3>

        <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="inline-flex w-fit items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--page-bg)] p-3 font-mono text-sm sm:text-base">
            <span className="inline-flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--surface)] px-2.5 py-1">
              <span className="font-semibold text-[var(--text-primary)]">AAA</span>
              <span className="font-sans text-[10px] font-medium text-[var(--brand-primary)]">
                Prefix
              </span>
            </span>
            <span className="font-semibold text-[var(--text-muted)]" aria-label="hyphen separator">
              -
            </span>
            <span className="inline-flex flex-col items-center rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--surface)] px-2.5 py-1">
              <span className="font-semibold text-[var(--text-primary)]">1234</span>
              <span className="font-sans text-[10px] font-medium text-[var(--brand-primary)]">
                Sequence
              </span>
            </span>
          </div>

          <p className="max-w-lg text-xs leading-5 text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">
              Why LLPIN does not show state or year:
            </strong>{' '}
            Unlike a CIN, a domestic LLPIN is a sequential index assigned across India (rolling
            from <code className="font-mono">AAA-0001</code> upward). It does not encode
            incorporation year, state, listing status, or entity size. Look up LLP Master Data on
            the official MCA portal for those details.
          </p>
        </div>
      </div>

      {/* Format vs live verification note */}
      <p className="mt-5 border-t border-[var(--border)] pt-4 text-xs leading-5 text-[var(--text-muted)]">
        <strong className="text-[var(--text-primary)]">Format check limitation:</strong> Based
        on publicly available specifications reviewed for this project, neither CIN nor LLPIN
        includes a documented check digit. Passing format validation does not confirm that an
        entity is registered, active, or currently listed.
      </p>
    </section>
  );
}
