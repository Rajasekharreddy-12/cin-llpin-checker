import { useMemo, useState } from 'react';
import { AlertTriangle, SearchX } from 'lucide-react';
import { AppFooter } from './components/AppFooter.tsx';
import { AppHeader } from './components/AppHeader.tsx';
import { EmptyState } from './components/EmptyState.tsx';
import { FormatGuide } from './components/FormatGuide.tsx';
import { IdentifierInput } from './components/IdentifierInput.tsx';
import { IntroSection } from './components/IntroSection.tsx';
import { PaginationControls } from './components/PaginationControls.tsx';
import { ResultCard } from './components/ResultCard.tsx';
import { ResultsSummary } from './components/ResultsSummary.tsx';
import { ResultsToolbar } from './components/ResultsToolbar.tsx';
import { SAMPLE_INPUT_TEXT } from './data/sampleData.ts';
import type { BatchValidationResult } from './domain/types.ts';
import { validateBatch } from './domain/validation/index.ts';
import { downloadCsvFile } from './utils/exportCsv.ts';
import { splitInputLines } from './utils/input.ts';
import {
  filterAndSearchResults,
  paginateResults,
  type StatusFilter,
} from './utils/resultsFilter.ts';

const DEFAULT_PAGE_SIZE = 25;

export function App() {
  const [inputText, setInputText] = useState('');
  const [lastSubmittedText, setLastSubmittedText] = useState<string | null>(null);
  const [isSampleLoaded, setIsSampleLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchValidationResult | null>(null);

  const [activeFilter, setActiveFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

  const liveIdentifierCount = useMemo(
    () => splitInputLines(inputText).lines.length,
    [inputText],
  );

  const isStale =
    batchResult !== null &&
    lastSubmittedText !== null &&
    inputText !== lastSubmittedText;

  const handleChange = (nextValue: string) => {
    setInputText(nextValue);
    if (isSampleLoaded && nextValue !== SAMPLE_INPUT_TEXT) {
      setIsSampleLoaded(false);
    }
  };

  const runValidation = (rawText: string) => {
    setIsProcessing(true);
    try {
      const output = validateBatch(rawText);
      setBatchResult(output);
      setLastSubmittedText(rawText);
      setActiveFilter('all');
      setSearchQuery('');
      setCurrentPage(1);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = () => {
    if (liveIdentifierCount === 0) {
      return;
    }
    runValidation(inputText);
  };

  const handleLoadSample = () => {
    setInputText(SAMPLE_INPUT_TEXT);
    setIsSampleLoaded(true);
  };

  const handleClear = () => {
    setInputText('');
    setLastSubmittedText(null);
    setIsSampleLoaded(false);
    setBatchResult(null);
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
    setPageSize(DEFAULT_PAGE_SIZE);
  };

  const handleFilterChange = (nextFilter: StatusFilter) => {
    setActiveFilter(nextFilter);
    setCurrentPage(1);
  };

  const handleSearchChange = (nextQuery: string) => {
    setSearchQuery(nextQuery);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    if (!batchResult || isStale || batchResult.results.length === 0) {
      return;
    }
    downloadCsvFile(batchResult.results);
  };

  const filteredResults = useMemo(() => {
    if (!batchResult) {
      return [];
    }
    return filterAndSearchResults(batchResult.results, activeFilter, searchQuery);
  }, [batchResult, activeFilter, searchQuery]);

  const pageSlice = useMemo(
    () => paginateResults(filteredResults, currentPage, pageSize),
    [filteredResults, currentPage, pageSize],
  );

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--text-body)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:bg-[var(--brand-primary)] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <AppHeader />

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">
        <IntroSection />

        <div className="space-y-6">
          <IdentifierInput
            value={inputText}
            identifierCount={liveIdentifierCount}
            isSampleLoaded={isSampleLoaded}
            isProcessing={isProcessing}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
          />

          {batchResult === null ? (
            <EmptyState onLoadSample={handleLoadSample} />
          ) : (
            <section aria-labelledby="results-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="results-heading"
                  className="text-lg font-semibold tracking-tight text-[var(--text-primary)]"
                >
                  Validation results
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {isStale
                    ? 'Showing results from previous submission'
                    : 'Format check only — not live MCA verification'}
                </p>
              </div>

              {isStale && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--review-border)] bg-[var(--review-bg)] px-4 py-3 text-xs leading-5 text-[var(--review-fg)]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Input has changed. Check identifiers again to update results.
                    </p>
                    <p className="mt-0.5">
                      Displayed results belong to the previous submission. CSV export is disabled
                      until the current input is checked.
                    </p>
                  </div>
                </div>
              )}

              <ResultsSummary summary={batchResult.summary} />

              <ResultsToolbar
                summary={batchResult.summary}
                activeFilter={activeFilter}
                searchQuery={searchQuery}
                matchingCount={filteredResults.length}
                isStale={isStale}
                onFilterChange={handleFilterChange}
                onSearchChange={handleSearchChange}
                onExportCsv={handleExportCsv}
              />

              {filteredResults.length === 0 ? (
                <div
                  role="status"
                  className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-10 text-center"
                >
                  <span
                    className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    aria-hidden="true"
                  >
                    <SearchX className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                    No matching results
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-secondary)]">
                    No checked identifiers match the current filter or search query. Your full
                    validated batch ({batchResult.summary.totalProcessed.toLocaleString()}{' '}
                    {batchResult.summary.totalProcessed === 1 ? 'entry' : 'entries'}) is still
                    preserved.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex min-h-[36px] cursor-pointer items-center rounded-[var(--radius-sm)] px-3 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {pageSlice.items.map((result) => (
                      <ResultCard
                        key={`${String(result.lineNumber)}-${result.normalized}`}
                        result={result}
                      />
                    ))}
                  </div>

                  <PaginationControls
                    currentPage={pageSlice.currentPage}
                    totalPages={pageSlice.totalPages}
                    pageSize={pageSize}
                    startItem={pageSlice.startItem}
                    endItem={pageSlice.endItem}
                    totalMatching={filteredResults.length}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                  />
                </>
              )}
            </section>
          )}

          <FormatGuide />
        </div>
      </main>

      <AppFooter />
    </div>
  );
}

export default App;
