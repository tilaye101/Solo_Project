import { describe, expect, it } from 'vitest';
import { sortRows } from '../sortRows';
describe('sortRows', () => {
    const rows = [
        { name: 'Item 10', value: 3 },
        { name: 'item 2', value: null },
        { name: 'Item 1', value: 1 },
    ];
    it('does not change the original array', () => {
        const copy = [...rows];
        sortRows(rows, { key: 'name', direction: 'ascending' });
        expect(rows).toEqual(copy);
    });
    it('uses natural, case-insensitive order for text', () => {
        const sorted = sortRows(rows, { key: 'name', direction: 'ascending' });
        expect(sorted.map((r) => r.name)).toEqual(['Item 1', 'item 2', 'Item 10']);
    });
    it('keeps empty values at the bottom in both directions', () => {
        expect(sortRows(rows, { key: 'value', direction: 'ascending' }).map((r) => r.value)).toEqual([1, 3, null]);
        expect(sortRows(rows, { key: 'value', direction: 'descending' }).map((r) => r.value)).toEqual([3, 1, null]);
    });
});
//# sourceMappingURL=sortRows.test.js.map