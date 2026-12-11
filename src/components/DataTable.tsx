import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type FocusEvent } from 'react';
import { sortRows, type SortDirection, type SortState } from './sortRows';
import './DataTable.css';

export interface Column<T> {
  /** Which field of the row this column shows (and sorts by). */
  key: keyof T & string;
  /** Text shown in the column header. */
  header: string;
  /** Adds a sort button to the header. Defaults to true. */
  sortable?: boolean;
  /** Right-align numbers so they line up. Defaults to "left". */
  align?: 'left' | 'right';
  /** Custom cell content. Sorting still uses the raw value from `key`. */
  render?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  /** Visible caption. Screen readers use it as the table's name. */
  caption: string;
  columns: Column<T>[];
  rows: readonly T[];
  /** A field with a unique value per row, used as the React key. */
  rowKey: keyof T & string;
  /** Sort applied when the table first renders. */
  initialSort?: SortState<keyof T & string>;
  /** Message shown when `rows` is empty. */
  emptyMessage?: ReactNode;
}

interface CellPosition {
  row: number; // 0 = header row, 1..n = body rows
  col: number;
}

const NAV_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']);
const PAGE_SIZE = 5;

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  initialSort,
  emptyMessage = 'No data to show yet.',
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState<keyof T & string> | null>(initialSort ?? null);
  const [announcement, setAnnouncement] = useState('');
  const [active, setActive] = useState<CellPosition>({ row: 0, col: 0 });
  const tableRef = useRef<HTMLTableElement>(null);
  const hintId = useId();

  const sortedRows = useMemo(() => sortRows(rows, sort), [rows, sort]);
  const lastRow = sortedRows.length; // header is row 0, so the last body row index equals the count
  const lastCol = columns.length - 1;

  function handleSort(column: Column<T>) {
    const direction: SortDirection =
      sort?.key === column.key && sort.direction === 'ascending' ? 'descending' : 'ascending';
    setSort({ key: column.key, direction });
    // The live region below reads this out, so screen reader users hear the new order.
    setAnnouncement(`Sorted by ${column.header}, ${direction}.`);
  }

  function focusCell(position: CellPosition) {
    setActive(position);
    const cell = tableRef.current?.querySelector<HTMLElement>(
      `[data-row="${position.row}"][data-col="${position.col}"]`,
    );
    cell?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    if (!NAV_KEYS.has(event.key)) return;
    event.preventDefault();

    let { row, col } = active;
    const clampRow = (r: number) => Math.min(Math.max(r, 0), lastRow);
    switch (event.key) {
      case 'ArrowUp':    row = clampRow(row - 1); break;
      case 'ArrowDown':  row = clampRow(row + 1); break;
      case 'ArrowLeft':  col = Math.max(col - 1, 0); break;
      case 'ArrowRight': col = Math.min(col + 1, lastCol); break;
      case 'PageUp':     row = clampRow(row - PAGE_SIZE); break;
      case 'PageDown':   row = clampRow(row + PAGE_SIZE); break;
      case 'Home':
        col = 0;
        if (event.ctrlKey) row = 0;
        break;
      case 'End':
        col = lastCol;
        if (event.ctrlKey) row = lastRow;
        break;
    }
    focusCell({ row, col });
  }

  // Keep the roving tab stop in sync when a cell gets focus by mouse click or Tab.
  function handleFocus(event: FocusEvent<HTMLTableElement>) {
    const { row, col } = (event.target as HTMLElement).dataset;
    if (row !== undefined && col !== undefined) setActive({ row: Number(row), col: Number(col) });
  }

  // If the data shrinks (e.g. it becomes empty), make sure the tab stop still points at a real cell.
  const safeActive: CellPosition = { row: Math.min(active.row, lastRow), col: Math.min(active.col, lastCol) };
  const tabIndexFor = (row: number, col: number) => (safeActive.row === row && safeActive.col === col ? 0 : -1);

  return (
    <div className="data-table">
      <p id={hintId} className="data-table__hint">
        Tab into the table, then use the arrow keys to move between cells. Press Enter or Space on a column
        header to sort.
      </p>
      <div className="data-table__scroll">
        <table ref={tableRef} aria-describedby={hintId} onKeyDown={handleKeyDown} onFocus={handleFocus}>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, col) => {
                const isSorted = sort?.key === column.key;
                const sortable = column.sortable ?? true;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={isSorted ? sort.direction : undefined}
                    className={column.align === 'right' ? 'is-right' : undefined}
                    {...(!sortable && { 'data-row': 0, 'data-col': col, tabIndex: tabIndexFor(0, col) })}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        className="data-table__sort"
                        data-row={0}
                        data-col={col}
                        tabIndex={tabIndexFor(0, col)}
                        onClick={() => handleSort(column)}
                      >
                        {column.header}
                        <span className="data-table__sort-icon" aria-hidden="true">
                          {isSorted ? (sort.direction === 'ascending' ? '▲' : '▼') : '↕'}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="data-table__empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedRows.map((rowData, index) => (
                <tr key={String(rowData[rowKey])}>
                  {columns.map((column, col) => (
                    <td
                      key={column.key}
                      data-row={index + 1}
                      data-col={col}
                      tabIndex={tabIndexFor(index + 1, col)}
                      className={column.align === 'right' ? 'is-right' : undefined}
                    >
                      {column.render ? column.render(rowData) : String(rowData[column.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </p>
    </div>
  );
}
