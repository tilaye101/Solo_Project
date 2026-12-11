import { jsx as _jsx } from "react/jsx-runtime";
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App, { SIMULATED_LOAD_MS } from './App';
import { THEME_STORAGE_KEY } from './components/ThemeSwitcher';
describe('Demo page', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
    });
    describe('Courses completed card', () => {
        beforeEach(() => vi.useFakeTimers());
        afterEach(() => vi.useRealTimers());
        it('finishes loading and shows its value', () => {
            render(_jsx(App, {}));
            const card = screen.getByRole('region', { name: 'Courses completed' });
            expect(card).toHaveAttribute('aria-busy', 'true');
            act(() => vi.advanceTimersByTime(SIMULATED_LOAD_MS));
            const loaded = screen.getByRole('region', { name: 'Courses completed' });
            expect(loaded).not.toHaveAttribute('aria-busy');
            expect(loaded).toHaveTextContent('Up 8.0% from last period');
        });
        it('shows the loading state again after Reload', () => {
            render(_jsx(App, {}));
            act(() => vi.advanceTimersByTime(SIMULATED_LOAD_MS));
            fireEvent.click(screen.getByRole('button', { name: /reload/i }));
            expect(screen.getByRole('region', { name: 'Courses completed' })).toHaveAttribute('aria-busy', 'true');
            act(() => vi.advanceTimersByTime(SIMULATED_LOAD_MS));
            expect(screen.getByRole('region', { name: 'Courses completed' })).not.toHaveAttribute('aria-busy');
        });
    });
    // jsdom has no matchMedia, so the "device" here is light unless a test fakes it.
    describe('Theme toggle (moon / sun icon)', () => {
        it('matches the device by default and offers dark mode', () => {
            render(_jsx(App, {}));
            expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument();
            expect(document.documentElement).not.toHaveAttribute('data-theme');
        });
        it('switches to dark and remembers the choice', () => {
            render(_jsx(App, {}));
            fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
            expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
            expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
            expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
        });
        it('goes back to following the device when toggled back to the device theme', () => {
            localStorage.setItem(THEME_STORAGE_KEY, 'dark');
            render(_jsx(App, {}));
            expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
            fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));
            expect(document.documentElement).not.toHaveAttribute('data-theme');
            expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
        });
        it('follows a dark device and offers light mode', () => {
            const original = window.matchMedia;
            window.matchMedia = ((query) => ({
                matches: query.includes('dark'),
                media: query,
                addEventListener: () => { },
                removeEventListener: () => { },
            }));
            try {
                render(_jsx(App, {}));
                const button = screen.getByRole('button', { name: 'Switch to light theme' });
                fireEvent.click(button);
                expect(document.documentElement).toHaveAttribute('data-theme', 'light');
            }
            finally {
                window.matchMedia = original;
            }
        });
    });
});
//# sourceMappingURL=App.test.js.map