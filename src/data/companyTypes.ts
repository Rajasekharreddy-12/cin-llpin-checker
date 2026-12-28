import type { CompanyTypeRecord } from '../domain/types.ts';

/**
 * Core Indian CIN Company Type / Ownership Codes (positions 13–15).
 *
 * Includes the 12 codes consistently aligned across cross-checked MCA-derived
 * references. Unverified codes occasionally cited by third-party blogs (such as
 * NPO, NID, or MTC) are intentionally excluded until audited against an official
 * MCA or data.gov.in Master Data extract.
 */
export const COMPANY_TYPES: readonly CompanyTypeRecord[] = [
  {
    code: 'PTC',
    name: 'Private Limited Company',
    category: 'private',
    provenance: 'Core MCA classification consistently documented and observed on real CINs (e.g. U62013MH2023PTC411571).',
  },
  {
    code: 'PLC',
    name: 'Public Limited Company',
    category: 'public',
    provenance: 'Core MCA classification consistently documented and observed on real CINs (e.g. L17110MH1973PLC019786).',
  },
  {
    code: 'OPC',
    name: 'One Person Company',
    category: 'private',
    provenance: 'Core MCA classification introduced under the Companies Act, 2013 (effective April 2014).',
  },
  {
    code: 'NPL',
    name: 'Not-for-Profit License Company (Section 8)',
    category: 'non_profit',
    provenance: 'Core MCA classification for licensed non-profit companies (Section 8 / former Section 25).',
  },
  {
    code: 'GOI',
    name: 'Government of India Company',
    category: 'government',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'SGC',
    name: 'State Government Company',
    category: 'government',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'FTC',
    name: 'Subsidiary of a Foreign Company (Private)',
    category: 'private',
    provenance: 'Core MCA classification observed on public corporate records (e.g. U29309PN2019FTC182806).',
  },
  {
    code: 'FLC',
    name: 'Financial Lease Company (Public)',
    category: 'public',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'GAP',
    name: 'General Association — Public',
    category: 'public',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'GAT',
    name: 'General Association — Private',
    category: 'private',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'ULL',
    name: 'Public Company with Unlimited Liability',
    category: 'public',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
  {
    code: 'ULT',
    name: 'Private Company with Unlimited Liability',
    category: 'private',
    provenance: 'Core MCA classification consistently documented across MCA-derived reference lists.',
  },
];

export const COMPANY_TYPE_MAP: ReadonlyMap<string, CompanyTypeRecord> = new Map(
  COMPANY_TYPES.map((entry) => [entry.code, entry]),
);
