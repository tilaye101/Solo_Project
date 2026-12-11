import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import './StatCard.css';
function getDirection(change) {
    if (change > 0)
        return 'up';
    if (change < 0)
        return 'down';
    return 'flat';
}
const ARROWS = { up: '▲', down: '▼', flat: '▬' };
const WORDS = { up: 'Up', down: 'Down', flat: 'No change' };
export function StatCard({ label, value, change, periodLabel = 'from last period', loading = false, invertTrend = false, headingLevel = 3, }) {
    const labelId = useId();
    const Heading = `h${headingLevel}`;
    if (loading) {
        return (_jsxs("section", { className: "stat-card stat-card--loading", "aria-labelledby": labelId, "aria-busy": "true", "data-testid": "stat-card", children: [_jsx(Heading, { id: labelId, className: "stat-card__label", children: label }), _jsx("div", { className: "stat-card__skeleton stat-card__skeleton--value", "aria-hidden": "true" }), _jsx("div", { className: "stat-card__skeleton stat-card__skeleton--change", "aria-hidden": "true" }), _jsxs("p", { role: "status", className: "visually-hidden", children: ["Loading ", label, "\u2026"] })] }));
    }
    const direction = change === undefined ? undefined : getDirection(change);
    let tone = 'neutral';
    if (direction === 'up')
        tone = invertTrend ? 'negative' : 'positive';
    if (direction === 'down')
        tone = invertTrend ? 'positive' : 'negative';
    return (_jsxs("section", { className: "stat-card", "aria-labelledby": labelId, "data-testid": "stat-card", children: [_jsx(Heading, { id: labelId, className: "stat-card__label", children: label }), _jsx("p", { className: "stat-card__value", children: value }), direction !== undefined && change !== undefined && (_jsxs("p", { className: `stat-card__change stat-card__change--${tone}`, "data-direction": direction, children: [_jsx("span", { className: "stat-card__arrow", "aria-hidden": "true", children: ARROWS[direction] }), _jsxs("span", { className: "visually-hidden", children: [WORDS[direction], " "] }), direction !== 'flat' && _jsxs("span", { children: [Math.abs(change).toFixed(1), "% "] }), _jsx("span", { children: periodLabel })] }))] }));
}
//# sourceMappingURL=StatCard.js.map