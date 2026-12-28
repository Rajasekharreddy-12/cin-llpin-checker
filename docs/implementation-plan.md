# Implementation Plan: CIN & LLPIN Checker (~3-Hour Budget)

> **Approved Decisions Reflected:** App name `CIN & LLPIN Checker`, React + TypeScript + Vite + Tailwind CSS v4 + Lucide React + Vitest + RTL, single predictable validation behavior (no strict-mode toggle), reject hyphenless LLPINs with correction suggestion, trim + ASCII uppercase normalization only (raw preserved), three-tier state provenance (unconfirmed codes NOT classified as valid), explicit LLPIN non-encoded fields, `"Valid format"` wording + disclaimer, non-official `1850` note, core functionality prioritized ahead of optional features, `hi.txt` untouched.

---

## Stage 1 — Project Foundation *(Current Stage)*

- Update `docs/research.md`, `docs/architecture.md`, and add `docs/implementation-plan.md`.
- Initialize React + TypeScript + Vite in the existing repository root.
- Install approved dependencies: `react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `vite`, `@vitejs/plugin-react`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `@types/react`, `@types/react-dom`.
- Enable strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`).
- Configure ESLint flat config, Vitest + RTL (`jsdom`), `.gitignore`, and npm scripts (`dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:watch`, `check`).
- Create modular folder structure (`src/domain/`, `src/domain/validation/`, `src/data/`, `src/utils/`, `src/components/`, `src/styles/`, `tests/unit/`, `tests/integration/`, `ai-chats/.gitkeep`).
- Create minimal application shell verifying React, Tailwind CSS v4, Lucide React, and design tokens, plus a smoke test.
- **Exit gate:** `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` all pass.

---

## Stage 2 — Reference Data & Core Validation Engine *(Core Priority)*

- Implement `src/data/stateCodes.ts` (`documented` | `historically_observed` | `unconfirmed` with provenance notes), `src/data/companyTypes.ts` (12 core MCA codes), and `src/data/sampleInputs.ts`.
- Implement `src/utils/input.ts` (line splitting with line numbers, `trim()` + ASCII uppercase normalization preserving `raw`).
- Implement pure validation modules in `src/domain/validation/`:
  - `validateCin.ts` (6-segment decoder, exact error codes & character positions, documented/historically_observed vs. unconfirmed state handling, IST year check, explicit non-official historical note for `< 1850`, non-inferred listing prefix wording).
  - `validateLlpin.ts` (`^[A-Z]{3}-[0-9]{4}$`, reject hyphenless `AAA1234` and typographic dashes with correction suggestions, explicit LLP display values).
  - `detectOtherIdentifier.ts` (helpful hints for FCRN, PAN, GSTIN, DIN).
  - `validateBatch.ts` (line-preserving order, case/whitespace-insensitive duplicate tracking, summary counts).
- Write thorough unit tests in `tests/unit/` covering valid real identifiers, historical/sub-RoC codes, unconfirmed codes, malformed lengths/characters, hyphenless/dash LLPINs, year boundaries (mocked IST clock), duplicates, empty lines, leading zeros, and a 10,000-line performance test.
- **Exit gate:** All unit tests green; zero React/DOM imports in `src/domain/` and `src/data/`.

---

## Stage 3 — Core User Interface & Accessibility *(Core Priority)*

- Build core components in `src/components/`:
  - `Header` (`CIN & LLPIN Checker` with original mark and `"Format Checker"` badge).
  - `DisclaimerBanner` (concise `"Format validation only · Runs locally in your browser · Not an official MCA verification"`).
  - `BatchInputPanel` (multiline textarea, line counter, Load Sample button, Clear button, Check Identifiers CTA + `Ctrl+Enter`).
  - `SummaryBar` (Total lines, Valid format, Invalid, Unique, Duplicates — `aria-live="polite"`).
  - `ResultsTable` (semantic accessible table showing Line #, Raw/Normalized input, Status `"Valid format"` / `"Invalid"`, Entity, Listing status, State, Incorporation year, Entity type, Diagnostic/Suggestion; paginated for large batches so 10,000 rows render smoothly; responsive mobile card view).
  - `DetailPanel` (click/keyboard expand or drawer showing segment-by-segment CIN breakdown with exact offending character highlighted, plus link to official MCA Master Data portal).
  - `Footer` (dark slate footer, clear non-affiliation note, MCA verification link).
- Write integration tests in `tests/integration/` covering paste → check, empty input handling, LLPIN explicit fields, hyphenless LLPIN rejection + suggestion, duplicate tracking, keyboard navigation, and mobile/desktop responsiveness.
- **Exit gate:** Core workflow verified manually & via automated tests; lint/typecheck/build/test green.

---

## Stage 4 — Optional Enhancements *(Only After Core Is Complete & Verified)*

- Quick status filter pills (`All`, `Valid format`, `Invalid`, `Duplicates`).
- Safe CSV export (RFC 4180 + Excel formula-injection neutralization).
- Collapsible reference guide (CIN anatomy, state code provenance table, company type codes).
- `.txt`/`.csv` drag-and-drop file upload.

---

## Stage 5 — Polish, Documentation & Deployment Readiness

- Review WCAG AA contrast, focus indicators, responsive layouts (`375px`, `768px`, `1280px`), and wording consistency (`"Valid format"` everywhere).
- Write concise, reviewer-ready `README.md` (overview, verified vs. unverified rules, architecture, testing, free static deployment instructions).
- Run final `npm run check` (`typecheck`, `lint`, `test`, `build`) and verify production preview via `vite preview`.
