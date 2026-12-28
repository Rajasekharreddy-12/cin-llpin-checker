# Architecture & Technical Design: CIN & LLPIN Checker

> **Status:** Foundation scaffolded — approved decisions applied. Validation engine and full UI are pending next stage.  
> **App Name:** `CIN & LLPIN Checker`  
> **Time Budget Target:** ~3 hours end-to-end (prioritizing accurate validation and usability before optional enhancements).

---

## 1. Approved Architecture & Stack

### 1.1 Approved Stack (Zero Backend)

- **Framework & Build:** React + TypeScript (strict mode) + Vite (client-side static SPA)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + semantic CSS custom properties (`src/styles/tokens.css`) inspired by FileSure's light editorial palette without impersonating `filesure.in`
- **Icons:** `lucide-react`
- **Testing:** Vitest + React Testing Library + `@testing-library/jest-dom` + `@testing-library/user-event` + `jsdom`
- **Linting:** ESLint (flat config) with `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`
- **Hosting:** Free static hosting (Vercel, Cloudflare Pages, or Netlify); **no backend, database, authentication, or paid APIs**

### 1.2 Why React + TypeScript + Vite?

| Criterion | React + TypeScript + Vite | Next.js / SSR | Vanilla TS |
| --- | --- | --- | --- |
| Backend needed? | **No** — 100% browser-side, zero secrets, zero API cost | Unnecessary SSR/runtime overhead | No |
| Privacy | Pasted CINs/LLPINs never leave the user's device | Same if static | Same |
| Type safety | Discriminated unions & strict null/index checks | Excellent | Excellent |
| 3-hour velocity | **Best** — fast HMR, composable accessible UI | Extra routing/config overhead | More DOM boilerplate |
| Testing | Native Vite-shared Vitest config + RTL | Extra test setup | Vitest works |

### 1.3 Explicitly Excluded from Foundation

- State-management libraries (plain React state + `useMemo` suffices)
- Routing libraries (single-page tool)
- Heavy UI component libraries (MUI, AntD, Chakra)
- Web Workers (premature unless real profiling exceeds acceptable thresholds for huge inputs)
- Backend APIs, databases, authentication, analytics trackers

---

## 2. Updated Folder Structure

```text
<repo-root>/
├── ai-chats/
│   └── .gitkeep                 # Placeholder for user-saved AI chat transcripts
├── docs/
│   ├── research.md              # Verified findings, conflicts, source provenance
│   ├── architecture.md          # This document
│   └── implementation-plan.md   # Staged plan checked into repository
├── public/
│   └── favicon.svg              # Original geometric mark (not FileSure's logo)
├── src/
│   ├── components/              # UI components (minimal shell in this stage)
│   │   └── .gitkeep
│   ├── data/                    # Reference data with explicit source provenance
│   │   └── .gitkeep
│   ├── domain/
│   │   ├── types.ts             # Core domain types (entity, status, issues, rows)
│   │   └── validation/          # Pure, framework-free validation logic (next stage)
│   │       └── .gitkeep
│   ├── styles/
│   │   └── tokens.css           # FileSure-inspired semantic CSS variables
│   ├── utils/                   # Input/text utilities (pure helpers, next stage)
│   │   └── .gitkeep
│   ├── App.tsx                  # Minimal application shell verifying setup
│   ├── index.css                # Tailwind CSS v4 entry + token import
│   └── main.tsx                 # React DOM entry point
├── tests/
│   ├── unit/                    # Pure domain & utility tests
│   │   └── .gitkeep
│   ├── integration/             # React Testing Library flows
│   │   └── App.test.tsx         # Foundation smoke test
│   └── setup.ts                 # jest-dom setup for Vitest
├── .gitignore
├── eslint.config.js
├── hi.txt                       # Pre-existing workspace file (left untouched)
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

**Design principle:** `src/domain/` and `src/data/` remain strictly free of React and DOM imports so validation logic can be tested independently and reused in any JS/TS runtime.

---

## 3. Approved Behavioral Rules & Corrections

| Area | Approved Single Predictable Behavior |
| --- | --- |
| **Strict-mode toggle** | **Removed.** One predictable validation behavior everywhere. |
| **Allowed normalization** | **Only** trimming surrounding whitespace (`raw.trim()`) and converting lowercase ASCII letters (`a-z`) to uppercase (`A-Z`). Original `raw` string is always preserved for transparency. |
| **Hyphenless LLPIN (`AAA1234`)** | **Rejected as invalid.** Provide a helpful correction suggestion (e.g., `Did you mean AAA-1234?`). Do **not** silently insert hyphens. |
| **Typographic dashes (`–`, `—`, `−`)** | **Rejected as invalid.** Do **not** silently rewrite; explain that an ASCII hyphen `-` is required and suggest the corrected format. |
| **State code provenance** | Three explicit tiers in `src/data/`: `documented`, `historically_observed`, and `unconfirmed`. **`unconfirmed` codes return distinct status `unconfirmed_reference`** — neither unconditionally `valid_format` nor claimed definitively nonexistent. `documented` and `historically_observed` codes pass format check with provenance labels. |
| **LLPIN decoded display** | Entity: `LLP` · Listing status: `Not applicable` · State: `Not encoded in LLPIN` · Incorporation year: `Not encoded in LLPIN` · Entity type: `Limited Liability Partnership`. |
| **Validity wording** | Always use **`Valid format`** (never `"Verified"` or `"Active company"`), paired with a concise disclaimer explaining that format validation does not verify MCA registration. |
| **Incorporation year bounds** | Do **not** present `1850` as an official MCA rule. Validate 4 ASCII digits, reject `0000` (not a calendar year) and future years (`> currentISTYear`). Document any pre-1850 check explicitly as a historical evidence heuristic (citing the 1850 Joint Stock Companies Act and oldest observed CIN `1857`), not an official MCA rule. |
| **Current company details** | Do **not** infer current listing status, active/struck-off status, or current company metadata beyond what the supplied identifier encodes. |
| **Scope priority** | Accurate validation, clear diagnostics, duplicate handling, and responsive accessible UI **first**. Optional features (CSV export, advanced filters, JSON export, reference cheatsheet polish) must not delay core functionality. |

---

## 4. Core Domain Model (`src/domain/types.ts`)

```ts
export type ValidationStatus =
  | 'valid_format'
  | 'unconfirmed_reference'
  | 'invalid';
export type IdentifierKind = 'CIN' | 'LLPIN' | 'UNKNOWN';
export type StateCodeTier = 'documented' | 'historically_observed' | 'unconfirmed';

export interface StateCodeRecord {
  code: string;
  name: string;
  tier: StateCodeTier;
  provenance: string;      // Source / basis for tier classification
  notes?: string;          // e.g. RoC Pune sub-code, legacy Orissa code
}

export interface ValidationIssue {
  code: string;
  severity: 'error' | 'warning' | 'info';
  segment?:
    | 'format'
    | 'listingStatus'
    | 'industryCode'
    | 'stateCode'
    | 'incorporationYear'
    | 'companyType'
    | 'registrationNumber'
    | 'prefix'
    | 'separator'
    | 'sequence';
  position?: [number, number]; // 1-indexed inclusive range for character highlighting
  message: string;
  suggestion?: string;
}

export interface DecodedCin {
  entity: 'Company';
  listingCode: 'L' | 'U';
  listingStatus: 'Listed (per CIN prefix)' | 'Unlisted (per CIN prefix)';
  industryCode: string;          // Preserved as 5-char string (leading zeros intact)
  stateCode: string;
  stateName: string;
  stateTier: Exclude<StateCodeTier, 'unconfirmed'>;
  stateNote?: string;
  incorporationYear: number;
  entityTypeCode: string;
  entityType: string;
  registrationNumber: string;    // Preserved as 6-char string (leading zeros intact)
}

export interface DecodedLlpin {
  entity: 'LLP';
  prefix: string;
  sequence: string;
  listingStatus: 'Not applicable';
  state: 'Not encoded in LLPIN';
  incorporationYear: 'Not encoded in LLPIN';
  entityType: 'Limited Liability Partnership';
}
```

> **Note on `valid_format` with warnings:** An identifier may be `valid_format` while carrying non-blocking `warning` / `info` issues (for example, `OPC` with a pre-2014 year, `00000` NIC code, `000000` registration number, or a `historically_observed` state code note), keeping validation status strictly binary and easy for CAs to scan.

---

## 5. Planned Data Flow

### 5.1 Advanced Workflow State & Data Flow (`src/App.tsx`, `src/utils/resultsFilter.ts`, `src/utils/exportCsv.ts`)

- **Single source of truth for validation:** `batchResult` and `lastSubmittedText` are updated **only** on explicit submission (`Check identifiers` or `Try sample data`). Typing never triggers `validateBatch()`.
- **Stale-results protection:** Derived `isStale = batchResult !== null && lastSubmittedText !== null && inputText !== lastSubmittedText`. When stale, previous results remain visible with a clear warning banner (`"Input has changed. Check identifiers again to update results."`) and **CSV export is disabled** until re-checked.
- **Pure client-side filtering, search, and pagination:** `filterAndSearchResults()` applies `statusFilter` (`all` | `valid_format` | `invalid` | `unconfirmed_reference`) and case-insensitive substring search across raw input, normalized ID, state code/name, company type/code, year, entity, and error messages while preserving original order, line numbers, and duplicate metadata. `paginateResults()` slices the matching array (`25` / `50` / `100` per page, clamped on filter/search changes) so large batches never render thousands of DOM nodes.
- **Copy correction (`ValidationIssues.tsx`):** Copies `suggestedCorrection` via `navigator.clipboard.writeText()` without altering the textarea, only showing `"Copied"` after the promise resolves and handling unavailable/rejected clipboard calls gracefully.
- **Safe CSV export (`src/utils/exportCsv.ts`):** Exports **all** checked rows in the last validated batch (18 columns, UTF-8, RFC 4180 quoting) regardless of active filters or pagination, revoking the temporary object URL immediately after triggering download. Neutralizes formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`, or leading whitespace/nulls before those triggers) with a leading `'`, preserves leading zeros verbatim as plain strings without using formulas, and documents that spreadsheet applications may still auto-reinterpret numeric-looking cells on import.

---

## 6. Visual Direction & Accessibility

- **Identity:** `CIN & LLPIN Checker` — clean light editorial utility inspired by FileSure's tokens (`#a860b9` lavender accent, `#864d94` AA-accessible text/links, `#192839` slate primary ink, `#e5e7eb` hairline borders, `#fafafa` subtle surface, `#0a0d12` dark footer) without copying FileSure's logo mark, copy, or official affiliation claims.
- **Typography:** System-ready stack aligned with `Geist` / `Geist Mono` (`system-ui` / `ui-monospace` fallbacks so the app loads instantaneously offline with zero font-package bloat).
- **Accessibility:** Semantic HTML landmarks, WCAG AA contrast (`#864d94` for small purple text), icon + text status cues (never color alone), keyboard-operable controls, and `aria-live="polite"` result announcements.
- **Non-blocking enhancements:** CSV export (with Excel formula-injection neutralization), search/filtering, and copy buttons are deferred until core validation, diagnostics, duplicate handling, and responsive results table are thoroughly verified.

---

## 7. Verification Strategy & Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `vite` | Local development server |
| `build` | `tsc -b && vite build` | Strict project-reference typecheck + production bundle |
| `preview` | `vite preview` | Local preview of production build |
| `typecheck` | `tsc -b --noEmit` | Strict TypeScript verification |
| `lint` | `eslint .` | ESLint static analysis |
| `test` | `vitest run` | Single-pass automated test suite (CI-safe) |
| `test:watch` | `vitest` | Interactive watch mode |
| `check` | `npm run typecheck && npm run lint && npm run test && npm run build` | Full quality gate |

*(Note on Windows PowerShell: npm scripts run via `cmd.exe` on Windows, where `&&` works standardly inside `package.json` scripts.)*

---

## 8. Remaining Uncertainties & Technical Risks

1. **Authoritative MCA state code audit:** Confirming `TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, and `LA` requires inspecting an official `data.gov.in` / MCA Company Master Data extract (currently classified as `unconfirmed`, not silently accepted).
2. **Pre-1850 incorporation years & `000000` / `00000` / `0000` edge cases:** No official MCA validation spec PDF was retrieved; these remain documented sanity heuristics rather than official rules.
3. **NIC-2004 vs. NIC-2008 cutover date:** Exact MCA transition date is unverified, so NIC validation must accept any 5 ASCII digits (`[0-9]{5}`) rather than rejecting legacy codes against an NIC-2008-only table.
4. **FLLPIN format:** Exact official format for Foreign LLPINs remains unresolved and is out of scope for format validation.
5. **No checksum verification:** Format-valid identifiers may still be fabricated or belong to struck-off companies; clear UI disclaimers mitigate user over-reliance.
