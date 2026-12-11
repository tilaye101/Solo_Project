# Brightpath Learning – Stat card and data table

Two reusable React + TypeScript components for Brightpath Learning dashboards, plus one demo page that shows
three variations of each.

- **`StatCard`**: label, value, change from the last period (up / down / no change) and a loading state.
- **`DataTable`**: sortable columns, arrow-key navigation, an empty state, and 20 rows of invented learner data
  loaded from [`src/data/learners.json`](src/data/learners.json).

## Run it (one command)

Requires Node.js 18 or newer. From a clean checkout:

```bash
npm start
```

This installs the dependencies and starts the demo at <http://localhost:5173> (it opens in your browser).

### Other scripts

| Command | What it does |
| --- | --- |
| `npm test` | Runs the component tests once (Vitest + Testing Library + axe-core) |
| `npm run build` | Type-checks and builds a production bundle into `dist/` |
| `npm run preview` | Serves the production build (run `npm run build` first) |
| `npm run typecheck` | TypeScript check only |

## Project layout

```
src/
  components/
    StatCard.tsx / .css     stat card component
    DataTable.tsx / .css    sortable, keyboard-navigable table
    sortRows.ts             pure sort helper (no React), easy to test
    ThemeSwitcher.tsx/.css  moon/sun light-dark toggle (defaults to the device setting)
    __tests__/              component and unit tests
  data/learners.json        20 invented learners
  App.tsx                   demo page: 3 stat card + 3 table variations
  App.test.tsx              loading card + theme switcher tests
  App.a11y.test.tsx         axe-core check of the whole demo page
```

## Using the components

```tsx
<StatCard label="Average score" value={76} change={4.2} />
<StatCard label="Learners at risk" value={4} change={-12.5} invertTrend periodLabel="from last month" />
<StatCard label="Courses completed" value={5} loading />

<DataTable
  caption="All learners"
  columns={[
    { key: 'name', header: 'Learner' },
    { key: 'score', header: 'Score', align: 'right' },
    { key: 'status', header: 'Status', sortable: false },
  ]}
  rows={learners}
  rowKey="id"
  initialSort={{ key: 'score', direction: 'descending' }}
  emptyMessage="No learners yet."
/>
```

## Demo page variations

| Stat card | Data table |
| --- | --- |
| 1. Value going up (green) | 1. All 20 rows, every column sortable |
| 2. Value going down where down is good (`invertTrend`) | 2. Pre-sorted by score, custom cells (progress bar, status badge), one unsortable column |
| 3. Loading skeleton for 1.5 s, then the value (a **Reload** button replays it) | 3. Empty state |

The page also has a **theme toggle** in the top-right of the header: a moon icon in light mode (click for dark) and a
sun icon in dark mode (click for light). By default the page matches the device's light/dark setting and follows it
live. A manual choice is saved in `localStorage`; toggling back to the same theme as the device clears the choice, so
the page follows the device again. A tiny script in `index.html` applies a saved choice before the page paints, so
there's no flash of the wrong theme.

## Accessibility

| Check | How it is met |
| --- | --- |
| Keyboard only | The table is a single Tab stop. Arrow keys move between cells, Home/End go to the start/end of a row, Ctrl+Home/Ctrl+End go to the first/last cell, Page Up/Down move 5 rows. Enter or Space on a header sorts. Every focused element has a visible 3px outline. |
| Sort order is announced | The sorted header gets `aria-sort="ascending"` or `"descending"`, and a polite live region says, for example, "Sorted by Score, descending." |
| Stat card direction | The arrow is decorative (`aria-hidden`). Screen readers hear "Up 4.2% from last period", so direction is never shown by colour alone. |
| Loading | The card has `aria-busy="true"` and a `role="status"` message "Loading Courses completed…". The skeleton animation stops when the user's system asks for reduced motion. |
| Theme toggle | A real `<button>` (Tab, then Enter or Space). The icon is hidden from screen readers, and the button's name says what it does: "Switch to dark theme" / "Switch to light theme". It is 40px, with a visible focus ring. Both palettes meet WCAG AA contrast. |
| axe | 0 violations, run in Chrome on the production build in light mode, dark mode (device), and each forced theme (41 rules passed). The only "needs review" items are the decorative ▲ ▼ glyphs, which are hidden from screen readers. |
| Lighthouse | Accessibility **100**, Best Practices **100**. Full report: [`docs/lighthouse-report.html`](docs/lighthouse-report.html) |

## Tests

`npm test` runs 20 tests, including the four the brief asks for:

- sorts ascending, and announces it
- sorts descending, and announces it
- shows the empty state
- shows the loading state

It also checks: keyboard-only sorting and navigation, initial sort, up/down stat card text, natural text sorting,
empty values staying at the bottom, the loading card finishing and reloading, the theme toggle (matches the device,
switches to dark and saves it, returns to following the device, works on a dark device), and an axe scan of the whole demo page with zero violations.

## Decisions

- **Native `<table>` with a roving tab stop** instead of `role="grid"`: screen readers keep their own table
  reading commands, and keyboard users still get arrow-key movement.
- **Sorting is in a pure function (`sortRows`)** so it can be tested without rendering, and it never changes the
  original array (React state must stay immutable).
- **`useMemo` for the sorted rows**, so the table only re-sorts when the rows or the sort setting change.
- **`render` on columns** lets the display differ from the sort value (a date shows as "9 Oct 2026" but sorts by
  its ISO string; a progress bar sorts by its number).
