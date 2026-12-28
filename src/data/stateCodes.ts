import type { StateCodeRecord } from '../domain/types.ts';

/**
 * Indian CIN State & Regional RoC Code Registry (positions 7–8).
 *
 * Provenance limitation: Direct official MCA Master Data specification PDFs
 * were not retrievable during research. Classifications strictly distinguish:
 * - 'documented': Standard state/UT codes aligned across government & registry sources.
 * - 'historically_observed': Legacy or regional RoC codes supported by observed real CIN records.
 * - 'unconfirmed': Codes cited by third-party articles without confirmed authoritative MCA records.
 *   Unconfirmed codes MUST NOT be treated as unconditionally 'valid_format', nor declared nonexistent.
 */
export const STATE_CODES: readonly StateCodeRecord[] = [
  // Documented standard State & UT codes
  {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
    notes: 'Pre-2014 undivided Andhra Pradesh companies may also carry AP.',
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'AS',
    name: 'Assam',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'BR',
    name: 'Bihar',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'DL',
    name: 'Delhi',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list; observed on homepage demo (e.g. U46909DL2026PTC554593).',
  },
  {
    code: 'GA',
    name: 'Goa',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'HR',
    name: 'Haryana',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'JK',
    name: 'Jammu and Kashmir',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'KA',
    name: 'Karnataka',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list; observed in public listings (e.g. U72900KA2010PTC086596).',
  },
  {
    code: 'KL',
    name: 'Kerala',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'LD',
    name: 'Lakshadweep',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list; verified on real CINs (e.g. L17110MH1973PLC019786, U62013MH2023PTC411571).',
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'MN',
    name: 'Manipur',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'NL',
    name: 'Nagaland',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'PB',
    name: 'Punjab',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'PY',
    name: 'Puducherry',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list; observed in public listing (e.g. U74999RJ1857PLC000649).',
  },
  {
    code: 'SK',
    name: 'Sikkim',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'TR',
    name: 'Tripura',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list aligned across government and registry references.',
  },
  {
    code: 'WB',
    name: 'West Bengal',
    tier: 'documented',
    provenance: 'Standard Indian state/UT code list; observed in public listings (e.g. U15499WB1863PTC000111).',
  },

  // Historically observed legacy & regional RoC codes
  {
    code: 'PN',
    name: 'Maharashtra (RoC Pune)',
    tier: 'historically_observed',
    provenance: 'Observed on multiple public corporate records (e.g. U29299PN2002PTC017405, U29309PN2019FTC182806, U31909PN1991PTC063403).',
    notes: 'Regional RoC sub-code for Pune within Maharashtra.',
  },
  {
    code: 'TZ',
    name: 'Tamil Nadu (RoC Coimbatore)',
    tier: 'historically_observed',
    provenance: 'Observed on public corporate record (e.g. U29199TZ2006PTC012910).',
    notes: 'Regional RoC sub-code for Coimbatore within Tamil Nadu.',
  },
  {
    code: 'UR',
    name: 'Uttarakhand',
    tier: 'historically_observed',
    provenance: 'Observed on public corporate record (e.g. U72900UR2016PTC007297).',
    notes: 'Legacy/historical RoC code for Uttarakhand (formerly Uttaranchal).',
  },
  {
    code: 'OR',
    name: 'Odisha',
    tier: 'historically_observed',
    provenance: 'Legacy Orissa code consistently documented in MCA-derived reference tables; direct MCA PDF not retrieved.',
    notes: 'Historical code for Odisha (formerly Orissa).',
  },
  {
    code: 'TG',
    name: 'Telangana',
    tier: 'historically_observed',
    provenance: 'Observed on public corporate record (e.g. U64201TG2020PTC144088).',
    notes: 'Post-2014 code used for Telangana; third-party sources conflict on TG vs TS prevalence.',
  },
  {
    code: 'CT',
    name: 'Chhattisgarh',
    tier: 'historically_observed',
    provenance: 'Widely documented MCA RoC Chhattisgarh code across secondary corporate registries; direct MCA PDF not retrieved.',
    notes: 'Third-party sources also mention CG without authoritative confirmation.',
  },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli',
    tier: 'historically_observed',
    provenance: 'Legacy UT code prior to January 2020 merger with Daman and Diu; direct MCA PDF not retrieved.',
    notes: 'Pre-merger Union Territory code.',
  },
  {
    code: 'DD',
    name: 'Daman and Diu',
    tier: 'historically_observed',
    provenance: 'Legacy UT code prior to January 2020 merger with Dadra and Nagar Haveli; direct MCA PDF not retrieved.',
    notes: 'Pre-merger Union Territory code.',
  },

  // Unconfirmed codes mentioned in third-party sources (NOT unconditionally valid)
  {
    code: 'TS',
    name: 'Telangana (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Referenced in secondary articles and one unverified search snippet; conflicting claims exist vs TG and no official MCA/data.gov.in extract was retrieved.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'OD',
    name: 'Odisha (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Claimed by third-party compliance articles as a newer code for Odisha; no live MCA record was retrieved to verify prevalence.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'UT',
    name: 'Uttarakhand (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Claimed by some third-party sources as an updated Uttarakhand code; conflicts with UK, UA, and UR.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'UK',
    name: 'Uttarakhand (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Claimed by some third-party sources as an updated Uttarakhand code; conflicts with UT, UA, and UR.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'UA',
    name: 'Uttarakhand (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Claimed by some third-party sources as an older Uttaranchal code; no verified MCA CIN record was retrieved.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'CG',
    name: 'Chhattisgarh (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Claimed by some third-party sources as an alternate Chhattisgarh code; no verified MCA CIN record was retrieved.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'DH',
    name: 'Dadra and Nagar Haveli and Daman and Diu (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Occasionally speculated for the post-January 2020 merged UT; no verified MCA CIN record was retrieved.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
  {
    code: 'LA',
    name: 'Ladakh (unconfirmed alias)',
    tier: 'unconfirmed',
    provenance: 'Post-October 2019 UT; whether MCA issues LA CINs separately from JK was not confirmed from official records.',
    notes: 'Requires audit against an official MCA or data.gov.in Master Data extract before confirmation.',
  },
];

export const STATE_CODE_MAP: ReadonlyMap<string, StateCodeRecord> = new Map(
  STATE_CODES.map((entry) => [entry.code, entry]),
);
