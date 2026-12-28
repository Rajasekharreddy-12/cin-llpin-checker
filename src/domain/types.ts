export type ValidationStatus =
  | 'valid_format'
  | 'unconfirmed_reference'
  | 'invalid';

export type IdentifierKind = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type StateCodeTier =
  | 'documented'
  | 'historically_observed'
  | 'unconfirmed';

export type IssueSeverity = 'error' | 'warning' | 'info';

export type IdentifierSegment =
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

export interface StateCodeRecord {
  code: string;
  /** Mapped state/UT name only when documented or historically observed. */
  name: string;
  tier: StateCodeTier;
  provenance: string;
  notes?: string;
}

export interface CompanyTypeRecord {
  code: string;
  name: string;
  category: 'private' | 'public' | 'government' | 'non_profit' | 'other';
  provenance: string;
  notes?: string;
}

export interface ValidationIssue {
  code: string;
  severity: IssueSeverity;
  segment?: IdentifierSegment;
  /** 1-indexed inclusive [start, end] range within the normalized input. */
  position?: readonly [number, number];
  message: string;
  suggestion?: string;
}

/**
 * Decoded CIN fields. Each property is populated only when its own segment
 * parsed reliably so malformed segments never produce misleading output.
 */
export interface DecodedCin {
  entity: 'Company';
  listingCode?: 'L' | 'U';
  listingStatus?: 'Listed (per CIN prefix)' | 'Unlisted (per CIN prefix)';
  industryCode?: string;
  stateCode?: string;
  stateName?: string;
  stateTier?: StateCodeTier;
  stateNote?: string;
  incorporationYear?: number;
  entityTypeCode?: string;
  entityType?: string;
  registrationNumber?: string;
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

export interface ValidationOptions {
  /** Injectable reference date for deterministic IST future-year checks. */
  referenceDate?: Date;
  /** Optional precomputed IST calendar year (avoids repeating date formatting in batches). */
  referenceIstYear?: number;
}

export interface IdentifierValidationOutput {
  kind: IdentifierKind;
  status: ValidationStatus;
  decodedCin?: DecodedCin;
  decodedLlpin?: DecodedLlpin;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  suggestions: string[];
}

export interface ValidationResult {
  lineNumber: number;
  raw: string;
  normalized: string;
  kind: IdentifierKind;
  status: ValidationStatus;
  decodedCin?: DecodedCin;
  decodedLlpin?: DecodedLlpin;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  /** Primary unambiguous correction suggestion, if any. */
  suggestedCorrection?: string;
  isDuplicate: boolean;
  duplicateOfLine?: number;
}

export interface BatchSummary {
  totalRawLines: number;
  blankLinesSkipped: number;
  totalProcessed: number;
  validFormatCount: number;
  unconfirmedReferenceCount: number;
  invalidCount: number;
  uniqueCount: number;
  duplicateCount: number;
  cinCount: number;
  llpinCount: number;
  unknownCount: number;
}

export interface BatchValidationResult {
  results: ValidationResult[];
  summary: BatchSummary;
}
