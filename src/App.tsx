import { useCallback, useEffect, useState } from 'react';
import { StatCard } from './components/StatCard';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { DataTable, type Column } from './components/DataTable';
import learnersData from './data/learners.json';

export interface Learner {
  id: number;
  name: string;
  course: string;
  progress: number;
  score: number;
  lastActive: string; // ISO date (YYYY-MM-DD), so text order is also date order
  status: 'On track' | 'Behind' | 'At risk' | 'Completed';
}

const learners = learnersData as Learner[];

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00`));

const statusClass: Record<Learner['status'], string> = {
  'On track': 'badge badge--good',
  Completed: 'badge badge--info',
  Behind: 'badge badge--warn',
  'At risk': 'badge badge--bad',
};

// Variation 1: every column, plain values.
const allColumns: Column<Learner>[] = [
  { key: 'name', header: 'Learner' },
  { key: 'course', header: 'Course' },
  { key: 'progress', header: 'Progress (%)', align: 'right' },
  { key: 'score', header: 'Score', align: 'right' },
  { key: 'lastActive', header: 'Last active', render: (l) => formatDate(l.lastActive) },
  { key: 'status', header: 'Status' },
];

// Variation 2: fewer columns, rich cells, one column that cannot be sorted.
const richColumns: Column<Learner>[] = [
  { key: 'name', header: 'Learner' },
  {
    key: 'progress',
    header: 'Progress',
    render: (l) => (
      <span className="progress">
        <span className="progress__track" aria-hidden="true">
          <span className="progress__fill" style={{ width: `${l.progress}%` }} />
        </span>
        {l.progress}%
      </span>
    ),
  },
  { key: 'score', header: 'Score', align: 'right' },
  { key: 'status', header: 'Status', sortable: false, render: (l) => <span className={statusClass[l.status]}>{l.status}</span> },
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

  return (
    <div className="card-demo">
      <StatCard label="Courses completed" value={completed} change={8} loading={loading} />
      {/* Never disabled: disabling a focused button would drop keyboard focus to the page body. */}
      <button type="button" className="reload-button" onClick={reload}>
        Reload to see loading state
      </button>
    </div>
  );
}

export default function App() {
  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__top">
            <p className="eyebrow">Brightpath Learning</p>
            <ThemeSwitcher />
          </div>
          <h1>Dashboard components</h1>
          <p className="lede">
            Two reusable pieces for every dashboard: a stat card and a sortable data table. Each is shown in three
            variations below.
          </p>
        </div>
      </header>

      <main className="container">
        <section aria-labelledby="stat-cards-heading" className="demo-section">
          <h2 id="stat-cards-heading">Stat card</h2>
          <p className="section-note">
            1. Value going up &nbsp;·&nbsp; 2. Value going down (where down is good) &nbsp;·&nbsp; 3. Loading, then
            loaded
          </p>
          <div className="card-grid">
            <StatCard label="Average score" value={averageScore} change={4.2} />
            <StatCard
              label="Learners at risk"
              value={atRisk}
              change={-12.5}
              invertTrend
              periodLabel="from last month"
            />
            <LoadingStatCardDemo />
          </div>
        </section>

        <section aria-labelledby="tables-heading" className="demo-section">
          <h2 id="tables-heading">Data table</h2>

          <div className="table-demo">
            <h3>1. Full table (20 rows from learners.json)</h3>
            <DataTable caption="All learners" columns={allColumns} rows={learners} rowKey="id" />
          </div>

          <div className="table-demo">
            <h3>2. Pre-sorted by score, custom cells</h3>
            <DataTable
              caption="Learners ranked by score"
              columns={richColumns}
              rows={learners}
              rowKey="id"
              initialSort={{ key: 'score', direction: 'descending' }}
            />
          </div>

          <div className="table-demo">
            <h3>3. Empty state</h3>
            <DataTable
              caption="Learners enrolled this week"
              columns={allColumns}
              rows={[]}
              rowKey="id"
              emptyMessage="No learners have enrolled this week yet."
            />
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <div className="container">Nova solo project · Sample data is invented.</div>
      </footer>
    </>
  );
}
