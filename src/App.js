import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { StatCard } from './components/StatCard';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { DataTable } from './components/DataTable';
import learnersData from './data/learners.json';
const learners = learnersData;
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const formatDate = (iso) => dateFormat.format(new Date(`${iso}T00:00:00`));
const statusClass = {
    'On track': 'badge badge--good',
    Completed: 'badge badge--info',
    Behind: 'badge badge--warn',
    'At risk': 'badge badge--bad',
};
// Variation 1: every column, plain values.
const allColumns = [
    { key: 'name', header: 'Learner' },
    { key: 'course', header: 'Course' },
    { key: 'progress', header: 'Progress (%)', align: 'right' },
    { key: 'score', header: 'Score', align: 'right' },
    { key: 'lastActive', header: 'Last active', render: (l) => formatDate(l.lastActive) },
    { key: 'status', header: 'Status' },
];
// Variation 2: fewer columns, rich cells, one column that cannot be sorted.
const richColumns = [
    { key: 'name', header: 'Learner' },
    {
        key: 'progress',
        header: 'Progress',
        render: (l) => (_jsxs("span", { className: "progress", children: [_jsx("span", { className: "progress__track", "aria-hidden": "true", children: _jsx("span", { className: "progress__fill", style: { width: `${l.progress}%` } }) }), l.progress, "%"] })),
    },
    { key: 'score', header: 'Score', align: 'right' },
    { key: 'status', header: 'Status', sortable: false, render: (l) => _jsx("span", { className: statusClass[l.status], children: l.status }) },
];
const averageScore = Math.round(learners.reduce((sum, l) => sum + l.score, 0) / learners.length);
const completed = learners.filter((l) => l.status === 'Completed').length;
const atRisk = learners.filter((l) => l.status === 'At risk').length;
/** How long the pretend "fetch" takes for the loading stat card. */
export const SIMULATED_LOAD_MS = 1500;
/**
 * Variation 3: shows the loading state while pretend data "loads", then the real value.
 * The Reload button replays it so the loading state can be seen (and demoed) again.
 */
function LoadingStatCardDemo() {
    const [loading, setLoading] = useState(true);
    const [loadCount, setLoadCount] = useState(0);
    useEffect(() => {
        setLoading(true);
        const timer = setTimeout(() => setLoading(false), SIMULATED_LOAD_MS);
        return () => clearTimeout(timer); // stop the timer if the component unmounts or reloads again
    }, [loadCount]);
    const reload = useCallback(() => setLoadCount((n) => n + 1), []);
    return (_jsxs("div", { className: "card-demo", children: [_jsx(StatCard, { label: "Courses completed", value: completed, change: 8, loading: loading }), _jsx("button", { type: "button", className: "reload-button", onClick: reload, children: "Reload to see loading state" })] }));
}
export default function App() {
    return (_jsxs(_Fragment, { children: [_jsx("header", { className: "page-header", children: _jsxs("div", { className: "container", children: [_jsxs("div", { className: "page-header__top", children: [_jsx("p", { className: "eyebrow", children: "Brightpath Learning" }), _jsx(ThemeSwitcher, {})] }), _jsx("h1", { children: "Dashboard components" }), _jsx("p", { className: "lede", children: "Two reusable pieces for every dashboard: a stat card and a sortable data table. Each is shown in three variations below." })] }) }), _jsxs("main", { className: "container", children: [_jsxs("section", { "aria-labelledby": "stat-cards-heading", className: "demo-section", children: [_jsx("h2", { id: "stat-cards-heading", children: "Stat card" }), _jsx("p", { className: "section-note", children: "1. Value going up \u00A0\u00B7\u00A0 2. Value going down (where down is good) \u00A0\u00B7\u00A0 3. Loading, then loaded" }), _jsxs("div", { className: "card-grid", children: [_jsx(StatCard, { label: "Average score", value: averageScore, change: 4.2 }), _jsx(StatCard, { label: "Learners at risk", value: atRisk, change: -12.5, invertTrend: true, periodLabel: "from last month" }), _jsx(LoadingStatCardDemo, {})] })] }), _jsxs("section", { "aria-labelledby": "tables-heading", className: "demo-section", children: [_jsx("h2", { id: "tables-heading", children: "Data table" }), _jsxs("div", { className: "table-demo", children: [_jsx("h3", { children: "1. Full table (20 rows from learners.json)" }), _jsx(DataTable, { caption: "All learners", columns: allColumns, rows: learners, rowKey: "id" })] }), _jsxs("div", { className: "table-demo", children: [_jsx("h3", { children: "2. Pre-sorted by score, custom cells" }), _jsx(DataTable, { caption: "Learners ranked by score", columns: richColumns, rows: learners, rowKey: "id", initialSort: { key: 'score', direction: 'descending' } })] }), _jsxs("div", { className: "table-demo", children: [_jsx("h3", { children: "3. Empty state" }), _jsx(DataTable, { caption: "Learners enrolled this week", columns: allColumns, rows: [], rowKey: "id", emptyMessage: "No learners have enrolled this week yet." })] })] })] }), _jsx("footer", { className: "page-footer", children: _jsx("div", { className: "container", children: "Nova solo project \u00B7 Sample data is invented." }) })] }));
}
//# sourceMappingURL=App.js.map