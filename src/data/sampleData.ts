/**
 * Illustrative format-validation sample batch.
 * Used strictly to demonstrate format decoding, diagnostics, duplicate detection,
 * and unconfirmed reference handling — NOT live MCA verification records.
 */
export const SAMPLE_IDENTIFIERS: readonly string[] = [
  'L17110MH1973PLC019786',
  'U29299PN2002PTC017405',
  'aaa-1234',
  'U72900TS2024PTC123456',
  'AAA1234',
  'X12A45ZZ2099XYZ12345B',
  'AAA-1234',
  'F04662',
];

export const SAMPLE_INPUT_TEXT = SAMPLE_IDENTIFIERS.join('\n');
