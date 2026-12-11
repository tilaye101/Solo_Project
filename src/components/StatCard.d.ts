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
export declare function StatCard({ label, value, change, periodLabel, loading, invertTrend, headingLevel, }: StatCardProps): import("react").JSX.Element;
//# sourceMappingURL=StatCard.d.ts.map