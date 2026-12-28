# Accessibility & Responsive Design Audit

> **Stage:** Accessibility & Responsive Design Audit (feature scope frozen).  
> **Date:** 2026-12-28 (IST)  
> **Target Standard:** WCAG 2.2 AA practices (not claimed as a formal third-party conformance certification).

---

## 1. Accessibility Design Decisions

- **Semantic landmarks & heading hierarchy:**
  - `<header>` (`AppHeader`), `<main id="main-content">` (`IntroSection` `h1`, `IdentifierInput`, `Results` `h2` / `ResultCard` `h3`, `FormatGuide` `h2` / `h3`), and `<footer>` (`AppFooter`).
  - Skip-to-main-content link (`#main-content`) visible on keyboard focus.
- **Native controls & minimal ARIA:**
  - Native `<button>`, `<textarea>`, `<input>`, `<select>`, `<label>`, `<dl>/<dt>/<dd>`, and `<a>` elements throughout.
  - `aria-pressed` on status filter buttons (`ResultsToolbar.tsx`).
  - `aria-hidden="true"` on all decorative Lucide icons and visual pipe dividers.
- **Focus & sticky-header clearance:**
  - `scroll-padding-top: 76px` on `html` prevents focused or anchor-linked elements (`#format-guide`, `#main-content`) from being obscured beneath the `60px` sticky header.
  - `prefers-reduced-motion: reduce` disables smooth scrolling (`scroll-behavior: auto`).
  - Consistent `focus-visible` 2px focus rings (`--brand-primary`) on all interactive controls.
- **Touch targets:**
  - Primary and secondary buttons, selects, and links sized at `36px–42px` minimum height (meeting WCAG 2.2 AA 2.5.8 Target Size Minimum `24×24px` and providing comfortable mobile touch targets).
- **Color + text + icon pairing:**
  - Every status (`Valid format`, `Needs review`, `Invalid`) pairs accessible foreground/background contrast (`#146c38`, `#92400e`, `#b42318`) with distinct Lucide icons and explicit text labels.
  - Primary brand interactive text/controls use `#864d94` (~6.1:1 on `#ffffff`).
- **Live-region discipline:**
  - Removed `aria-live="polite"` from the per-keystroke identifier counter so screen readers do not announce every typed character.
  - Retained polite announcements for validation summary (`ResultsSummary`), matching result count (`ResultsToolbar`), stale-results banner (`role="status"`), empty-filter state (`role="status"`), and clipboard copy success/failure.

---

## 2. Responsive Layout Strategy

- **Single centered container:** `max-w-5xl` (`1024px`) with `px-4 sm:px-6` keeps desktop (`1440px`, `1920px`) reading widths comfortable without stretching.
- **No `overflow-x: hidden` masking:** Removed `overflow-x: hidden` from `body` in `src/index.css` so any real overflow is caught rather than hidden.
- **Safe wrapping:** `break-all` on raw/normalized monospace identifiers and `break-words` on messages/decoded fields prevent long strings (e.g., 10,000-char lines) from expanding cards past `320px`.
- **Mobile stacking:** Full-width `Check identifiers` CTA on `< sm`, 2×2 `ResultsSummary` grid on `< sm`, wrapped filter pills, and wrapped pagination controls.

---

## 3. Confirmed Defects & Fixes Applied

1. **`Try sample data` auto-validated on click (`src/App.tsx`):**
   - *Fix:* Removed `runValidation(SAMPLE_INPUT_TEXT)` from `handleLoadSample()`. Clicking `Try sample data` now only populates the textarea and updates the live count; validation runs only when `Check identifiers` or `Ctrl+Enter` / `Cmd+Enter` is triggered.
2. **Global `overflow-x: hidden` on `body` (`src/index.css`):**
   - *Fix:* Removed `overflow-x: hidden` and verified zero horizontal overflow directly across `320px`–`1920px`.
3. **Missing `scroll-padding-top` & reduced-motion rule (`src/index.css`):**
   - *Fix:* Added `scroll-padding-top: 76px` and `@media (prefers-reduced-motion: reduce)`.
4. **Verbose per-keystroke `aria-live="polite"` (`src/components/IdentifierInput.tsx`):**
   - *Fix:* Removed `aria-live="polite"` from the live counter to avoid noisy announcements while typing.
5. **Small touch targets (`AppHeader.tsx`, `ResultsToolbar.tsx`, `PaginationControls.tsx`, `ValidationIssues.tsx`):**
   - *Fix:* Increased Clear Search button from `24×24px` to `32×32px` (`h-8 w-8`), and raised control minimum heights to `36px–40px`.
6. **Three mobile polish fixes verified (`ResultsSummary.tsx`, `FormatGuide.tsx`, `ValidationIssues.tsx`):**
   - Removed stray left border on `Invalid` in mobile 2×2 summary grid, hid `|` dividers on `< sm` in `FormatGuide`, and added `whitespace-nowrap` to the `Suggested correction` code pill.

---

## 4. Browser Verification Status

Performed via local Playwright (`msedge`, headless) against `vite preview` (`http://127.0.0.1:4173/`):
- **Zero console errors, zero page errors.**
- **Zero horizontal overflow (`scrollWidth === innerWidth`)** across all 6 audited viewports: `320px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
- Verified `Try sample data` does not auto-validate, explicit `Check identifiers` click, `Export all (8) CSV` download (`9` rows), stale-results banner + disabled export on edit, and `Ctrl+Enter` re-submission.
- Visual screenshots inspected at `320px`, `390px`, and `1440px`.

---

## 5. Manual Testing Instructions (Chrome DevTools)

1. Run `npm run dev` and open `http://localhost:5173/` in Chrome.
2. Open DevTools (`F12`) → Toggle Device Toolbar (`Ctrl+Shift+M`) and test `320px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
3. Test keyboard-only navigation (`Tab`, `Shift+Tab`, `Enter` inside textarea for newlines, `Ctrl+Enter` / `Cmd+Enter` to submit, `Space`/`Enter` on filter pills, search clear, pagination, `Copy`, `Export all CSV`, and `Clear`).
4. Optional: Test with NVDA / VoiceOver and `200%` browser zoom.

---

## 6. Known Accessibility Limitations

- Full screen-reader testing (NVDA / JAWS / VoiceOver) and automated `axe-core` rule scanning were not executed; ARIA behavior is verified through semantic HTML review and React Testing Library queries.
- `200%` browser zoom and Windows High Contrast / forced-colors mode were not explicitly tested in a live browser.
