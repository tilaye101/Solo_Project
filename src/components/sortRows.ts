export type SortDirection = 'ascending' | 'descending';

export interface SortState<K extends string = string> {
  key: K;
  direction: SortDirection;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const isEmpty = (value: unknown) => value === null || value === undefined || value === '';

/** Compares two non-empty cell values: numbers by size, everything else as text in natural order. */
export function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return collator.compare(String(a), String(b));
}

/**
 * Returns a NEW sorted array; the input is never changed.
 * The sort is stable, so rows with equal values keep their original order.
 * Empty cells always go to the bottom, in either direction.
 */
export function sortRows<T>(rows: readonly T[], sort: SortState<keyof T & string> | null): T[] {
  if (!sort) return [...rows];
  const factor = sort.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((rowA, rowB) => {
    const a = rowA[sort.key];
    const b = rowB[sort.key];
    if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
    return factor * compareValues(a, b);
  });
}
