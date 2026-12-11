import { useId } from 'react';
import './StatCard.css';

export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface StatCardProps {
  /** Short name of the metric, e.g. "Active learners". */
  label: string;
  /** The current value, already formatted for display (e.g. "1,284" or "68%"). */
  value: string | number;
  /**
   * Percentage change from the last period.
   * Positive numbers mean "up", negative numbers mean "down", 0 means no change.
   * Leave it out to hide the change line.
   */
  change?: number;
  /** Words that finish the change sentence. Defaults to "from last period". */
  periodLabel?: string;
  /** Shows a skeleton and tells assistive tech the card is busy. */
  loading?: boolean;
  /**
   * Set to true when going down is good news (e.g. drop-out rate).
   * It only changes the colour; the arrow and words still say up or down.
   */
  invertTrend?: boolean;
  /** Heading level for the label so the card fits the page outline. Defaults to 3. */
  headingLevel?: HeadingLevel;
}

type Direction = 'up' | 'down' | 'flat';

function getDirection(change: number): Direction {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'flat';
}

const ARROWS: Record<Direction, string> = { up: '▲', down: '▼', flat: '▬' };
const WORDS: Record<Direction, string> = { up: 'Up', down: 'Down', flat: 'No change' };

export function StatCard({
  label,
  value,
  change,
  periodLabel = 'from last period',
  loading = false,
  invertTrend = false,
  headingLevel = 3,
}: StatCardProps) {
  const labelId = useId();
  const Heading = `h${headingLevel}` as const;

  if (loading) {
    return (
      <section
        className="stat-card stat-card--loading"
        aria-labelledby={labelId}
        aria-busy="true"
        data-testid="stat-card"
      >
        <Heading id={labelId} className="stat-card__label">
          {label}
        </Heading>
        <div className="stat-card__skeleton stat-card__skeleton--value" aria-hidden="true" />
        <div className="stat-card__skeleton stat-card__skeleton--change" aria-hidden="true" />
        <p role="status" className="visually-hidden">
          Loading {label}…
        </p>
      </section>
    );
  }

  const direction = change === undefined ? undefined : getDirection(change);
  let tone: 'positive' | 'negative' | 'neutral' = 'neutral';
  if (direction === 'up') tone = invertTrend ? 'negative' : 'positive';
  if (direction === 'down') tone = invertTrend ? 'positive' : 'negative';

  return (
    <section className="stat-card" aria-labelledby={labelId} data-testid="stat-card">
      <Heading id={labelId} className="stat-card__label">
        {label}
      </Heading>
      <p className="stat-card__value">{value}</p>
      {direction !== undefined && change !== undefined && (
        <p className={`stat-card__change stat-card__change--${tone}`} data-direction={direction}>
          <span className="stat-card__arrow" aria-hidden="true">
            {ARROWS[direction]}
          </span>
          <span className="visually-hidden">{WORDS[direction]} </span>
          {direction !== 'flat' && <span>{Math.abs(change).toFixed(1)}% </span>}
          <span>{periodLabel}</span>
        </p>
      )}
    </section>
  );
}
