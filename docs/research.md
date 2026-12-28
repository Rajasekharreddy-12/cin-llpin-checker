# Research Findings: CIN & LLPIN Validation and FileSure Brand Analysis

> **Status:** Research updated with approved review decisions (foundation stage in progress).  
> **Research Date:** 2026-12-28 (IST)  
> **Epistemic Hygiene:** Every claim below is tagged as **Verified**, **Partially Verified / Conflicting**, **Unverified / Unresolved**, **Assumption**, or **Approved Product Decision**.

---

## 1. Executive Summary

1. **Format validation ≠ MCA verification.** Neither the 21-character CIN nor the LLPIN (`AAA-1234`) contains a mathematical check digit or checksum. Client-side validation can verify **structural conformance** and **known code decoding**, never whether an entity actually exists, is active, is struck off, or matches its current listing status.
2. **LLPINs cannot be decoded for state, year, listing status, or company type.** The user prompt asks to output listing status, state, year of incorporation, and company type for pasted identifiers — for LLPINs, the UI must explicitly report these fields as **not encoded in LLPIN** rather than fabricating values or appearing broken.
3. **Third-party Indian compliance blogs contradict each other heavily** — especially on Telangana (`TG` vs `TS`), Odisha (`OR` vs `OD`), Uttarakhand (`UR` / `UT` / `UA` / `UK`), Chhattisgarh (`CT` vs `CG`), LLPIN prefix meaning, and sub-RoC codes (`PN` for Pune, `TZ` for Coimbatore). A naive hardcoded regex or state list causes **false negatives** on legitimate companies.
4. **FileSure (`www.filesure.in`) has a clean, editorial, developer-friendly light visual system** anchored by `Geist` / `Geist Mono`, lavender-purple brand accent (`#a860b9`), slate primary ink (`#192839`), crisp `#e5e7eb` hairline borders, subtle warm rust secondary accents (`#a75707`), and a dark footer (`#0a0d12`).

---

## 2. FileSure (`filesure.in`) Visual & Product Study

### 2.1 Access & Limitations

- **Verified (`HTTP 200`):** `https://filesure.in` (redirected to `https://www.filesure.in/`) and its loaded CSS chunks under `/_next/static/chunks/` (notably `07rwktkjl0bh9.css` and `2jogh3710j30z.css`) were inspected in the browser on 2026-12-28.
- **Blocked (`HTTP 403` — Cloudflare Security Verification):** Navigating to the sample company profile page (`https://www.filesure.in/company/reliance-industries-limited/L17110MH1973PLC019786`) triggered a Cloudflare bot-verification interstitial (`"Performing security verification"`, Ray ID `a71028c4295cd9d6`). Per policy, automated browsing stopped immediately without attempting to bypass the challenge. Consequently, **standalone company profile, `/pricing`, and `/about` pages were not visited directly**.
- Background Next.js `_rsc` prefetches for `/company/ani-technologies-private-limited/U72900KA2010PTC086596` and `/director/bhavish-aggarwal/03287473` also returned `HTTP 403`.

### 2.2 Observed Positioning & Target Audience

- **Page title:** `FileSure - Instant Access to Indian Company Compliance and Business Profiles`
- **Hero headline:** `"India's company filings, analysed."` (`"analysed."` highlighted in `#a860b9`)
- **Subheadline:** `"Know any company before you deal with it. Find the ones worth pursuing, and reach the decision maker. All from audited accounts and certified filings."`
- **Target audience cues:** Explicitly cites `"For sales teams, banks, insurers and anyone who sells to businesses"`, alongside compliance/due-diligence workflows (MCA forms `AOC-4`, `MGT-7`, `PAS-3`, `CHG-1`, `MGT-14`, `INC-28`, `ADT-1`, `MR-1`, `MSME`, `CSR-2`, `SH-7`), free tools (`Compliance Check`, `XBRL Viewer`), and developer APIs/MCP connector.
- **Homepage search input placeholder:** `"Company name, CIN, LLPIN, FCRN, company PAN or GSTIN"`
- **Own corporate identity (footer):** `FileSure India Private Limited` · `CIN: U62013MH2023PTC411571`
- **Footer disclaimer pattern:** Explicitly notes that data comes from trusted sources without guaranteeing accuracy or accepting liability, and provides a DPO contact (`dpo@filesure.in`).

### 2.3 Observed Design Tokens (Verified from Stylesheet Chunks)

| Category | Token / Value | Usage |
| --- | --- | --- |
| Primary Font | `Geist` (`var(--font-geist), system-ui, -apple-system, sans-serif`) | Headings, UI, body |
| Monospace Font | `Geist Mono` (`var(--font-geist-mono), ui-monospace, monospace`) | Code/API, keyboard shortcuts (`Ctrl K`) |
| Brand Primary | `#a860b9` (`--lavender-500`), hover `#864d94` (`--lavender-600`) | CTAs, highlighted hero word, active cues |
| Brand Tints | `#f6eff8` (`--lavender-200`), `#f2e7f5`, `#e4cee9`, `#fbebff` | Soft badges, focus rings, hero gradient |
| Secondary Accent | `#a75707` (`--rust-500`), dot `#e07000`, tint `#fff6ed` | Warm secondary highlights, leads section |
| Light Surfaces | `#ffffff` (`--bg`), `#fafafa` (`--surface-1`), `#f9fafb` (`--surface-2`), `#f2f2f2` (`--surface-3`) | Page background, elevated panels, subtle fills |
| Dark Footer | `#0a0d12` (`--ink-bg`), `#e2e8f0` text, `#c79bd4` accent | Anchoring footer surface |
| Text Hierarchy | `#192839` primary, `#323232` body, `#545454` secondary, `#6b6e78` muted, `#8a8d96` note | Editorial contrast hierarchy |
| Borders | `#e5e7eb` default, `#d1d5db` inputs | Hairline dividers & control borders |
| Semantic Status | Success `#16a34a` / tint `#ecfdf3` / border `#bbf7d0`; Error `#de1818` / tint `#fef2f2` / border `#fecaca`; Warning `#e07000` / tint `#fff6ed` | Status pills & inline feedback |
| Radii | `6px` controls, `10px` fields, `14px` cards, `9999px` pills | Soft, modern SaaS geometry |
| Shadows | `0 2px 20px 0 #0000000a` card; `0 0 0 3px #f2e7f5` focus ring | Subtle elevation, no heavy drop shadows |

### 2.4 How FileSure Displays CIN / LLPIN / Metadata (Homepage Demos)

- Uppercase alphanumeric identifiers placed beneath entity names in tables (e.g., `U46909DL2026PTC554593`, `U46909MH2026PTC410934`, `ACB-7596`, `ACC-0186`), paired with compact entity-type badges (`PVT LTD`, `LLP`).
- Reliance Industries live preview displays `"Public · Listed"`, `"incorporated 8 May 1973 (53 years) · MUMBAI, Maharashtra"`.
- Leads table displays city stacked above muted state (e.g., `New Delhi` / `Delhi`, `Pune` / `Maharashtra`, `Bengaluru` / `Karnataka`).

---

## 3. Source Accessibility & Citation Integrity Note

> [!IMPORTANT]
> Direct PDF/HTML downloads from `mca.gov.in` (official CIN/LLPIN specification circulars and Master Data schema) were **not directly retrievable** via web search — search queries scoped to `site:mca.gov.in` and `site:gov.in` returned search-engine-grounded summaries citing mostly secondary/third-party sites rather than raw MCA PDF URLs. No fabricated circular numbers or official MCA URLs are included below.

**Sources consulted:**
- Direct browser inspection: `https://www.filesure.in/` (200 OK; subpages Cloudflare 403)
- Web search hits (secondary & registry sources — treat regulatory rules cautiously unless cross-verified):
  - Corporate registry listings confirming real CINs: ZaubaCorp (`zaubacorp.com`), Tofler (`tofler.in`), Tracxn (`tracxn.com`), InsiderBiz (`insiderbiz.in`), Reliance Industries (`ril.com`)
  - Official Gazette snippet referenced via search: `egazette.gov.in` (LLPIN `ACA-`/`ACB-` blocks)
  - MCA portal reference: `https://www.mca.gov.in` (MCA Services → Master Data)
  - Statutory text snippet: Companies (Amendment) Act, 2020 — Section 2(52) proviso (`indiankanoon.org`, `taxguru.in`, `simpliance.in`, `ibclaw.in`)
  - Third-party reference/explainer articles (noted for cross-checking and conflict detection): `falconebiz.com`, `companysregistration.com`, `salarybox.in`, `capreetiaggarwal.com`, `cspratik.com`, `taxguru.in`, `incorpx.io`, `fundraksha.com`, `refogo.com`, `complykart.com`, `instafinancials.com`, `indiafilings.com`, `razorpay.com`, `probe42.in`, `ddvat.gov.in`, `saudanama.com`, `geeksforgeeks.org`

---

## 4. CIN (Corporate Identification Number) Specification

### 4.1 Structure — Verified

A CIN is a **21-character** uppercase alphanumeric identifier assigned by the Registrar of Companies (RoC) under the Ministry of Corporate Affairs (MCA).

Example (verified as **Reliance Industries Limited**): `L17110MH1973PLC019786`

| Position (1-indexed) | Slice (0-indexed) | Length | Field | Format | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | `0..1` | 1 | Listing Status | `L` (Listed) or `U` (Unlisted) | **Verified** |
| 2–6 | `1..6` | 5 | Industry Code (NIC) | 5 ASCII digits (`0-9`) | **Verified** |
| 7–8 | `6..8` | 2 | State / RoC Code | 2 ASCII letters (`A-Z`) | **Verified (see §4.4 conflicts)** |
| 9–12 | `8..12` | 4 | Year of Incorporation | 4 ASCII digits (`0-9`) | **Verified (bounds nuance §4.6)** |
| 13–15 | `12..15` | 3 | Company Type / Ownership | 3 ASCII letters (`A-Z`) | **Verified (see §4.5)** |
| 16–21 | `15..21` | 6 | RoC Registration Sequence | 6 ASCII digits (`0-9`) | **Verified** |

Baseline structural regex:
```regex
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```

### 4.2 Check Digit / Checksum — Verified

- **CIN has NO mathematical check digit or checksum.**
- Passing regex and code-table validation proves **structural validity only** — it cannot confirm the company exists, is active (vs. struck off / dissolved / under liquidation / amalgamated), or has accurate metadata.

### 4.3 Segment 1: Listing Status (`L` / `U`) & Legal Caveats — Verified

- `L` = Listed, `U` = Unlisted — **strictly as encoded by the CIN prefix at issuance/last MCA CIN update**. Do **not** infer current stock-exchange listing status, trading status, or other current company details beyond what the identifier itself encodes.
- **Regulatory nuance (Companies (Amendment) Act, 2020 & Rule 2A):** The proviso inserted into **Section 2(52)** of the Companies Act, 2013, operationalized via **Rule 2A** (*Companies (Specification of Definitions Details) Second Amendment Rules, 2021*, effective 1 April 2021), excludes certain companies that only list non-convertible debt securities (NCDs) or non-convertible redeemable preference shares on a private placement basis (without listed equity) from being treated as "listed companies" under the Companies Act.
- **Lifecycle caveat:** When a company lists, delists, converts (`PTC` ↔ `PLC`, `OPC` → `PTC`), or shifts its registered office across states, MCA issues a **fresh Certificate of Incorporation with a new CIN** (same legal entity under Section 18). The CIN prefix alone cannot prove current exchange listing status.

### 4.4 Segment 3: State, Historical & Sub-RoC Codes — Partially Verified / Conflicting

This is the single biggest source of false negatives in naive CIN validators.

#### Standard States & Union Territories (commonly aligned across sources)
`AN` (Andaman & Nicobar), `AP` (Andhra Pradesh), `AR` (Arunachal Pradesh), `AS` (Assam), `BR` (Bihar), `CH` (Chandigarh), `DL` (Delhi), `GA` (Goa), `GJ` (Gujarat), `HP` (Himachal Pradesh), `HR` (Haryana), `JH` (Jharkhand), `JK` (Jammu & Kashmir), `KA` (Karnataka), `KL` (Kerala), `LD` (Lakshadweep), `MH` (Maharashtra), `ML` (Meghalaya), `MN` (Manipur), `MP` (Madhya Pradesh), `MZ` (Mizoram), `NL` (Nagaland), `PB` (Punjab), `PY` (Puducherry), `RJ` (Rajasthan), `SK` (Sikkim), `TN` (Tamil Nadu), `TR` (Tripura), `UP` (Uttar Pradesh), `WB` (West Bengal).

#### Sub-RoC Codes (Verified in Real Company CINs!)
| Code | Maps To | Evidence |
| --- | --- | --- |
| `PN` | **Maharashtra (RoC Pune)** | Confirmed on multiple real CINs: `U29299PN2002PTC017405`, `U29309PN2019FTC182806`, `U29120PN2002PTC017395`, `U31909PN1991PTC063403` |
| `TZ` | **Tamil Nadu (RoC Coimbatore)** | Confirmed on real CIN: `U29199TZ2006PTC012910` |

> Naive validators using only ISO/vehicle state codes reject valid Pune and Coimbatore companies!

#### Conflicting / Historical / Newly Created Codes
| Jurisdiction | Codes Seen | Conflict / Status |
| --- | --- | --- |
| **Telangana** | `TG`, `TS` | **Conflicting across blogs.** Real CIN `U64201TG2020PTC144088` confirms `TG`. Search surfaced `U82300TS2026PTC227905` suggesting `TS` is also in use, though unverified directly against MCA portal. Some blogs claim `TG` → `TS` (new), while others confuse MCA codes with Telangana's 2024 motor-vehicle plate change (`TS` → `TG`). |
| **Odisha** | `OR`, `OD` | **Partially verified.** `OR` is the legacy code (Orissa). Multiple sources claim `OD` is used for newer registrations, but no live MCA master-data extract was retrieved to verify the cutover date or prevalence. |
| **Uttarakhand** | `UR`, `UT`, `UA`, `UK` | **Partially verified / conflicting.** `UR` is confirmed in real CIN `U72900UR2016PTC007297`. Third-party articles variously list `UT`, `UA` (historical Uttaranchal), and `UK` without consistent agreement or official MCA citation. |
| **Chhattisgarh** | `CT`, `CG` | **Partially verified / conflicting.** `CT` is widely cited as the MCA RoC code. Some sources also list `CG` as an alias; live MCA prevalence is unverified. |
| **Dadra & Nagar Haveli and Daman & Diu** | `DN`, `DD` (and possibly `DH`?) | The two UTs merged in January 2020. Legacy `DN` and `DD` are widely documented; whether MCA actively issues a merged code (e.g., `DH`) is **unverified**. |
| **Ladakh** | `LA` | Created October 2019. Some sources list `LA`, but whether MCA issues `LA` CINs vs. retaining `JK` jurisdiction is **unverified**. |

**Approved product decision (replaces earlier draft):** Do **not** automatically classify unconfirmed state codes as valid. Store state codes in a three-tier registry with explicit source provenance:
- `documented`: standard state/UT codes aligned across government and registry references → **Valid format**.
- `historically_observed`: regional RoC and legacy codes (`PN`, `TZ`, `UR`, `TG` directly observed on public CIN records; `OR`, `CT`, `DN`, `DD` consistently listed across MCA-derived secondary tables without direct MCA PDF retrieval) → **Valid format** with a clear historical/sub-RoC provenance note (no false negatives for existing companies).
- `unconfirmed`: codes mentioned by third-party articles without authoritative MCA confirmation (e.g., `TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, `LA`) → **returned with distinct status `unconfirmed_reference`** (neither unconditionally `valid_format` nor claimed definitively nonexistent), with provenance explanation inside `src/data/` so they can be promoted cleanly once audited against an official `data.gov.in` / MCA dump.

### 4.5 Segment 5: Company Type Codes (Characters 13–15)

#### Core 12 MCA Codes (Consistent Across Cross-Checked Sources)
| Code | Meaning | Typical Category |
| --- | --- | --- |
| `PTC` | Private Limited Company | Private, limited by shares |
| `PLC` | Public Limited Company | Public, limited by shares |
| `OPC` | One Person Company | Private, single member (introduced under Companies Act, 2013 — effective Apr 2014) |
| `NPL` | Not-for-Profit License Company (Section 8 / former Section 25) | Charitable / non-profit |
| `GOI` | Government of India Company | Central Government owned (≥51%) |
| `SGC` | State Government Company | State Government owned (≥51%) |
| `FTC` | Subsidiary of a Company Incorporated Outside India | Foreign subsidiary (private) |
| `FLC` | Financial Lease Company (Public) | Public leasing company |
| `GAP` | General Association — Public | Public company limited by guarantee / association |
| `GAT` | General Association — Private | Private company limited by guarantee / association |
| `ULL` | Public Company with Unlimited Liability | Unlimited liability (public) |
| `ULT` | Private Company with Unlimited Liability | Unlimited liability (private) |

#### Unverified Codes Mentioned by Third-Party Blogs
Some sites also mention `NPO`, `NID`, or `MTC` without official MCA documentation or verified live CIN examples. These are **unresolved** and should **not** be treated as verified core codes without checking an actual `data.gov.in` Company Master Data dump.

#### Interesting Semantic Cross-Check (Soft Warning, Not Hard Error)
- `OPC` incorporated before **2014** is legally anomalous (OPC was introduced by the Companies Act, 2013, notified w.e.f. 1 April 2014) — worth emitting a **warning** rather than a hard failure, in case of retroactive MCA records or data entry errors.
- `L` paired with `OPC`, `NPL`, `GAT`, `GAP`, or `PTC`:
  - `L` + `PTC` can historically occur for debt-listed private companies prior to Rule 2A / Section 2(52) clarity, so emit an **informational warning**, never a hard rejection.
  - `L` + `OPC` is structurally incompatible under Companies Act 2013 (OPC cannot raise capital publicly) — emit a **warning**.

### 4.6 Segments 2 & 4: NIC Industry Code & Incorporation Year

- **NIC Code (digits 2–6):** 5 numeric digits representing principal economic activity under the **National Industrial Classification** (MoSPI). Older companies retain **NIC-2004** codes (aligned with ISIC Rev. 3.1) while newer companies use **NIC-2008** (aligned with ISIC Rev. 4) because CINs are not retroactively re-coded when NIC updates. The **exact MCA cutover date** from NIC-2004 to NIC-2008 was **not verified** from an official circular — so **do NOT validate NIC digits against an NIC-2008-only lookup table**, which would cause false negatives on pre-cutover companies! Simply validate 5 ASCII digits (`[0-9]{5}`), optionally flagging `00000` with a warning.
- **Incorporation Year (digits 9–12):**
  - India's first joint-stock company registration statute was the **Joint Stock Companies Act, 1850** (followed by 1857 and 1866).
  - Earliest surviving real CIN found in search: `U74999RJ1857PLC000649` (Jhunjhunu Commercial Company Limited, **1857**); also `L99999MH1863PLC000002` (Bombay Burmah Trading Corporation, **1863**).
  - **Approved rationale & caveat (revised from earlier draft):** **1850 is NOT an official MCA CIN validation cutoff** — no authoritative MCA rule states a minimum year of `1850`.
    - *Structural requirement:* 4 ASCII digits (`[0-9]{4}`).
    - *Temporal sanity check:* Year `> currentISTYear` (using `Asia/Kolkata` timezone) is logically impossible for an incorporated entity and is rejected as invalid; `0000` is not a calendar year and is rejected as invalid.
    - *Historical evidence note:* Years `< 1850` (and rare `1850–1856` values) should **not** be misrepresented as violating an official MCA rule. Before implementing `validateCin.ts`, treat pre-1850 strictly as a **documented sanity heuristic / warning** (or non-official historical bound explicitly labeled as such), citing the 1850 Joint Stock Companies Act and the earliest observed surviving CIN (`1857`).
- **Registration Sequence (digits 16–21):** 6 ASCII digits (`000000`–`999999`). Flag `000000` as suspicious (warning, not hard failure, until verified against MCA master data whether zero ever occurs). Note leading zeros are significant (`019786`, `000002`) — **never parse as an integer and drop leading zeros!**

---

## 5. LLPIN (Limited Liability Partnership Identification Number) Specification

### 5.1 Format — Verified

- Issued by MCA upon incorporation under the **Limited Liability Partnership Act, 2008** (effective 2009).
- **Format:** 3 uppercase ASCII letters + hyphen (`-`) + 4 ASCII digits, e.g., `AAA-1234`, `ACB-7596`, `ACC-0186`.
- **Length note (conflicting wording across sources):** Many articles call LLPIN a *"7-character alphanumeric code"* (counting the 3 letters + 4 digits while omitting the hyphen). The **canonical formatted string length is 8 characters including the hyphen** (`^[A-Z]{3}-[0-9]{4}$`).
- **Missing hyphen & typographic dash input:** Users and spreadsheets frequently drop the hyphen (`AAA1234`) or paste typographic dashes (`AAA–1234`, `AAA—1234`, `AAA−1234`).
  - **Approved product decision (replaces earlier draft):** **One predictable validation rule — no strict-mode toggle, no silent auto-correction.**
    - Only **trimming surrounding whitespace** and **converting lowercase ASCII letters (`a-z`) to uppercase (`A-Z`)** are performed as normalization; the original `raw` input is always preserved for transparency.
    - Hyphenless LLPINs (`AAA1234`) are **rejected as invalid** with a clear correction suggestion: `"Missing hyphen — did you mean 'AAA-1234'?"`.
    - Typographic dashes (`–`, `—`, `−`) are **rejected as invalid** with a diagnostic explaining that an ASCII hyphen (`-`) is required and suggesting the corrected string.
- **Sequential numbering (`0000` vs `0001–9999`):** Real-world series starts at `AAA-0001`, incrementing to `AAA-9999`, then rolling over in base-26 (`AAB-0001` … `AAZ-9999`, `ABA-0001`, …, `ACB-7596`, `ACC-0186` observed on FileSure in 2026). Flag `0000` as an error or warning (unverified if MCA ever assigns `0000`; likely starts at `0001`).

### 5.2 Conflict Resolved: Does `AAA` / `AAB` Encode Entity Size?

- Some third-party blogs (e.g., `razorpay.com`, `refogo.com` summaries) claim the 3-letter prefix represents whether an LLP is *"small/large"* or a specific entity category.
- **This is contradicted** by the sequential rollover behavior (`AAA` → `AAB` → `AAC` → … → `ACB` → `ACC` observed chronologically up through 2026 on FileSure itself) and by sources describing it purely as a sequential index.
- **Conclusion:** Treat the 3-letter prefix as an **opaque sequential series code**. Do **not** infer size, category, state, or year from it.

### 5.3 What CAN and CANNOT Be Decoded from an LLPIN

| Field | Can Decode from LLPIN? | Required UI Display Value |
| --- | --- | --- |
| Valid / Invalid format | **Yes** | `Valid format` / `Invalid` (structural regex `^[A-Z]{3}-[0-9]{4}$` only) |
| Entity | **Yes** | `LLP` |
| Listing status | **No** | `Not applicable` |
| State | **No** | `Not encoded in LLPIN` |
| Incorporation year | **No** | `Not encoded in LLPIN` |
| Entity type | **No** (no `PTC`/`PLC` subtype) | `Limited Liability Partnership` |
| Active / Struck-off Status | **No** | Requires live MCA Master Data lookup |

### 5.4 Related MCA Identifiers Users Might Accidentally Paste

| Identifier | Entity | Observed Format | Status |
| --- | --- | --- | --- |
| **FCRN** | Foreign Company (Sec. 380, Companies Act 2013) | `F` + 5 digits (e.g., `F04662`) | **Partially verified** — useful to *detect and explain* (*"Looks like an FCRN (Foreign Company Registration Number), which is not yet supported by this CIN/LLPIN checker"*) |
| **FLLPIN** | Foreign LLP (Form 27, LLP Act 2008) | Exact public pattern **unverified** in this research pass | **Unresolved** — do not write a speculative regex for FLLPIN |
| **PAN** | Permanent Account Number | `^[A-Z]{5}[0-9]{4}[A-Z]$` (10 chars) | Useful helpful hint (*"Looks like a PAN, not a CIN or LLPIN"*) |
| **GSTIN** | Goods & Services Tax ID | 15 chars (`^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$`) | Useful helpful hint (*"Looks like a GSTIN, not a CIN or LLPIN"*) |
| **DIN / DPIN** | Director / Designated Partner ID | 8 numeric digits | Useful helpful hint (*"Looks like an 8-digit DIN/DPIN"*) |

---

## 6. Tricky Inputs That Cause False Positives or False Negatives

### False Negatives (Rejecting Valid Identifiers)
1. Valid **sub-RoC codes**: `PN` (Pune, Maharashtra), `TZ` (Coimbatore, Tamil Nadu).
2. Valid **legacy/historical state codes**: `UR` (Uttarakhand), `OR` (Odisha), `TG` (Telangana), `DN`/`DD` (pre-merger UT).
3. Valid **19th-century incorporation years**: e.g., `1857`, `1863` (rejecting `< 1900` or `< 1956` is wrong!).
4. Valid **rare company types**: `GOI`, `SGC`, `NPL`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, `OPC`.
5. Valid **NIC-2004 codes** rejected by an NIC-2008-only lookup table.
6. **Lowercase, leading/trailing spaces, tabs, CRLF (`\r\n`)**, UTF-8 BOM (`\uFEFF`), non-breaking spaces (`\u00A0`), zero-width spaces (`\u200B`), or trailing commas/semicolons from Excel/Word/PDF copy-paste.
7. **Typographic dashes** (`–` en-dash, `—` em-dash, `−` minus sign) in LLPINs copied from Word/PDF/emails.
8. **Future-proofing the year ceiling**: hardcoding `2025` or `2026` breaks in `2027`!

### False Positives (Accepting Invalid Identifiers)
1. Accepting invalid listing character (e.g., `A`, `I`, `1`, `0` instead of `L` or `U`).
2. Accepting arbitrary 2-letter state codes (`XX`, `ZZ`, `IN`, `XY`) without checking the state registry.
3. Accepting arbitrary 3-letter company type codes (`XYZ`, `PVT`, `LTD`, `LLP`, `ABC`) instead of valid MCA codes.
4. Accepting impossible years (`0000`, `1492`, `2099`, `2027` when current IST year is `2026`).
5. Accepting `AAA-0000` (check whether `0000` is invalid) or `AA-1234` / `AAA-12345` / `AAA12345`.
6. Confusing visually similar characters: `O` (letter) vs `0` (digit), `I` (letter) vs `1` (digit), `L` (letter) vs `1` (digit). Error messages should pinpoint the **exact character position and expected type** (e.g., `"Position 2–6 (Industry Code) expects digits, found letter 'O' at position 3"`).
7. Treating a syntactically valid fake CIN (e.g., `U12345MH2020PTC123456`) as "verified company" — UI must visibly state **"Format Valid (Unverified against MCA)"**.
8. **Internal spaces** inside a CIN (e.g., `L17110 MH 1973 PLC 019786`) — naive `replace(/\s+/g, '')` would silently hide malformed tokens! Only trim outer whitespace (or flag internal whitespace explicitly).
9. **Excel CSV Formula Injection** on export if an attacker/user pastes `=CMD|' /C calc'!A0` or `+1234` and downloads CSV — must neutralize leading `=`, `+`, `-`, `@`, `\t`, `\r` characters when exporting!

---

## 7. Unresolved Questions & Recommended Follow-Up Verification

1. **Direct `data.gov.in` / MCA Master Data audit:** Download a recent MCA Company Master Data CSV from `data.gov.in` (offline verification) to empirically confirm the exact active prevalence of:
   - State codes `TS` vs `TG`, `OD` vs `OR`, `UT` / `UK` / `UA` vs `UR`, `CG` vs `CT`, `DH` vs `DN`/`DD`, and `LA`.
   - Company type codes beyond the core 12 (`NPO`, `NID`, `MTC`, etc.).
   - Whether `000000` registration numbers or `00000` NIC codes ever exist in live records.
   - Whether `0000` ever exists in live LLPINs.
2. **NIC-2004 → NIC-2008 cutover date:** Exact MCA circular date when new CIN assignments switched to NIC-2008.
3. **FLLPIN official regex:** Authoritative MCA examples/format for Foreign LLPINs.
4. **Resolved — Hyphenless LLPIN (`AAA1234`):** Approved decision is to **reject as invalid** and show a correction suggestion (`AAA-1234`), with no strict-mode toggle and no silent auto-correction.
5. **Resolved — Unconfirmed state codes (`TS`, `OD`, `UT`, `UK`, `UA`, `CG`, `DH`, `LA`):** Approved decision is **NOT** to automatically classify them as valid; distinguish `documented`, `historically_observed`, and `unconfirmed` in reference data with source provenance and clear uncertainty messaging.
6. **Remaining uncertainty — `1850` pre-act incorporation years:** Not an official MCA cutoff; confirm exact warning vs. invalid handling when implementing `validateCin.ts`.
