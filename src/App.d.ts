export interface Learner {
    id: number;
    name: string;
    course: string;
    progress: number;
    score: number;
    lastActive: string;
    status: 'On track' | 'Behind' | 'At risk' | 'Completed';
}
/** How long the pretend "fetch" takes for the loading stat card. */
export declare const SIMULATED_LOAD_MS = 1500;
export default function App(): import("react").JSX.Element;
//# sourceMappingURL=App.d.ts.map