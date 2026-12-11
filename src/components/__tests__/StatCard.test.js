import { jsx as _jsx } from "react/jsx-runtime";
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../StatCard';
describe('StatCard', () => {
    it('shows the label, value and an upward change', () => {
        render(_jsx(StatCard, { label: "Average score", value: 79, change: 4.2 }));
        const card = screen.getByRole('region', { name: 'Average score' });
        expect(card).toHaveTextContent('79');
        // Screen readers hear the direction in words, not just the arrow.
        expect(card).toHaveTextContent('Up 4.2% from last period');
    });
    it('shows a downward change and can treat "down" as good news', () => {
        const { container } = render(_jsx(StatCard, { label: "Learners at risk", value: 4, change: -12.5, invertTrend: true, periodLabel: "from last month" }));
        expect(screen.getByRole('region', { name: 'Learners at risk' })).toHaveTextContent('Down 12.5% from last month');
        const change = container.querySelector('.stat-card__change');
        expect(change).toHaveAttribute('data-direction', 'down');
        expect(change).toHaveClass('stat-card__change--positive');
    });
    it('shows loading state', () => {
        render(_jsx(StatCard, { label: "Courses completed", value: 5, change: 8, loading: true }));
        const card = screen.getByRole('region', { name: 'Courses completed' });
        expect(card).toHaveAttribute('aria-busy', 'true');
        expect(screen.getByRole('status')).toHaveTextContent('Loading Courses completed');
        // The real value must not leak out while loading.
        expect(card).not.toHaveTextContent('5');
    });
});
//# sourceMappingURL=StatCard.test.js.map