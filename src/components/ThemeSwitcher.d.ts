import './ThemeSwitcher.css';
export type ThemePreference = 'system' | 'light' | 'dark';
export declare const THEME_STORAGE_KEY = "brightpath-theme";
/**
 * Applies the theme to <html>.
 * "system" removes the attribute so the CSS `prefers-color-scheme` media query decides,
 * which also means the page follows the device live if the user changes it.
 */
export declare function applyTheme(preference: ThemePreference): void;
/**
 * One icon button: moon in light mode (click for dark), sun in dark mode (click for light).
 * Until the user clicks, the page matches the device. If a click lands on the same theme as the
 * device, the saved choice is cleared so the page goes back to following the device.
 */
export declare function ThemeSwitcher(): import("react").JSX.Element;
//# sourceMappingURL=ThemeSwitcher.d.ts.map