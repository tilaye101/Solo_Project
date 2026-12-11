# Nine-step notes: React

Solo project: Brightpath Learning stat card and data table. Every example below comes from this repository.

---

## 1. What it is

React is a JavaScript library for building user interfaces out of **components**. A component is a function that
takes inputs (**props**) and returns a description of what should be on screen (**JSX**). React then makes the real
page (the DOM) match that description.

In this project, `StatCard` is a function that takes `label`, `value`, `change` and `loading`, and returns a
`<section>` with a heading, a number and a change line. I never call `document.createElement` myself; I describe
the result and React builds it.

TypeScript sits on top and checks that I pass the right props. If I write `<StatCard value={76} />` without a
`label`, the build fails before anyone sees the page.

## 2. Why it exists (the problem it solves)

Without React, updating a page means finding elements and changing them by hand: "find row 3, move it above row 1,
change the arrow icon, update the aria attribute…". That gets messy and easy to get wrong.

With React I only describe **what the page should look like for a given state**. In `DataTable`, the state is
`sort = { key: 'score', direction: 'descending' }`. I write "show the rows sorted by this", and React works out which
DOM nodes to move. Clicking a header just changes the state; the screen follows.

The second reason is **reuse**. Brightpath wants these two pieces on every dashboard. Because they're components
with props, the same `DataTable` shows the full 20-row table, the ranked table with progress bars, and the empty
table. Only the props change.

## 3. How to set it up

1. Install Node.js (I used v24).
2. Create `package.json` with `react` and `react-dom` as dependencies, plus `vite`, `typescript` and
   `@vitejs/plugin-react` as dev dependencies.
3. `index.html` has an empty `<div id="root">` and loads `src/main.tsx`.
4. `main.tsx` calls `createRoot(document.getElementById('root')!).render(<App />)`. This is where React takes over
   the page.
5. `vite.config.ts` turns on the React plugin (JSX + fast refresh) and the test settings.

To make "runs from a clean checkout with one command" true, the `start` script is `npm install && vite`, so
`npm start` does everything.

## 4. Core building blocks I used

| Concept | What it does | Where I used it |
| --- | --- | --- |
| **Props** | Inputs passed into a component, read-only | `label`, `value`, `change`, `loading` on `StatCard`; `columns`, `rows`, `caption` on `DataTable` |
| **State** (`useState`) | Data a component remembers between renders. Changing it re-renders. | `sort`, `announcement` and `active` (the focused cell) in `DataTable` |
| **Derived data** (`useMemo`) | Caches a calculation until its inputs change | `sortedRows = useMemo(() => sortRows(rows, sort), [rows, sort])` |
| **Effects** (`useEffect`) | Runs code *after* render to sync with things outside React (timers, browser APIs). The returned function cleans up. | The "Courses completed" card starts a 1.5 s timer, then sets `loading` to false. The cleanup `clearTimeout` stops an old timer if Reload is pressed again. The theme toggle uses an effect to listen to the device's `prefers-color-scheme` and to write the choice to `localStorage`. |
| **Refs** (`useRef`) | A handle to a real DOM element without causing re-renders | `tableRef`, used to call `.focus()` on the next cell when an arrow key is pressed |
| **`useId`** | A unique id that's stable across renders | Links each stat card's heading to its `aria-labelledby`, so two cards never clash |
| **Conditional rendering** | Return different JSX for different situations | `if (loading) return <skeleton/>` in `StatCard`; `rows.length === 0 ? <empty row/> : rows.map(...)` |
| **Lists and keys** | `.map()` turns data into elements; `key` tells React which item is which | `<tr key={row.id}>`, so React moves rows instead of rebuilding them when sorting |
| **Generics (TypeScript)** | One component, any row shape | `DataTable<T>`: `column.key` must be a real field of the row type |
| **Render props** | Pass a function that returns JSX | `render: (l) => <span className="badge">…</span>` shows a badge but still sorts by the raw value |

## 5. Worked example from this project: sorting a column

1. The user clicks (or presses Enter on) the **Score** header button.
2. `handleSort(column)` works out the new direction: if Score is already ascending it becomes descending, otherwise
   ascending.
3. It calls `setSort({ key: 'score', direction })` and `setAnnouncement('Sorted by Score, descending.')`.
4. React re-renders `DataTable`. `useMemo` sees `sort` changed and calls `sortRows`, which returns a **new** sorted
   array. The original `rows` prop is left alone, because changing props or state in place breaks React.
5. The JSX now gives the Score `<th>` the attribute `aria-sort="descending"` and a ▼ icon.
6. React compares the new output with the old one, sees the same `key`s in a new order, and moves the existing
   `<tr>` elements.
7. The live region `<p role="status">` changed text, so a screen reader reads "Sorted by Score, descending."

## 6. How I proved it works (testing)

- **Vitest + React Testing Library**: tests render the component in a fake browser (jsdom) and use it the way a
  user would. They find things by role and name (`getByRole('button', { name: /score/i })`), not by CSS class.
  That also checks the accessibility wiring: if the button had no accessible name, the test couldn't find it.
- **user-event**: simulates real clicks and key presses. One test does the whole flow with the keyboard: Tab →
  ArrowRight → Enter → Space → ArrowDown → ArrowLeft → Ctrl+End.
- The 4 tests the brief asks for: sorts ascending, sorts descending, shows empty state, shows loading. 20 tests pass
  in total, including tests for the loading card and the theme toggle. Those use
  `vi.useFakeTimers()`, so the 1.5 s wait takes no real time.
- **axe-core** runs in a test over the whole demo page and expects zero violations.
- In real Chrome, on the production build: axe finds 0 violations, and Lighthouse scores 100 for accessibility.

## 7. Limits (what React doesn't do for me, and what my components don't do)

**React's limits that I ran into:**

- **React doesn't make things accessible on its own.** It renders whatever I write. If I'd used
  `<div onClick>` for the sort header, it would work with a mouse but not with a keyboard or screen reader. I had to
  choose a real `<button>`, add `aria-sort`, `scope="col"`, a `<caption>` and a live region myself.
- **React doesn't manage focus.** Moving focus with arrow keys needs a ref and a manual `.focus()` call. React state
  only decides which cell has `tabIndex=0`.
- **State updates don't happen immediately.** Right after `setSort(...)`, `sort` still holds the old value until the
  next render. That's why I work out the new direction in a local variable and use it for both `setSort` and the
  announcement message.
- **A bug I had to fix: the "Courses completed" card was stuck loading forever.** I had hard-coded `loading` as a
  prop, and nothing ever changed it. Props don't change by themselves; something has to own the state and update it.
  The fix was a small wrapper with `useState(true)` plus a `useEffect` timer that sets it to `false`.
- **Disabling a focused button drops focus.** At first the Reload button was `disabled` while loading. For keyboard
  users, focus fell back to the top of the page. I left it enabled instead.
- **React runs before the CSS theme is known.** If the dark theme were only applied inside React, the page would
  flash white first. A tiny plain-JavaScript script in `index.html` applies the saved theme before React loads.
- **jsdom isn't a browser.** It has no layout or colours, so axe can't check colour contrast in tests. I turned that
  rule off in the test and checked contrast in real Chrome instead.

**Limits of my components:**

- Sorting happens in the browser. That's fine for 20 rows; with thousands of rows you'd want server-side sorting
  or pagination, and virtualisation so React isn't rendering 10,000 `<tr>`s.
- One column sorts at a time; there's no multi-column sort.
- The table has an empty state but no loading state. The stat card has a loading state.
- Text uses the browser's locale for comparison (`Intl.Collator`), but dates are formatted as `en-GB` and labels are
  in English only.
- The loading card uses a pretend timer, not a real API call. A real dashboard would set `loading` from a fetch.

## 8. Logs (how I debugged and what the tools told me)

- **TypeScript errors (`npx tsc --noEmit`)** catch wrong props before running anything. Example: `column.key` is
  typed `keyof T & string`, so a typo like `key: 'scroe'` is a compile error, not a blank column.
- **Test output** names the exact failure. Each test reads the first column top to bottom (`namesInOrder()`), so
  a failure shows the expected order next to the actual one, e.g. `['Cal','Bea','Ade']`. The axe test prints each
  violation as `impact: rule-id – help text` so it's readable straight away.
- **Browser console / Lighthouse "Best practices"**: Lighthouse first scored best practices 96 and flagged
  `errors-in-console`. The console showed `404 /favicon.ico`. I added `public/favicon.svg` and a `<link rel="icon">`,
  and the score went to 100.
- **axe "incomplete" results**: axe listed `color-contrast` as needs review. Listing the nodes showed only the
  decorative ▲ ▼ ↕ glyphs ("Element content contains only non-text characters"). They're `aria-hidden`, so no fix
  was needed, and I wrote down why.
- **React StrictMode** (in `main.tsx`) runs components twice in development so side effects show up early. My
  components are pure (same props → same output), so nothing breaks.
- **React DevTools** (browser extension): selecting `DataTable` shows its `sort`, `announcement` and `active` state
  changing live as I click and use the arrow keys.

## 9. Internals (what happens under the hood)

- **JSX becomes function calls.** Vite's React plugin compiles `<StatCard label="Average score" />` into
  `jsx(StatCard, { label: "Average score" })`. The result is a plain JavaScript object (a *React element*), not a
  DOM node.
- **Render → reconcile → commit.** When state changes, React calls the component function again to get a new
  element tree (render). It compares it with the previous tree (reconciliation, the "diff"). Then it applies only
  the differences to the real DOM (commit). Sorting only reorders `<tr>`s and changes one `aria-sort` attribute; the
  rest of the page isn't touched.
- **Keys drive the diff for lists.** Because each row has `key={row.id}`, React knows "row 13 moved from position
  13 to position 1" and moves that DOM node. With array indexes as keys, React would think every row's content
  changed and rewrite all 120 cells. Focus could also end up on the wrong row.
- **Hooks are stored by call order.** React keeps a list of hook slots for each component instance. `useState`,
  `useMemo`, `useRef` and `useId` are matched by the order they are called in. That's why hooks can't be inside
  `if`s. In `StatCard` I call `useId()` **before** the `if (loading) return …` so the order is the same in both
  branches.
- **`useMemo` stores the last inputs and result.** On each render React compares `[rows, sort]` with the previous
  values using `Object.is`. If both are the same, it returns the cached sorted array without re-sorting.
- **Effects run after the commit, and cleanups run before the next effect.** When Reload changes `loadCount`, React
  re-renders, commits, runs the old effect's cleanup (`clearTimeout`), then runs the effect again (a new timer).
  Effects with `[]` dependencies, like the `matchMedia` listener, run once on mount and clean up on unmount.
- **State updates are batched.** `setSort` and `setAnnouncement` in the same click handler cause **one**
  re-render, not two (React 18 automatic batching).
- **Event delegation.** React doesn't attach a listener to every cell. It listens at the root, and my one
  `onKeyDown` on `<table>` receives key presses from any cell or header inside it. The handler reads the
  `data-row` / `data-col` of the target to know where focus is.
