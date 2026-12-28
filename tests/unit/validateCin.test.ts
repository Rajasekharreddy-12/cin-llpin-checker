import { describe, expect, it } from 'vitest';
import { validateCin, validateIdentifier } from '../../src/domain/validation/index.ts';
import { normalizeIdentifier } from '../../src/utils/input.ts';

const DEC_2026_IST = new Date('2026-12-28T11:00:00Z');
// 2026-12-31T18:29:59Z === 2026-12-31T23:59:59+05:30 (IST: still 2026)
const DEC_31_BEFORE_MIDNIGHT_IST = new Date('2026-12-31T18:29:59Z');
// 2026-12-31T18:30:00Z === 2027-01-01T00:00:00+05:30 (IST: already 2027, UTC: still 2026)
const JAN_01_AT_MIDNIGHT_IST = new Date('2026-12-31T18:30:00Z');

describe('validateCin — valid cases (table-driven)', () => {
  it.each([
    {
      label: 'listed public company (Reliance fixture)',
      input: 'L17110MH1973PLC019786',
      expectedListing: 'Listed (per CIN prefix)',
      expectedState: 'Maharashtra',
      expectedYear: 1973,
      expectedType: 'Public Limited Company',
      expectedIndustry: '17110',
      expectedSerial: '019786',
    },
    {
      label: 'unlisted public company',
      input: 'U72900KA2018PLC001234',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Karnataka',
      expectedYear: 2018,
      expectedType: 'Public Limited Company',
      expectedIndustry: '72900',
      expectedSerial: '001234',
    },
    {
      label: 'private limited company (synthetic fixture)',
      input: 'U72900AP2020PTC123456',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Andhra Pradesh',
      expectedYear: 2020,
      expectedType: 'Private Limited Company',
      expectedIndustry: '72900',
      expectedSerial: '123456',
    },
    {
      label: 'One Person Company',
      input: 'U62011DL2021OPC098765',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Delhi',
      expectedYear: 2021,
      expectedType: 'One Person Company',
      expectedIndustry: '62011',
      expectedSerial: '098765',
    },
    {
      label: 'Central government company (GOI)',
      input: 'U40100DL1989GOI000012',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Delhi',
      expectedYear: 1989,
      expectedType: 'Government of India Company',
      expectedIndustry: '40100',
      expectedSerial: '000012',
    },
    {
      label: 'State government company (SGC)',
      input: 'U45200GJ1995SGC005432',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Gujarat',
      expectedYear: 1995,
      expectedType: 'State Government Company',
      expectedIndustry: '45200',
      expectedSerial: '005432',
    },
    {
      label: 'Not-for-profit company (Section 8 / NPL)',
      input: 'U85300TN2016NPL010203',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Tamil Nadu',
      expectedYear: 2016,
      expectedType: 'Not-for-Profit License Company (Section 8)',
      expectedIndustry: '85300',
      expectedSerial: '010203',
    },
    {
      label: 'leading-zero industry code and registration number',
      input: 'U01110KA2015PTC000042',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Karnataka',
      expectedYear: 2015,
      expectedType: 'Private Limited Company',
      expectedIndustry: '01110',
      expectedSerial: '000042',
    },
    {
      label: 'current-year incorporation (2026 IST)',
      input: 'U62013MH2026PTC999999',
      expectedListing: 'Unlisted (per CIN prefix)',
      expectedState: 'Maharashtra',
      expectedYear: 2026,
      expectedType: 'Private Limited Company',
      expectedIndustry: '62013',
      expectedSerial: '999999',
    },
    {
      label: 'lowercase and mixed-case input after normalization',
      input: normalizeIdentifier('  l17110Mh1973pLc019786\t'),
      expectedListing: 'Listed (per CIN prefix)',
      expectedState: 'Maharashtra',
      expectedYear: 1973,
      expectedType: 'Public Limited Company',
      expectedIndustry: '17110',
      expectedSerial: '019786',
    },
  ])('$label', ({
    input,
    expectedListing,
    expectedState,
    expectedYear,
    expectedType,
    expectedIndustry,
    expectedSerial,
  }) => {
    const res = validateCin(input, { referenceDate: DEC_2026_IST });
    expect(res.kind).toBe('CIN');
    expect(res.status).toBe('valid_format');
    expect(res.errors).toEqual([]);
    expect(res.decodedCin?.listingStatus).toBe(expectedListing);
    expect(res.decodedCin?.stateName).toBe(expectedState);
    expect(res.decodedCin?.incorporationYear).toBe(expectedYear);
    expect(res.decodedCin?.entityType).toBe(expectedType);
    expect(res.decodedCin?.industryCode).toBe(expectedIndustry);
    expect(res.decodedCin?.registrationNumber).toBe(expectedSerial);
  });

  it.each([
    ['PN', 'U29299PN2002PTC017405', 'Maharashtra (RoC Pune)'],
    ['TZ', 'U29199TZ2006PTC012910', 'Tamil Nadu (RoC Coimbatore)'],
    ['UR', 'U72900UR2016PTC007297', 'Uttarakhand'],
    ['OR', 'U72900OR2010PTC012345', 'Odisha'],
    ['TG', 'U64201TG2020PTC144088', 'Telangana'],
    ['CT', 'U74999CT2018PTC008888', 'Chhattisgarh'],
    ['DN', 'U74999DN2012PTC000123', 'Dadra and Nagar Haveli'],
    ['DD', 'U74999DD2012PTC000456', 'Daman and Diu'],
  ])('accepts historically observed/regional code %s with info note', (code, cin, expectedState) => {
    const res = validateCin(cin, { referenceDate: DEC_2026_IST });
    expect(res.status).toBe('valid_format');
    expect(res.errors).toEqual([]);
    expect(res.decodedCin?.stateCode).toBe(code);
    expect(res.decodedCin?.stateName).toBe(expectedState);
    expect(res.decodedCin?.stateTier).toBe('historically_observed');
    expect(res.warnings.some((w) => w.code === 'CIN_HISTORICAL_STATE_CODE')).toBe(true);
  });
});

describe('validateCin — invalid, unconfirmed, and boundary cases', () => {
  it.each([
    ['20-char missing end', 'L17110MH1973PLC01978', 'CIN_INVALID_LENGTH'],
    ['20-char missing middle', 'L17110MH973PLC019786', 'CIN_INVALID_LENGTH'],
    ['20-char missing start (regression)', '17110MH1973PLC019786', 'CIN_INVALID_LENGTH'],
    ['22-char extra end', 'L17110MH1973PLC0197860', 'CIN_INVALID_LENGTH'],
    ['22-char extra start (regression)', 'XL17110MH1973PLC019786', 'CIN_INVALID_LENGTH'],
    ['invalid listing prefix', 'X17110MH1973PLC019786', 'CIN_INVALID_LISTING_INDICATOR'],
    ['letters inside industry code', 'L17A10MH1973PLC019786', 'CIN_INVALID_INDUSTRY_CODE'],
    ['digits inside state code', 'L17110M11973PLC019786', 'CIN_INVALID_STATE_FORMAT'],
    ['unknown state code', 'L17110ZZ1973PLC019786', 'CIN_UNKNOWN_STATE_CODE'],
    ['non-numeric incorporation year', 'L17110MH19A3PLC019786', 'CIN_INVALID_YEAR_FORMAT'],
    ['year 0000', 'L17110MH0000PLC019786', 'CIN_YEAR_ZERO'],
    ['future incorporation year', 'U72900MH2027PTC123456', 'CIN_YEAR_FUTURE'],
    ['unknown company type', 'L17110MH1973XYZ019786', 'CIN_UNKNOWN_COMPANY_TYPE'],
    ['digits inside company type', 'L17110MH1973P1C019786', 'CIN_INVALID_COMPANY_TYPE_FORMAT'],
    ['letters inside registration number', 'L17110MH1973PLC01978A', 'CIN_INVALID_REGISTRATION_NUMBER'],
    ['extra punctuation inside 21 chars', 'L17110MH1973PLC01978.', 'CIN_INVALID_REGISTRATION_NUMBER'],
    ['internal whitespace', 'L17110 MH1973PLC019786', 'INTERNAL_WHITESPACE'],
  ])('rejects %s (%s)', (_label, input, expectedCode) => {
    const res = validateIdentifier(input, { referenceDate: DEC_2026_IST });
    expect(res.kind).toBe('CIN');
    expect(res.status).toBe('invalid');
    expect(res.errors.some((e) => e.code === expectedCode)).toBe(true);
  });

  it.each(['TS', 'OD', 'UT', 'UK', 'UA', 'CG', 'DH', 'LA'])(
    'returns unconfirmed_reference for unconfirmed state code %s without asserting existence or name',
    (code) => {
      const res = validateCin(`U72900${code}2024PTC123456`, {
        referenceDate: DEC_2026_IST,
      });
      expect(res.status).toBe('unconfirmed_reference');
      expect(res.errors).toEqual([]);
      expect(res.decodedCin?.stateCode).toBe(code);
      expect(res.decodedCin?.stateTier).toBe('unconfirmed');
      expect(res.decodedCin?.stateName).toBeUndefined();
      expect(res.warnings.some((w) => w.code === 'CIN_UNCONFIRMED_STATE_CODE')).toBe(true);
    },
  );

  it('prioritizes invalid status over unconfirmed_reference when structural errors also exist', () => {
    const res = validateCin('X72900TS2099XYZ123456', { referenceDate: DEC_2026_IST });
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual([
      'CIN_INVALID_LISTING_INDICATOR',
      'CIN_YEAR_FUTURE',
      'CIN_UNKNOWN_COMPANY_TYPE',
    ]);
    expect(res.warnings.some((w) => w.code === 'CIN_UNCONFIRMED_STATE_CODE')).toBe(true);
  });

  it('returns all 6 segment errors simultaneously and omits misleading decoded fields', () => {
    const res = validateCin('X12A45ZZ2099XYZ12345B', { referenceDate: DEC_2026_IST });
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual([
      'CIN_INVALID_LISTING_INDICATOR',
      'CIN_INVALID_INDUSTRY_CODE',
      'CIN_UNKNOWN_STATE_CODE',
      'CIN_YEAR_FUTURE',
      'CIN_UNKNOWN_COMPANY_TYPE',
      'CIN_INVALID_REGISTRATION_NUMBER',
    ]);
    expect(res.decodedCin).toBeUndefined();
  });

  it('handles UTC vs IST year boundary accurately', () => {
    // 2026-12-31 23:59:59 IST -> 2027 must still be rejected
    const beforeMidnight = validateCin('U72900MH2027PTC123456', {
      referenceDate: DEC_31_BEFORE_MIDNIGHT_IST,
    });
    expect(beforeMidnight.status).toBe('invalid');
    expect(beforeMidnight.errors.map((e) => e.code)).toEqual(['CIN_YEAR_FUTURE']);

    // 2027-01-01 00:00:00 IST (still 2026-12-31 18:30:00 UTC) -> 2027 is valid
    const atMidnight = validateCin('U72900MH2027PTC123456', {
      referenceDate: JAN_01_AT_MIDNIGHT_IST,
    });
    expect(atMidnight.status).toBe('valid_format');
    expect(atMidnight.decodedCin?.incorporationYear).toBe(2027);
  });

  it('emits non-blocking plausibility warnings for pre-1850 year and all-zero numeric segments', () => {
    const res = validateCin('U00000MH1845PTC000000', { referenceDate: DEC_2026_IST });
    expect(res.status).toBe('valid_format');
    expect(res.errors).toEqual([]);
    expect(res.warnings.map((w) => w.code)).toEqual([
      'CIN_ALL_ZERO_INDUSTRY_CODE',
      'CIN_YEAR_PRE_1850',
      'CIN_ALL_ZERO_REGISTRATION_NUMBER',
    ]);
  });

  it('returns unsupported-identifier diagnostic for FCRN, PAN, GSTIN, DIN', () => {
    expect(validateIdentifier('F04662').errors[0]?.code).toBe('UNSUPPORTED_FCRN');
    expect(validateIdentifier('ABCDE1234F').errors[0]?.code).toBe('UNSUPPORTED_PAN');
    expect(validateIdentifier('27AABCU9603R1ZM').errors[0]?.code).toBe('UNSUPPORTED_GSTIN');
    expect(validateIdentifier('03287473').errors[0]?.code).toBe('UNSUPPORTED_DIN');
  });
});
