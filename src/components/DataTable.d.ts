import { type ReactNode } from 'react';
import { type SortState } from './sortRows';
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
export declare function DataTable<T>({ caption, columns, rows, rowKey, initialSort, emptyMessage, }: DataTableProps<T>): import("react").JSX.Element;
//# sourceMappingURL=DataTable.d.ts.map