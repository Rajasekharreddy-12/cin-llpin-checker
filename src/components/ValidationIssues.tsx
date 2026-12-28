import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Info,
  Lightbulb,
} from 'lucide-react';
import type { ValidationIssue } from '../domain/types.ts';

interface ValidationIssuesProps {
  errors: readonly ValidationIssue[];
  warnings: readonly ValidationIssue[];
  suggestedCorrection?: string;
}

function formatPosition(position: readonly [number, number]): string {
  const [start, end] = position;
  return start === end ? `Pos ${String(start)}` : `Pos ${String(start)}–${String(end)}`;
}

export function ValidationIssues({
  errors,
  warnings,
  suggestedCorrection,
}: ValidationIssuesProps) {
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [failedTarget, setFailedTarget] = useState<string | null>(null);

  const copyStatus: 'idle' | 'copied' | 'failed' =
    suggestedCorrection && copiedTarget === suggestedCorrection
      ? 'copied'
      : suggestedCorrection && failedTarget === suggestedCorrection
        ? 'failed'
        : 'idle';

  useEffect(() => {
    if (copyStatus !== 'copied') {
      return;
    }
    const timer = window.setTimeout(() => {
      setCopiedTarget(null);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copyStatus]);

  const handleCopy = async () => {
    if (!suggestedCorrection) {
      return;
    }

    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (!clipboard || typeof clipboard.writeText !== 'function') {
      setCopiedTarget(null);
      setFailedTarget(suggestedCorrection);
      return;
    }

    try {
      await clipboard.writeText(suggestedCorrection);
      setFailedTarget(null);
      setCopiedTarget(suggestedCorrection);
    } catch {
      setCopiedTarget(null);
      setFailedTarget(suggestedCorrection);
    }
  };

  if (errors.length === 0 && warnings.length === 0 && !suggestedCorrection) {
    return null;
  }

  return (
    <div className="space-y-2">
      {errors.length > 0 && (
        <ul className="space-y-1.5" aria-label="Validation errors">
          {errors.map((issue, idx) => (
            <li
              key={`${issue.code}-${String(idx)}`}
              className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--invalid-border)] bg-[var(--invalid-bg)] px-3 py-2 text-xs leading-5 text-[var(--invalid-fg)]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span>{issue.message}</span>
                {issue.position && (
                  <span className="ml-1.5 inline-block rounded bg-white/75 px-1.5 py-0 font-mono text-[11px] font-medium text-[var(--invalid-fg)]">
                    {formatPosition(issue.position)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {suggestedCorrection && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-[var(--brand-tint)] px-3 py-2 text-xs leading-5 text-[var(--brand-primary)]">
          <div className="flex min-w-0 items-start gap-2">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <p className="min-w-0 break-words">
              Suggested correction (input unchanged):{' '}
              <code className="inline-block whitespace-nowrap rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-[var(--text-primary)]">
                {suggestedCorrection}
              </code>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              aria-label={`Copy suggested correction ${suggestedCorrection}`}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--brand-border)] bg-white px-3 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--valid-fg)]" aria-hidden="true" />
                  <span className="text-[var(--valid-fg)]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <span className="sr-only" aria-live="polite">
              {copyStatus === 'copied'
                ? `Copied ${suggestedCorrection} to clipboard.`
                : copyStatus === 'failed'
                  ? 'Could not copy to clipboard.'
                  : ''}
            </span>
          </div>

          {copyStatus === 'failed' && (
            <p className="w-full text-[11px] font-medium text-[var(--invalid-fg)]">
              Clipboard unavailable — please copy the suggested identifier manually.
            </p>
          )}
        </div>
      )}

      {warnings.length > 0 && (
        <ul className="space-y-1.5" aria-label="Validation warnings and notes">
          {warnings.map((issue, idx) => {
            const isInfo = issue.severity === 'info';
            return (
              <li
                key={`${issue.code}-${String(idx)}`}
                className={`flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs leading-5 ${
                  isInfo
                    ? 'border-[var(--info-border)] bg-[var(--info-bg)] text-[var(--info-fg)]'
                    : 'border-[var(--review-border)] bg-[var(--review-bg)] text-[var(--review-fg)]'
                }`}
              >
                {isInfo ? (
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <span>{issue.message}</span>
                  {issue.position && (
                    <span className="ml-1.5 inline-block rounded bg-white/75 px-1.5 py-0 font-mono text-[11px] font-medium">
                      {formatPosition(issue.position)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
