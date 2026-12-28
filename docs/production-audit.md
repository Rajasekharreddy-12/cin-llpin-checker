# Production-Readiness Audit Report

> **Audit Date:** 2026-12-28 (IST)  
> **Scope:** Frozen feature set — pre-deployment quality, security, performance, and compliance verification.  
> **Release Assessment:** **READY WITH DOCUMENTED LIMITATIONS**

---

## 1. Assignment Requirements Traceability Matrix

| Requirement | Implementation Location | Evidence | Status | Remaining Limitation |
| --- | --- | --- | --- | --- |
| Multiple CINs & LLPINs, one per line | `src/utils/input.ts`, `src/domain/validation/validateBatch.ts`, `src/components/IdentifierInput.tsx` | `tests/unit/validateBatch.test.ts`, `tests/integration/App.test.tsx`, Playwright preview | **Pass** | — |
| Mixed CIN & LLPIN batches | `src/domain/validation/validateIdentifier.ts`, `validateBatch.ts` | `tests/unit/validateBatch.test.ts`, Playwright preview | **Pass** | — |
| Valid / invalid / unconfirmed classification | `src/domain/types.ts`, `validateCin.ts`, `validateLlpin.ts`, `ValidationStatus.tsx` | `tests/unit/validateCin.test.ts` (48), `validateLlpin.test.ts` (15) | **Pass** | Format validation only; no checksum exists in public specs |
| Precise, actionable validation errors | `validateCin.ts`, `validateLlpin.ts`, `detectOtherIdentifier.ts`, `ValidationIssues.tsx` | Multi-error & position tests (`Pos X–Y`), `App.test.tsx` | **Pass** | — |
| Entity classification (`Company` / `LLP`) | `DecodedCin`, `DecodedLlpin`, `ResultCard.tsx` | `validateCin.test.ts`, `validateLlpin.test.ts`, `App.test.tsx` | **Pass** | — |
| Listing status (`L`/`U` for CIN; `Not applicable` for LLPIN) | `validateCin.ts`, `validateLlpin.ts`, `ResultCard.tsx` | `validateCin.test.ts`, `validateLlpin.test.ts`, `App.test.tsx` | **Pass** | Reflects CIN prefix at issuance, not live exchange status |
| State information & provenance tiers | `src/data/stateCodes.ts`, `validateCin.ts`, `ResultCard.tsx` | 30 `documented`, 8 `historically_observed`, 8 `unconfirmed` tested | **Pass** | 8 transitional aliases remain `unconfirmed_reference` pending offline MCA/data.gov.in audit |
| Incorporation year (IST-aware) | `src/utils/input.ts`, `validateCin.ts` | UTC/IST rollover tests in `validateCin.test.ts` | **Pass** | Pre-1850 warning is a documented historical heuristic, not an official MCA rule |
| Company type | `src/data/companyTypes.ts`, `validateCin.ts`, `ResultCard.tsx` | All 12 core types mapped & tested | **Pass** | Unverified blog-cited codes (`NPO`, `NID`, `MTC`) excluded |
| Explicit LLPIN non-encoded explanations | `validateLlpin.ts`, `ResultCard.tsx`, `FormatGuide.tsx` | `validateLlpin.test.ts`, `App.test.tsx` | **Pass** | — |
| Format validity vs MCA registration distinction | `App.tsx`, `FormatGuide.tsx`, `AppFooter.tsx` | `"Valid format"` label + disclaimers + link to `mca.gov.in` | **Pass** | — |
| Empty, malformed, duplicates, lowercase, whitespace, large batches | `input.ts`, `validateBatch.ts`, `ResultsToolbar.tsx`, `PaginationControls.tsx` | `validateBatch.test.ts`, `unicodeAndSecurity.test.ts`, Playwright 1k/10k | **Pass** | — |
| Responsive, accessible, free static hosting ready | `src/index.css`, `tokens.css`, `vite.config.ts` | `docs/accessibility.md`, Playwright `320px–1920px` + 200% zoom | **Pass** | Live screen-reader (NVDA/VoiceOver) not run |
| Public GitHub repo, deployment, transcripts, video | *Pending next stage* | Not started in this audit | **Pending** | Explicitly excluded until final approval |

---

## 2. Security Audit Findings

- **XSS / Unsafe HTML:** Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` calls in `src/`. React renders all user input and diagnostics as escaped text nodes. Verified in Playwright preview with `<script>alert('xss')</script>` and `<img src=x onerror=alert(1)>` — rendered harmlessly as text with 0 console/page errors.
- **CSV Formula Injection (`src/utils/exportCsv.ts`):**
  - *Confirmed & hardened during audit:* `FORMULA_TRIGGER_RE` previously only skipped `[\t\r\n\0 ]*` before `[=+\-@\t\r]`. Replaced with `startsWithFormulaTrigger()` checking any leading whitespace (`\s`, including `\u00A0`) or ASCII control character (`< 0x20` or `0x7F`) before `=`, `+`, `-`, `@`, `\t`, `\r`. Regression tests added for `\x01=1+1` and `\u00A0+cmd`.
- **Network & Privacy:** Playwright verified `0` external network requests during all workflows. Zero `localStorage`, `sessionStorage`, `fetch()`, hardcoded secrets, or API keys in `src/`.
- **External Link Safety:** `AppFooter.tsx` links to `https://www.mca.gov.in/` with `target="_blank" rel="noopener noreferrer"`.
- **DoS / Layout Resilience:** 10,000-char single-line input and 10,000-line batch tested in Playwright preview with `0` horizontal overflow (`scrollWidth === innerWidth`) and `161.45 ms` UI submission/render time.

---

## 3. Dependency Audit (`npm audit`)

- Command: `npm audit` (exit code `0`)
- Result: **`found 0 vulnerabilities`** across all production and development dependencies.

---

## 4. Performance Measurements

### 4.1 Pure Engine & Utilities (Node `v24.19.0`, 50% CIN + 50% LLPIN, fixed `referenceDate`)

| Batch Size | Validate Median (5 runs) | Filter + Paginate (`MH`, page 1/25) | CSV Serialize (all rows) |
| --- | --- | --- | --- |
| **100** | `0.24 ms` | `0.20 ms` | `0.66 ms` |
| **1,000** | `2.40 ms` | `0.52 ms` | `2.05 ms` |
| **10,000** | `17.43 ms` *(prev: `18.16 ms`)* | `3.85 ms` | `17.71 ms` |

### 4.2 Production Preview Browser Rendering (Playwright + headless Microsoft Edge)

| Batch Size | Submit + Render (25 cards) | Rendered Cards (`article`) | Exported CSV Rows |
| --- | --- | --- | --- |
| **1,000** | `60.80 ms` | `25` | `1,000` |
| **10,000** | `161.45 ms` | `25` | `10,000` |

---

## 5. Browser Regression Summary (Playwright + Edge on `vite preview`)

- Verified initial empty state, `Try sample data` without auto-submit, explicit `Check identifiers` submission, decoded CIN & LLPIN cards, `Needs review` (`TS`), `Duplicate of #3`, `Copy` clipboard write (`AAA-1234`) & `"Copied"` feedback, combined filter + search, `#format-guide` navigation under `reduced-motion: reduce`, stale-results banner & disabled CSV export, `Ctrl+Enter` re-submit, `Clear` reset, malicious strings, 1k/10k pagination & CSV completeness, `390px` mobile, `640px` (200% zoom equivalent), and `1440px` desktop with `0` overflow, `0` external requests, `0` console errors, and `0` page errors.

---

## 6. Confirmed Defects & Fixes in This Audit

1. **CSV formula trigger bypass via non-NUL control chars / NBSP (`src/utils/exportCsv.ts`):** Hardened `startsWithFormulaTrigger()` to skip all leading `\s` and ASCII control chars (`< 0x20`, `0x7F`); added regression tests in `tests/unit/exportCsv.test.ts`.
2. **Unqualified checksum statement (`src/components/FormatGuide.tsx`):** Qualified the check-digit note to *"Based on publicly available specifications reviewed for this project, neither CIN nor LLPIN includes a documented check digit."*
3. **Machine-specific paths & downloaded CSV hygiene (`.gitignore`, `docs/architecture.md`, `docs/implementation-plan.md`):** Added `cin-llpin-validation-*.csv` to `.gitignore` and replaced `d:\CIN` / `d:/CIN/` references in architecture/plan docs with `<repo-root>`.

---

## 7. Deployment Readiness & Hosting Recommendation

- **Static compatibility:** Pure client-side Vite SPA (`dist/`), zero env vars, zero backend, zero API keys, relative root paths (`/favicon.svg`, Vite hashed assets).
- **Recommended free hosting:** **Vercel** (Framework Preset: Vite, Build Command: `npm run build`, Output Directory: `dist`) or **Cloudflare Pages** (Build command: `npm run build`, Output directory: `dist`).

---

## 8. Known Limitations & Remaining Submission Tasks

- **Known limitations:** No checksum verification; 8 transitional state codes (`TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, `LA`) remain `unconfirmed_reference`; `FLLPIN` format unresolved; spreadsheet apps may strip leading zeros on CSV import; live screen-reader (NVDA/VoiceOver) testing not executed.
- **Remaining submission tasks:** Export original ChatGPT and Antigravity transcripts into `ai-chats/`, connect GitHub auto-deploy in Vercel dashboard (optional, live site is already deployed at `https://cin-llpin-checker-eight.vercel.app`), and complete final submission audit / demo video if required.
