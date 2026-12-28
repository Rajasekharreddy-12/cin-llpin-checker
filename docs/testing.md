# Testing, Code Review & Benchmark Report

> **Stage:** Independent QA Audit & Defect Remediation (pre-UI).  
> **Date:** 2026-12-28 (IST)  
> **Environment:** Windows · Node `v24.19.0` · Vitest `5.1.2`

---

## 1. Testing Strategy

- **Specification-driven, table-driven unit tests** covering valid formats, boundary conditions, malformed inputs, Unicode/security edge cases, timezone rollovers, and batch invariants.
- **Deterministic clock injection:** Every year-dependent test passes an explicit `referenceDate` (never relying on the developer machine's local timezone or wall clock).
- **TDD regression discipline:** Every confirmed defect had a failing regression test written *before* the root-cause fix was applied.
- **Zero-UI domain isolation:** Validation logic, input utilities, and reference data are verified directly in Node/Vitest without React or browser APIs.

### Test Suites

| File | Tests | Scope |
| --- | --- | --- |
| `tests/unit/validateCin.test.ts` | 48 | Table-driven valid CINs (PLC/U-PLC/PTC/OPC/GOI/SGC/NPL, leading zeros, current year, mixed case), all 8 `historically_observed` codes, all 8 `unconfirmed` codes, invalid lengths (20/22 at start/middle/end), invalid segments, simultaneous multi-error output, status precedence (`invalid` > `unconfirmed_reference`), UTC vs IST midnight rollover, non-blocking plausibility warnings, FCRN/PAN/GSTIN/DIN hints |
| `tests/unit/validateLlpin.test.ts` | 15 | Canonical/lowercase/boundary (`AAA-1234`, `aaa-1234`, `ZZZ-9999`, `AAA-0000`), missing hyphen (`AAA1234`), wrong prefix/sequence lengths, invalid chars, multiple hyphens (`AAA--1234`), spaces around hyphen (`AAA - 1234`), en-dash & em-dash, non-mutation of input |
| `tests/unit/unicodeAndSecurity.test.ts` | 8 | Cyrillic/Greek homoglyphs, full-width Latin/digits, zero-width spaces, internal NBSP/BOM, emoji surrogate pairs, Unicode dash variants, ASCII null/control characters, HTML/XSS strings, 10,000-char single line, locale-independent ASCII uppercase (`ı`, `ß`) |
| `tests/unit/validateBatch.test.ts` | 3 | Empty & whitespace-only input, mixed CRLF/LF/CR endings, blank-line skipping with original line numbers, duplicates (case/whitespace/invalid), summary count invariants, 1,000-line & 10,000-line batches |
| `tests/unit/exportCsv.test.ts` | 4 | RFC 4180 escaping, formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`, leading spaces, `\x01` control char, `\u00A0` NBSP), 18-column full-batch serialization, leading-zero preservation without formulas, IST filename & `URL.revokeObjectURL` cleanup |
| `tests/unit/resultsFilter.test.ts` | 3 | Status filtering (`valid_format`, `invalid`, `unconfirmed_reference`), order & duplicate preservation, case-insensitive search across all supported fields + error messages, combined filter + search, pagination clamping & slicing |
| `tests/integration/App.test.tsx` | 8 | Initial state, `Try sample data` without auto-submit, normal `Enter` newline vs `Ctrl+Enter`/`Cmd+Enter` submit, status filtering with `aria-pressed`, combined search & empty-filter reset, stale-results banner & disabled CSV export, Clear reset, clipboard Copy success & failure, pagination boundary disabled states, 120-item pagination & full-batch CSV export |

---

## 2. Confirmed Defects Discovered & Fixed

Every defect below was reproduced by a failing test before fixing (`6 failed | 69 passed` before fixes → `75 passed` after fixes).

### Defect 1 — Emoji / UTF-16 Surrogate-Pair Splitting (`src/utils/input.ts`)
- **Failing input:** `'AAA-1234😀'`
- **Expected:** 1 `NON_ASCII_CHARACTER` issue at position `[9, 9]` reporting `U+1F600`.
- **Actual (before):** 2 separate issues for broken lone UTF-16 surrogates (`U+D83D` at pos 9 and `U+DE00` at pos 10).
- **Root cause:** `for (let i = 0; i < value.length; i++)` iterated UTF-16 code units with `charAt(i)` / `charCodeAt(0)`.
- **Fix:** Iterated by Unicode code points (`for (const char of value)`) using `codePointAt(0)`.

### Defect 2 — Silent Pass-Through of ASCII Control Characters (`src/utils/input.ts`)
- **Failing input:** `'AAA\x001234'`
- **Expected:** Explicit `CONTROL_CHARACTER` issue at `[4, 4]` naming `U+0000`.
- **Actual (before):** `inspectCharacterIssues()` returned `[]` because `\x00` is `<= 0x7f` and not matched by `/\s/`.
- **Fix:** Added explicit check for `codePoint < 0x20 || codePoint === 0x7f` (after whitespace check) emitting `CONTROL_CHARACTER` with formatted code point.

### Defect 3 — LLPIN With Internal Spaces Around Hyphen Classified as `UNKNOWN` (`src/domain/validation/validateIdentifier.ts`)
- **Failing input:** `'AAA - 1234'`
- **Expected:** `kind: 'LLPIN'`, `status: 'invalid'`, containing `INTERNAL_WHITESPACE` (plus specific length errors).
- **Actual (before):** Classified as `kind: 'UNKNOWN'` because `LLPIN_CANDIDATE_WITH_HYPHEN_RE` excluded whitespace (`^[A-Z0-9]{0,5}-[A-Z0-9]{0,6}$`).
- **Fix:** Updated candidate regex to `^[A-Z0-9\s]{0,6}-[A-Z0-9\s]{0,7}$` with length guard `<= 14`.

### Defect 4 — CIN Length/Whitespace Variants Classified as `UNKNOWN` (`src/domain/validation/validateIdentifier.ts`)
- **Failing inputs:** `'17110MH1973PLC019786'` (20 chars, missing leading char), `'XL17110MH1973PLC019786'` (22 chars, extra leading char), `'L17110 MH1973PLC019786'` (22 chars, internal space after industry code).
- **Expected:** `kind: 'CIN'`, `status: 'invalid'`, with `CIN_INVALID_LENGTH` (and `INTERNAL_WHITESPACE` for the spaced variant).
- **Actual (before):** All three failed `CIN_PREFIX_HEURISTIC_RE = /^[A-Z][0-9]{5}[A-Z]{2}/` and fell through to `kind: 'UNKNOWN'`.
- **Fix:** Broadened `CIN_CANDIDATE_PREFIX_RE` to recognize missing leading character (`^[0-9]{5}[A-Z]{2}[0-9]{3,4}`), extra leading character (`^[A-Z]{1,2}[0-9]{5}`), and internal space after the industry code (`[A-Z]{1,2}[0-9]{5}\s`).

### Defect 5 — Repeated `Intl.DateTimeFormat` Allocation in Batches (`src/utils/input.ts`, `src/domain/validation/validateCin.ts`, `src/domain/validation/validateBatch.ts`)
- **Observed issue:** `getCurrentIstYear()` instantiated a new `Intl.DateTimeFormat` on every CIN line inside `validateBatch()`.
- **Fix:** Cached a module-level `IST_YEAR_FORMATTER` in `input.ts` and computed `referenceIstYear` **once per batch** in `validateBatch.ts` (preserving injectable `referenceDate` determinism).

### Areas Reviewed With No Defects Found
- CIN segment slicing (`slice(0,1)`, `(1,6)`, `(6,8)`, `(8,12)`, `(12,15)`, `(15,21)`) — exact, zero off-by-one errors.
- Status precedence (`invalid` > `unconfirmed_reference` > `valid_format`) — verified when `TS` co-occurs with structural errors.
- Leading-zero preservation (`industryCode` & `registrationNumber` kept as strings).
- `O(n)` duplicate tracking via `Map<string, number>` — exact first-occurrence line links across casing/whitespace variants and invalid duplicates.
- Line splitting across `\r\n`, `\n`, `\r` and original 1-indexed line numbering.
- No ReDoS risk (all regexes anchored with small bounded quantifiers).
- ASCII-only uppercase avoids locale case-folding bugs (`ı`, `ß`).

---

## 3. Actual Benchmark Results (10,000 Mixed CIN + LLPIN Lines)

Measured in Node `v24.19.0` on identical 10,000-line input (5,000 CINs + 5,000 LLPINs, 1 warmup run followed by 5 timed runs, fixed `referenceDate: 2026-12-28T11:00:00Z`):

| Metric | Before | After |
| --- | --- | --- |
| 5 individual runs (ms) | `261.66, 291.58, 252.49, 256.41, 257.01` | `19.78, 18.16, 17.89, 19.46, 14.02` |
| **Median (ms)** | **`257.01 ms`** | **`18.16 ms`** |
| Vitest `validateBatch.test.ts` (1k + 10k) | `321 ms` | `39 ms` |

Web Workers are unnecessary at ~18 ms per 10,000 lines; pagination in the UI layer will keep DOM rendering fast.

---

## 4. Reference Data Audit & Limitations

- **State codes (46 entries):** 30 `documented`, 8 `historically_observed` (`PN`, `TZ`, `UR`, `OR`, `TG`, `CT`, `DN`, `DD`), 8 `unconfirmed` (`TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, `LA`).
  - Directly observed real CINs confirm recognition of `PN`, `TZ`, `UR`, `TG`, `MH`, `DL`, `KA`, `RJ`, `WB` — they do **not** establish full regulatory definitions or cutover dates.
  - `OR`, `CT`, `DN`, and `DD` are classified as `historically_observed` based on consistent MCA-derived secondary tables; direct official MCA PDFs were not retrieved.
  - All 8 `unconfirmed` codes remain `unconfirmed_reference` with `stateName` omitted.
- **Company types (12 entries):** `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`. Unverified blog-cited codes (`NPO`, `NID`, `MTC`) remain excluded. Observed real CINs confirm `PTC`, `PLC`, and `FTC` usage; statutory nuances (e.g., Section 8 licensing, ≥51% government shareholding) are not verified by format alone.
- **Important note on `String.prototype.trim()`:** ECMAScript `trim()` strips *leading/trailing* `\uFEFF` (BOM) and `\u00A0` (NBSP) as whitespace while preserving `raw`. *Internal* `\uFEFF`/`\u00A0` and *any* `\u200B` (zero-width space) are not stripped and trigger `NON_ASCII_CHARACTER`.

---

## 5. Remaining Risks

1. **No check digit / checksum:** A format-valid CIN/LLPIN can be fabricated or belong to a struck-off/dissolved entity.
2. **Unconfirmed codes pending offline MCA audit:** Auditing a real `data.gov.in` Company Master Data extract would resolve `TS`/`OD`/`UT`/`UK`/`UA`/`CG`/`DH`/`LA` and any rare company type codes beyond the core 12.
3. **Invalid `Date` passed via API:** `getCurrentIstYear(new Date('invalid'))` will throw `RangeError` from `Intl.DateTimeFormat.format()` if a caller injects an invalid `Date` object.
4. **FLLPIN format unresolved:** Foreign LLP identifiers are out of scope and not heuristically matched.

---

## 6. Reproducing Tests & Checks

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Or run all four gates together:

```bash
npm run check
```
