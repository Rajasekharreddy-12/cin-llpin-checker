import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App.tsx';

describe('CIN & LLPIN Checker App', () => {
  it('renders intro, empty state, format guide link, and MCA footer disclaimer', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Decode any CIN or LLPIN/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('link', { name: /Format Guide/i })).toHaveAttribute(
      'href',
      '#format-guide',
    );
    expect(screen.getByText(/No identifiers checked yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Check identifiers/i })).toBeDisabled();
    expect(screen.getByRole('link', { name: /Official MCA Portal/i })).toHaveAttribute(
      'href',
      'https://www.mca.gov.in/',
    );
  });

  it('populates sample data without auto-validating until explicit Check identifiers click', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Try sample data/i }));

    // Textarea populated & notice shown, but validation has NOT run yet
    expect(
      screen.getByText(/Illustrative sample data loaded/i),
    ).toBeInTheDocument();
    expect(screen.getByText('8 identifiers')).toBeInTheDocument();
    expect(screen.getByText(/No identifiers checked yet/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: /Validation summary/i }),
    ).not.toBeInTheDocument();

    // Explicit submission runs validation
    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));
    expect(
      screen.getByRole('region', { name: /Validation summary/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Duplicate of #3/i)).toBeInTheDocument();
  });

  it('inserts newline on normal Enter and submits on Ctrl+Enter and Cmd+Enter', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/CIN or LLPIN identifiers/i);
    await user.type(textarea, 'L17110MH1973PLC019786{Enter}AAA-1234');

    // Normal Enter must NOT submit
    expect(textarea).toHaveValue('L17110MH1973PLC019786\nAAA-1234');
    expect(screen.getByText(/No identifiers checked yet/i)).toBeInTheDocument();

    // Ctrl+Enter submits
    await user.type(textarea, '{Control>}{Enter}{/Control}');
    expect(screen.getByRole('region', { name: /Validation summary/i })).toBeInTheDocument();
    expect(screen.getByText('Maharashtra (MH)')).toBeInTheDocument();

    // Edit input -> stale, then Cmd+Enter (Meta+Enter) re-submits
    await user.type(textarea, '\nAAA1234');
    expect(
      screen.getByText(/Input has changed\. Check identifiers again to update results\./i),
    ).toBeInTheDocument();
    fireEvent.keyDown(textarea, { key: 'Enter', metaKey: true });
    expect(
      screen.queryByText(/Input has changed\. Check identifiers again to update results\./i),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/missing the required standard ASCII hyphen/i)).toBeInTheDocument();
  });

  it('validates pasted CIN, LLPIN, unconfirmed reference, and invalid input on submit', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/CIN or LLPIN identifiers/i);
    await user.type(
      textarea,
      'L17110MH1973PLC019786\nAAA-1234\nAAA1234\nU72900TS2024PTC123456',
    );

    expect(screen.getByText(/4 identifiers/i)).toBeInTheDocument();
    expect(screen.getByText(/No identifiers checked yet/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));

    const summary = screen.getByRole('region', { name: /Validation summary/i });
    expect(within(summary).getByText('Total checked')).toBeInTheDocument();
    expect(within(summary).getByText('4')).toBeInTheDocument();
    expect(within(summary).getByText('Needs review')).toBeInTheDocument();

    expect(screen.getByText('Maharashtra (MH)')).toBeInTheDocument();
    expect(screen.getByText('Public Limited Company (PLC)')).toBeInTheDocument();
    expect(screen.getByText('Not applicable')).toBeInTheDocument();
    expect(screen.getAllByText('Not encoded in LLPIN')).toHaveLength(2);
    expect(screen.getByText('Limited Liability Partnership')).toBeInTheDocument();
    expect(screen.getByText(/missing the required standard ASCII hyphen/i)).toBeInTheDocument();
    expect(screen.getByText(/Suggested correction/i)).toBeInTheDocument();
    expect(screen.getByText('Unconfirmed (TS)')).toBeInTheDocument();
  });

  it('supports status filtering with aria-pressed states, combined search, and unchanged summary counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Try sample data/i }));
    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));

    const filterGroup = screen.getByRole('group', { name: /Filter results by status/i });
    const summary = screen.getByRole('region', { name: /Validation summary/i });

    const allBtn = within(filterGroup).getByRole('button', { name: /All/i });
    const invalidBtn = within(filterGroup).getByRole('button', { name: /Invalid/i });
    const reviewBtn = within(filterGroup).getByRole('button', { name: /Needs review/i });
    const validBtn = within(filterGroup).getByRole('button', { name: /Valid format/i });

    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    expect(invalidBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(invalidBtn);
    expect(invalidBtn).toHaveAttribute('aria-pressed', 'true');
    expect(allBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('3 matching results')).toBeInTheDocument();
    expect(within(summary).getByText('8')).toBeInTheDocument();

    await user.click(reviewBtn);
    expect(screen.getByText('1 matching result')).toBeInTheDocument();
    expect(screen.getByText('U72900TS2024PTC123456')).toBeInTheDocument();

    await user.click(validBtn);
    const searchInput = screen.getByLabelText(/Search within results/i);
    await user.type(searchInput, 'pune');
    expect(screen.getByText('1 matching result')).toBeInTheDocument();
    expect(screen.getByText('U29299PN2002PTC017405')).toBeInTheDocument();

    await user.type(searchInput, 'zzzz');
    expect(screen.getByText(/No matching results/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Clear search/i }));
    expect(screen.getByText('4 matching results')).toBeInTheDocument();
  });

  it('handles stale results warning, disables export when stale, and resets workflow on Clear', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Try sample data/i }));
    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));

    const exportBtn = screen.getByRole('button', { name: /Export all \(8\) CSV/i });
    expect(exportBtn).toBeEnabled();

    const textarea = screen.getByLabelText(/CIN or LLPIN identifiers/i);
    await user.type(textarea, '\nAAA-9999');

    expect(
      screen.getByText(/Input has changed\. Check identifiers again to update results\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing results from previous submission/i)).toBeInTheDocument();
    expect(exportBtn).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));
    expect(
      screen.queryByText(/Input has changed\. Check identifiers again to update results\./i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Export all \(9\) CSV/i }),
    ).toBeEnabled();

    await user.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.getByText(/No identifiers checked yet/i)).toBeInTheDocument();
    expect(textarea).toHaveValue('');
  });

  it('copies suggested correction cleanly and handles clipboard failures without modifying textarea', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);
    const textarea = screen.getByLabelText(/CIN or LLPIN identifiers/i);
    await user.type(textarea, 'AAA1234');
    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));

    await user.click(screen.getByRole('button', { name: /Copy suggested correction AAA-1234/i }));
    expect(writeText).toHaveBeenCalledWith('AAA-1234');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
    expect(textarea).toHaveValue('AAA1234');

    writeText.mockRejectedValueOnce(new Error('Permission denied'));
    await user.click(screen.getByRole('button', { name: /Copy suggested correction AAA-1234/i }));
    expect(await screen.findByText(/Clipboard unavailable/i)).toBeInTheDocument();
  });

  it('enforces pagination boundary disabled states, page size changes, filter reset, and full-batch CSV export', async () => {
    const user = userEvent.setup();
    const batchLines = Array.from({ length: 120 }, (_, i) =>
      i === 119 ? 'AAA1234' : `U72900MH2020PTC${String(i).padStart(6, '0')}`,
    );

    render(<App />);
    const textarea = screen.getByLabelText(/CIN or LLPIN identifiers/i);
    fireEvent.change(textarea, { target: { value: batchLines.join('\n') } });
    await user.click(screen.getByRole('button', { name: /Check identifiers/i }));

    const prevBtn = screen.getByRole('button', { name: /Previous/i });
    const nextBtn = screen.getByRole('button', { name: /Next/i });

    expect(screen.getAllByRole('article')).toHaveLength(25);
    expect(screen.getByText(/Page 1 of 5/i)).toBeInTheDocument();
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    // Advance to last page (5) -> Next disabled
    for (let i = 0; i < 4; i++) {
      await user.click(nextBtn);
    }
    expect(screen.getByText(/Page 5 of 5/i)).toBeInTheDocument();
    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();

    // Change page size to 50 -> resets to page 1
    await user.selectOptions(screen.getByLabelText(/Per page/i), '50');
    expect(screen.getAllByRole('article')).toHaveLength(50);
    expect(screen.getByText(/Page 1 of 3/i)).toBeInTheDocument();

    // Filter to Invalid resets pagination and finds item #120
    const filterGroup = screen.getByRole('group', { name: /Filter results by status/i });
    await user.click(within(filterGroup).getByRole('button', { name: /Invalid/i }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByText('Line 120')).toBeInTheDocument();

    // Export complete batch (120 items) regardless of active filter/page
    const createObjectURL = vi.fn<(obj: Blob | MediaSource) => string>(
      () => 'blob:batch-url',
    );
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await user.click(screen.getByRole('button', { name: /Export all \(120\) CSV/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const exportedBlob = createObjectURL.mock.calls[0]?.[0];
    expect(exportedBlob).toBeInstanceOf(Blob);
    const csvText = await (exportedBlob as Blob).text();
    expect(csvText.split('\r\n')).toHaveLength(121);

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});
