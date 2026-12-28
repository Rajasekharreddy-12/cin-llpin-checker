import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { ValidationStatus as StatusType } from '../domain/types.ts';

interface ValidationStatusProps {
  status: StatusType;
  isDuplicate?: boolean;
  duplicateOfLine?: number;
}

const STATUS_META: Record<
  StatusType,
  {
    label: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  valid_format: {
    label: 'Valid format',
    className:
      'border-[var(--valid-border)] bg-[var(--valid-bg)] text-[var(--valid-fg)]',
    Icon: CheckCircle2,
  },
  unconfirmed_reference: {
    label: 'Needs review',
    className:
      'border-[var(--review-border)] bg-[var(--review-bg)] text-[var(--review-fg)]',
    Icon: AlertTriangle,
  },
  invalid: {
    label: 'Invalid',
    className:
      'border-[var(--invalid-border)] bg-[var(--invalid-bg)] text-[var(--invalid-fg)]',
    Icon: XCircle,
  },
};

export function ValidationStatus({
  status,
  isDuplicate = false,
  duplicateOfLine,
}: ValidationStatusProps) {
  const { label, className, Icon } = STATUS_META[status];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>

      {isDuplicate && duplicateOfLine !== undefined && (
        <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)]">
          Duplicate of #{duplicateOfLine}
        </span>
      )}
    </div>
  );
}
