import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import './ThemeSwitcher.css';
export const THEME_STORAGE_KEY = 'brightpath-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
function readStoredPreference() {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark')
            return stored;
    }
    catch {
        // Storage can be blocked (private mode, strict settings). Fall back to the device setting.
    }
    return 'system';
}
/** True when the device (operating system / browser) is set to dark mode. */
function deviceIsDark() {
    return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;
}
/**
 * Applies the theme to <html>.
 * "system" removes the attribute so the CSS `prefers-color-scheme` media query decides,
 * which also means the page follows the device live if the user changes it.
 */
export function applyTheme(preference) {
    const root = document.documentElement;
    if (preference === 'system')
        root.removeAttribute('data-theme');
    else
        root.setAttribute('data-theme', preference);
}
function MoonIcon() {
    return (_jsx("svg", { viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true", focusable: "false", children: _jsx("path", { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }) }));
}
function SunIcon() {
    return (_jsx("svg", { viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true", focusable: "false", children: _jsxs("g", { fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", children: [_jsx("circle", { cx: "12", cy: "12", r: "4.5" }), _jsx("path", { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" })] }) }));
}
/**
 * One icon button: moon in light mode (click for dark), sun in dark mode (click for light).
 * Until the user clicks, the page matches the device. If a click lands on the same theme as the
 * device, the saved choice is cleared so the page goes back to following the device.
 */
export function ThemeSwitcher() {
    const [preference, setPreference] = useState(readStoredPreference);
    const [systemDark, setSystemDark] = useState(deviceIsDark);
    // Follow the device live (e.g. the OS switches to dark at sunset).
    useEffect(() => {
        if (typeof window.matchMedia !== 'function')
            return;
        const media = window.matchMedia(DARK_QUERY);
        const onChange = (event) => setSystemDark(event.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);
    useEffect(() => {
        applyTheme(preference);
        try {
            if (preference === 'system')
                localStorage.removeItem(THEME_STORAGE_KEY);
            else
                localStorage.setItem(THEME_STORAGE_KEY, preference);
        }
        catch {
            // Not saved, but the theme still applies for this visit.
        }
    }, [preference]);
    const isDark = preference === 'dark' || (preference === 'system' && systemDark);
    function toggle() {
        const next = isDark ? 'light' : 'dark';
        const matchesDevice = (next === 'dark') === systemDark;
        setPreference(matchesDevice ? 'system' : next);
    }
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    return (_jsx("button", { type: "button", className: "theme-toggle", onClick: toggle, "aria-label": label, title: label, children: isDark ? _jsx(SunIcon, {}) : _jsx(MoonIcon, {}) }));
}
//# sourceMappingURL=ThemeSwitcher.js.map