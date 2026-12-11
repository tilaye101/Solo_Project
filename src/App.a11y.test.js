import { jsx as _jsx } from "react/jsx-runtime";
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import App from './App';
describe('Demo page accessibility', () => {
    it('has no axe violations', async () => {
        const { container } = render(_jsx(App, {}));
        const results = await axe.run(container, {
            // jsdom does not compute layout or colours, so contrast is checked in the browser
            // (axe DevTools / Lighthouse) instead.
            rules: { 'color-contrast': { enabled: false } },
        });
        const summary = results.violations.map((v) => `${v.impact}: ${v.id} – ${v.help}`);
        expect(summary).toEqual([]);
    });
});
//# sourceMappingURL=App.a11y.test.js.map