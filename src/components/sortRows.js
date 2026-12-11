const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const isEmpty = (value) => value === null || value === undefined || value === '';
/** Compares two non-empty cell values: numbers by size, everything else as text in natural order. */
export function compareValues(a, b) {
    if (typeof a === 'number' && typeof b === 'number')
        return a - b;
    return collator.compare(String(a), String(b));
}
/**
 * Returns a NEW sorted array; the input is never changed.
 * The sort is stable, so rows with equal values keep their original order.
 * Empty cells always go to the bottom, in either direction.
 */
export function sortRows(rows, sort) {
    if (!sort)
        return [...rows];
    const factor = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((rowA, rowB) => {
        const a = rowA[sort.key];
        const b = rowB[sort.key];
        if (isEmpty(a) || isEmpty(b))
            return Number(isEmpty(a)) - Number(isEmpty(b));
        return factor * compareValues(a, b);
    });
}
//# sourceMappingURL=sortRows.js.map