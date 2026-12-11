export type SortDirection = 'ascending' | 'descending';
export interface SortState<K extends string = string> {
    key: K;
    direction: SortDirection;
}
/** Compares two non-empty cell values: numbers by size, everything else as text in natural order. */
export declare function compareValues(a: unknown, b: unknown): number;
/**
 * Returns a NEW sorted array; the input is never changed.
 * The sort is stable, so rows with equal values keep their original order.
 * Empty cells always go to the bottom, in either direction.
 */
export declare function sortRows<T>(rows: readonly T[], sort: SortState<keyof T & string> | null): T[];
//# sourceMappingURL=sortRows.d.ts.map