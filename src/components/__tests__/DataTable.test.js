import { jsx as _jsx } from "react/jsx-runtime";
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from '../DataTable';
const rows = [
    { id: 1, name: 'Bea', score: 72 },
    { id: 2, name: 'Ade', score: 95 },
    { id: 3, name: 'Cal', score: 61 },
];
const columns = [
    { key: 'name', header: 'Name' },
    { key: 'score', header: 'Score', align: 'right' },
];
/** Reads the first column of the body, top to bottom. */
function namesInOrder() {
    const body = screen.getAllByRole('rowgroup')[1];
    return within(body)
        .getAllByRole('row')
        .map((row) => within(row).getAllByRole('cell')[0].textContent);
}
function renderTable(props = {}) {
    return render(_jsx(DataTable, { caption: "Learners", columns: columns, rows: rows, rowKey: "id", ...props }));
}
describe('DataTable', () => {
    it('renders every row in the original order before sorting', () => {
        renderTable();
        expect(screen.getByRole('table', { name: 'Learners' })).toBeInTheDocument();
        expect(namesInOrder()).toEqual(['Bea', 'Ade', 'Cal']);
    });
    it('sorts ascending on first click and announces it', async () => {
        renderTable();
        await userEvent.click(screen.getByRole('button', { name: /score/i }));
        expect(namesInOrder()).toEqual(['Cal', 'Bea', 'Ade']);
        expect(screen.getByRole('columnheader', { name: /score/i })).toHaveAttribute('aria-sort', 'ascending');
        expect(screen.getByRole('status')).toHaveTextContent('Sorted by Score, ascending.');
    });
    it('sorts descending on second click', async () => {
        renderTable();
        const button = screen.getByRole('button', { name: /score/i });
        await userEvent.click(button);
        await userEvent.click(button);
        expect(namesInOrder()).toEqual(['Ade', 'Bea', 'Cal']);
        expect(screen.getByRole('columnheader', { name: /score/i })).toHaveAttribute('aria-sort', 'descending');
        expect(screen.getByRole('status')).toHaveTextContent('Sorted by Score, descending.');
    });
    it('sorts text columns alphabetically', async () => {
        renderTable();
        await userEvent.click(screen.getByRole('button', { name: /name/i }));
        expect(namesInOrder()).toEqual(['Ade', 'Bea', 'Cal']);
    });
    it('shows empty state', () => {
        renderTable({ rows: [], emptyMessage: 'Nobody here yet.' });
        expect(screen.getByRole('cell', { name: 'Nobody here yet.' })).toBeInTheDocument();
    });
    it('can be sorted and navigated with the keyboard alone', async () => {
        const user = userEvent.setup();
        renderTable();
        // Tab lands on the first header button (the only tab stop in the table).
        await user.tab();
        const nameButton = screen.getByRole('button', { name: /name/i });
        expect(nameButton).toHaveFocus();
        // Arrow right moves to the Score header, Enter sorts it.
        await user.keyboard('{ArrowRight}');
        const scoreButton = screen.getByRole('button', { name: /score/i });
        expect(scoreButton).toHaveFocus();
        await user.keyboard('{Enter}');
        expect(namesInOrder()).toEqual(['Cal', 'Bea', 'Ade']);
        // Space sorts again (descending).
        await user.keyboard(' ');
        expect(namesInOrder()).toEqual(['Ade', 'Bea', 'Cal']);
        // Arrow down moves into the body; arrow left goes back to the first column.
        await user.keyboard('{ArrowDown}{ArrowLeft}');
        expect(screen.getByRole('cell', { name: 'Ade' })).toHaveFocus();
        // Ctrl+End jumps to the last cell.
        await user.keyboard('{Control>}{End}{/Control}');
        expect(screen.getByRole('cell', { name: '61' })).toHaveFocus();
    });
    it('starts with an initial sort when given one', () => {
        renderTable({ initialSort: { key: 'score', direction: 'descending' } });
        expect(namesInOrder()).toEqual(['Ade', 'Bea', 'Cal']);
        expect(screen.getByRole('columnheader', { name: /score/i })).toHaveAttribute('aria-sort', 'descending');
    });
});
//# sourceMappingURL=DataTable.test.js.map