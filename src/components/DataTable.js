import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from 'react';
import { sortRows } from './sortRows';
import './DataTable.css';
const NAV_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']);
const PAGE_SIZE = 5;
export function DataTable({ caption, columns, rows, rowKey, initialSort, emptyMessage = 'No data to show yet.', }) {
    const [sort, setSort] = useState(initialSort ?? null);
    const [announcement, setAnnouncement] = useState('');
    const [active, setActive] = useState({ row: 0, col: 0 });
    const tableRef = useRef(null);
    const hintId = useId();
    const sortedRows = useMemo(() => sortRows(rows, sort), [rows, sort]);
    const lastRow = sortedRows.length; // header is row 0, so the last body row index equals the count
    const lastCol = columns.length - 1;
    function handleSort(column) {
        const direction = sort?.key === column.key && sort.direction === 'ascending' ? 'descending' : 'ascending';
        setSort({ key: column.key, direction });
        // The live region below reads this out, so screen reader users hear the new order.
        setAnnouncement(`Sorted by ${column.header}, ${direction}.`);
    }
    function focusCell(position) {
        setActive(position);
        const cell = tableRef.current?.querySelector(`[data-row="${position.row}"][data-col="${position.col}"]`);
        cell?.focus();
    }
    function handleKeyDown(event) {
        if (!NAV_KEYS.has(event.key))
            return;
        event.preventDefault();
        let { row, col } = active;
        const clampRow = (r) => Math.min(Math.max(r, 0), lastRow);
        switch (event.key) {
            case 'ArrowUp':
                row = clampRow(row - 1);
                break;
            case 'ArrowDown':
                row = clampRow(row + 1);
                break;
            case 'ArrowLeft':
                col = Math.max(col - 1, 0);
                break;
            case 'ArrowRight':
                col = Math.min(col + 1, lastCol);
                break;
            case 'PageUp':
                row = clampRow(row - PAGE_SIZE);
                break;
            case 'PageDown':
                row = clampRow(row + PAGE_SIZE);
                break;
            case 'Home':
                col = 0;
                if (event.ctrlKey)
                    row = 0;
                break;
            case 'End':
                col = lastCol;
                if (event.ctrlKey)
                    row = lastRow;
                break;
        }
        focusCell({ row, col });
    }
    // Keep the roving tab stop in sync when a cell gets focus by mouse click or Tab.
    function handleFocus(event) {
        const { row, col } = event.target.dataset;
        if (row !== undefined && col !== undefined)
            setActive({ row: Number(row), col: Number(col) });
    }
    // If the data shrinks (e.g. it becomes empty), make sure the tab stop still points at a real cell.
    const safeActive = { row: Math.min(active.row, lastRow), col: Math.min(active.col, lastCol) };
    const tabIndexFor = (row, col) => (safeActive.row === row && safeActive.col === col ? 0 : -1);
    return (_jsxs("div", { className: "data-table", children: [_jsx("p", { id: hintId, className: "data-table__hint", children: "Tab into the table, then use the arrow keys to move between cells. Press Enter or Space on a column header to sort." }), _jsx("div", { className: "data-table__scroll", children: _jsxs("table", { ref: tableRef, "aria-describedby": hintId, onKeyDown: handleKeyDown, onFocus: handleFocus, children: [_jsx("caption", { children: caption }), _jsx("thead", { children: _jsx("tr", { children: columns.map((column, col) => {
                                    const isSorted = sort?.key === column.key;
                                    const sortable = column.sortable ?? true;
                                    return (_jsx("th", { scope: "col", "aria-sort": isSorted ? sort.direction : undefined, className: column.align === 'right' ? 'is-right' : undefined, ...(!sortable && { 'data-row': 0, 'data-col': col, tabIndex: tabIndexFor(0, col) }), children: sortable ? (_jsxs("button", { type: "button", className: "data-table__sort", "data-row": 0, "data-col": col, tabIndex: tabIndexFor(0, col), onClick: () => handleSort(column), children: [column.header, _jsx("span", { className: "data-table__sort-icon", "aria-hidden": "true", children: isSorted ? (sort.direction === 'ascending' ? '▲' : '▼') : '↕' })] })) : (column.header) }, column.key));
                                }) }) }), _jsx("tbody", { children: sortedRows.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: columns.length, className: "data-table__empty", children: emptyMessage }) })) : (sortedRows.map((rowData, index) => (_jsx("tr", { children: columns.map((column, col) => (_jsx("td", { "data-row": index + 1, "data-col": col, tabIndex: tabIndexFor(index + 1, col), className: column.align === 'right' ? 'is-right' : undefined, children: column.render ? column.render(rowData) : String(rowData[column.key] ?? '') }, column.key))) }, String(rowData[rowKey]))))) })] }) }), _jsx("p", { role: "status", "aria-live": "polite", className: "visually-hidden", children: announcement })] }));
}
//# sourceMappingURL=DataTable.js.map