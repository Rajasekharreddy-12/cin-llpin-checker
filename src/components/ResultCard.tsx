import type { ValidationResult } from '../domain/types.ts';
import { ValidationIssues } from './ValidationIssues.tsx';
import { ValidationStatus } from './ValidationStatus.tsx';

interface ResultCardProps {
  result: ValidationResult;
}

function getEntityLabel(result: ValidationResult): string {
  if (result.kind === 'CIN') {
    return 'Company · CIN';
  }
  if (result.kind === 'LLPIN') {
    return 'LLP · LLPIN';
  }
  return 'Unrecognized';
}

interface FieldProps {
  label: string;
  value: string;
  mono?: boolean;
  muted?: boolean;
}

function DecodedField({ label, value, mono = false, muted = false }: FieldProps) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
        {label}
      </dt>
      <dd
        className={`mt-0.5 break-words text-sm font-medium ${
          mono ? 'font-mono' : ''
        } ${muted ? 'text-[var(--text-muted)] font-normal' : 'text-[var(--text-primary)]'}`}
      >
        {value}
      </dd>
    </div>
  );
}

export function ResultCard({ result }: ResultCardProps) {
  const wasTrimmedOrUppercased = result.raw !== result.normalized;
  const { decodedCin, decodedLlpin } = result;

  const stateDisplay = decodedCin?.stateName
    ? `${decodedCin.stateName} (${decodedCin.stateCode ?? ''})`
    : decodedCin?.stateCode
      ? `Unconfirmed (${decodedCin.stateCode})`
      : undefined;

  return (
    <article
      aria-label={`Line ${String(result.lineNumber)}: ${result.normalized}`}
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
    >
      {/* Card header */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
              Line {result.lineNumber}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {getEntityLabel(result)}
            </span>
          </div>

          <h3 className="mt-1.5 break-all font-mono text-base font-semibold tracking-tight text-[var(--text-primary)]">
            {result.normalized}
          </h3>

          {wasTrimmedOrUppercased && (
            <p className="mt-0.5 break-all text-xs text-[var(--text-muted)]">
              Original input:{' '}
              <code className="rounded bg-[var(--surface-subtle)] px-1 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {result.raw}
              </code>
            </p>
          )}
        </div>

        <div className="shrink-0">
          <ValidationStatus
            status={result.status}
            isDuplicate={result.isDuplicate}
            duplicateOfLine={result.duplicateOfLine}
          />
        </div>
      </div>

      {/* Decoded CIN fields (reliably parsed segments only) */}
      {decodedCin && (
        <div className="mt-4 border-t border-[var(--border)] pt-3.5">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {decodedCin.listingStatus && (
              <DecodedField label="Listing status" value={decodedCin.listingStatus} />
            )}
            {stateDisplay && (
              <DecodedField
                label="State / RoC"
                value={stateDisplay}
                muted={decodedCin.stateTier === 'unconfirmed'}
              />
            )}
            {decodedCin.incorporationYear !== undefined && (
              <DecodedField
                label="Incorporation year"
                value={String(decodedCin.incorporationYear)}
                mono
              />
            )}
            {decodedCin.entityType && (
              <DecodedField
                label="Company type"
                value={
                  decodedCin.entityTypeCode
                    ? `${decodedCin.entityType} (${decodedCin.entityTypeCode})`
                    : decodedCin.entityType
                }
              />
            )}
          </dl>

          {(decodedCin.industryCode !== undefined ||
            decodedCin.registrationNumber !== undefined) && (
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text-secondary)]">
              {decodedCin.industryCode !== undefined && (
                <span>
                  Industry code:{' '}
                  <code className="font-mono font-medium text-[var(--text-primary)]">
                    {decodedCin.industryCode}
                  </code>
                </span>
              )}
              {decodedCin.registrationNumber !== undefined && (
                <span>
                  Registration no.:{' '}
                  <code className="font-mono font-medium text-[var(--text-primary)]">
                    {decodedCin.registrationNumber}
                  </code>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Decoded LLPIN fields (explicit non-encoded placeholders) */}
      {decodedLlpin && (
        <div className="mt-4 border-t border-[var(--border)] pt-3.5">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            <DecodedField
              label="Listing status"
              value={decodedLlpin.listingStatus}
              muted
            />
            <DecodedField label="State" value={decodedLlpin.state} muted />
            <DecodedField
              label="Incorporation year"
              value={decodedLlpin.incorporationYear}
              muted
            />
            <DecodedField label="Entity type" value={decodedLlpin.entityType} />
          </dl>
          <p className="mt-3 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text-secondary)]">
            Sequential prefix:{' '}
            <code className="font-mono font-medium text-[var(--text-primary)]">
              {decodedLlpin.prefix}
            </code>
            <span className="mx-2 text-[var(--border-strong)]">|</span>
            Sequence:{' '}
            <code className="font-mono font-medium text-[var(--text-primary)]">
              {decodedLlpin.sequence}
            </code>
          </p>
        </div>
      )}

      {/* Errors, suggestions, warnings & info notes */}
      {(result.errors.length > 0 ||
        result.warnings.length > 0 ||
        result.suggestedCorrection !== undefined) && (
        <div className="mt-4">
          <ValidationIssues
            errors={result.errors}
            warnings={result.warnings}
            suggestedCorrection={result.suggestedCorrection}
          />
        </div>
      )}
    </article>
  );
}
