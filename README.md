# CIN & LLPIN Checker

A client-side bulk **Corporate Identification Number (CIN)** and **Limited Liability Partnership Identification Number (LLPIN)** format validator and decoder built for chartered accountants, lawyers, and business owners.

> **Independent Project Notice:** This is an independent hiring take-home implementation inspired by FileSure's clean editorial design language. It is **not** affiliated with, endorsed by, or operated by FileSure India Private Limited or the Ministry of Corporate Affairs (MCA).

## Live Demo

- **Production URL:** https://cin-llpin-checker-eight.vercel.app
- **GitHub Repository:** https://github.com/Rajasekharreddy-12/cin-llpin-checker

---

## Features

- **Bulk CIN & LLPIN format validation:** Paste mixed CIN and LLPIN lists one per line with CRLF, LF, and CR support, blank-line skipping, and original line-number preservation.
- **Structured, actionable diagnostics:** Reports all independently identifiable CIN segment errors at once with character-position chips (`Pos X–Y`), plus helpful hints for FCRN, PAN, GSTIN, and DIN inputs.
- **Decoded entity information:** Extracts listing prefix, state/regional RoC (`PN` for Pune, `TZ` for Coimbatore), incorporation year (IST-aware future-year check), company type, industry code, and registration number (preserving leading zeros). Explicitly labels non-encoded LLPIN fields (`Not applicable`, `Not encoded in LLPIN`).
- **Duplicate detection:** Preserves duplicates in place and links them back to their first occurrence (`Duplicate of #N`).
- **Unconfirmed reference handling:** Separates `documented`, `historically_observed`, and `unconfirmed` state codes into `Valid format` vs. `Needs review` (`unconfirmed_reference`).
- **Search, filtering & pagination:** Case-insensitive search across identifiers, decoded metadata, and errors combined with status filter pills and `25` / `50` / `100` pagination.
- **Stale-result protection:** Clearly flags when textarea input changes after validation and disables CSV export until re-checked.
- **Copyable correction suggestions:** One-click clipboard copy for unambiguous fixes (e.g. `AAA1234` → `AAA-1234`) without silently altering user input.
- **Secure client-side CSV export:** Exports all checked results of the last validated batch with RFC 4180 quoting and spreadsheet formula-injection neutralization.
- **Responsive & 100% client-side:** Verified across `320px`–`1920px` viewports with zero external network calls.

---

## Screenshots

| Desktop (`1440px`) | Mobile (`390px`) |
| --- | --- |
| ![Desktop view](docs/screenshots/desktop.png) | ![Mobile view](docs/screenshots/mobile.png) |

---

## Technology Stack

**Project dependencies (`package.json`):**
- **UI & Build:** React (`^19.3.1`), TypeScript (`^6.0.3`), Vite (`^8.4.6`), Tailwind CSS (`^4.3.5` via `@tailwindcss/vite`), Lucide React (`^1.96.0`)
- **Testing & Quality:** Vitest (`^5.1.2`), React Testing Library (`^16.3.3`), `@testing-library/jest-dom` (`^8.0.0`), `@testing-library/user-event` (`^14.6.15`), `jsdom` (`^31.3.0`), ESLint (`^10.17.0`), `typescript-eslint` (`^8.77.0`)

**External verification tools (not bundled in `package.json`):**
- Local Python Playwright + headless Microsoft Edge for multi-viewport (`320px`–`1920px`), `200%` zoom reflow, CSV download, and `reduced-motion` verification.

---

## Architecture

The codebase separates pure validation logic and sourced reference registries from React state and UI components:

```mermaid
flowchart LR
    Input["IdentifierInput\n(textarea + live count)"] --> State["App State\n(explicit submit + stale guard)"]
    State --> Engine["Domain Engine\n(src/domain/validation)"]
    Engine --> Data["Reference Registries\n(src/data/stateCodes, companyTypes)"]
    State --> Filter["Filtering & Pagination\n(src/utils/resultsFilter)"]
    State --> Csv["Safe CSV Serializer\n(src/utils/exportCsv)"]
    Filter --> UI["ResultsSummary, Toolbar,\nResultCard, Pagination"]
```

- **Presentation layer (`src/components/`):** Small, accessible components with semantic landmarks and no embedded validation rules.
- **Application state (`src/App.tsx`):** Explicit validation triggers (`Check identifiers`, `Ctrl+Enter`/`Cmd+Enter`), stale-input detection, filter/search/pagination state.
- **Domain validation engine (`src/domain/`):** Pure, framework-free TypeScript validators (`validateCin`, `validateLlpin`, `validateIdentifier`, `validateBatch`).
- **Reference data (`src/data/`):** Provenance-tagged state/RoC and company type registries.
- **Filtering & CSV serialization (`src/utils/`):** Independently unit-tested helpers for filtering, pagination, input normalization, and formula-safe CSV export.

See [docs/architecture.md](docs/architecture.md) for full details.

---

## Local Setup

Requires **Node.js** (tested on `v24.19.0`, `npm 11.12.1`; Vite `8.x` requires Node `>=20.19` or `>=22.12`).

```bash
git clone https://github.com/Rajasekharreddy-12/cin-llpin-checker.git
cd cin-llpin-checker
npm ci
npm run dev
```

---

## Verification

```bash
npm run typecheck   # tsc -b --noEmit (0 errors)
npm run lint        # eslint . (0 errors, 0 warnings)
npm run test        # vitest run (7 test files, 89 tests passed)
npm run build       # tsc -b && vite build
npm run check       # runs typecheck, lint, test, and build sequentially
npm audit           # 0 vulnerabilities
```

---

## Performance

Measured on Windows (Node `v24.19.0`) and headless Microsoft Edge against `vite preview` using a synthetic 50% CIN / 50% LLPIN batch (`referenceDate: 2026-12-28T11:00:00Z`):

- **10,000-line Node engine median (5 runs after warmup):** `17.43 ms` validate, `3.85 ms` filter + paginate, `17.71 ms` CSV serialize.
- **10,000-line production preview in Edge:** `161.45 ms` submit + render (`25` paginated DOM cards, `10,000` CSV rows exported).

These numbers reflect the test environment above and are not universal hardware guarantees.

---

## Validation Boundaries and Limitations

- **Format validation ≠ MCA verification:** Passing `"Valid format"` does not establish that a company or LLP exists, is active, or is currently listed on a stock exchange.
- **LLPIN limits:** Domestic LLPINs do not encode state, incorporation year, listing status, or entity size.
- **Unconfirmed state codes:** Eight transitional/speculated codes (`TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, `LA`) are classified as `Needs review` (`unconfirmed_reference`) pending an offline audit against an official MCA/`data.gov.in` extract; reference tables are not claimed to be exhaustive.
- **CSV leading zeros:** Leading zeros are preserved verbatim in plain UTF-8 CSV output without spreadsheet formulas; desktop spreadsheet apps may still reinterpret numeric-looking cells on import.
- **Accessibility:** Designed around WCAG 2.2 AA practices, though formal third-party certification and live screen-reader (NVDA/VoiceOver) testing have not been performed.

---

## AI-Assisted Development

AI tools were used iteratively for research, architecture design, implementation, QA review, accessibility auditing, and production-readiness verification. Original conversation exports belong in [ai-chats/](ai-chats/) — note that user-exported ChatGPT and Antigravity transcripts have **not yet been added** to `ai-chats/`.

---

## Documentation

- [docs/research.md](docs/research.md) — Authoritative CIN/LLPIN research, FileSure design tokens, and conflicting-source analysis
- [docs/architecture.md](docs/architecture.md) — System architecture, data flow, and product decisions
- [docs/implementation-plan.md](docs/implementation-plan.md) — Staged implementation roadmap
- [docs/testing.md](docs/testing.md) — Test matrix, defect fixes, and benchmarks
- [docs/accessibility.md](docs/accessibility.md) — Accessibility and responsive design audit
- [docs/production-audit.md](docs/production-audit.md) — Final production-readiness and security audit
