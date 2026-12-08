// Accessibility and theme preferences hook for the modern CV app.
//
// Extends the classic view's accessibility menu: dark mode, high contrast,
// text size, dyslexia-friendly font, and the reading guide. All preferences
// persist in localStorage as one JSON blob (with a one-way migration from
// the old cv-modern-theme key) and apply through attributes on <html> so
// the CSS tokens re-skin the whole app instantly.
import { useCallback, useEffect, useState } from "react";

// The localStorage key used across visits.
const StorageKey = "cv-modern-prefs";
// The legacy theme key from before this hook existed.
const LegacyThemeKey = "cv-modern-theme";

// The font scale steps (percent of the base font size).
const FontSteps = [85, 92.5, 100, 107.5, 115, 122.5, 130];
const DefaultFontIndex = FontSteps.indexOf(100);

// The theme preference: "auto" follows the OS scheme live, while a
// pinned key keeps that palette manually — the two OS families (light,
// dark) plus four curated palettes (paper, forest, midnight, nord).
const DefaultTheme = "auto";

// The pinned theme keys the app understands ("auto" excluded).
const KnownThemes = ["light", "dark", "paper", "forest", "midnight", "nord"];

// The browser-chrome (address bar, task switcher) surface color each
// palette paints, so the device frame matches the chosen theme.
const ThemeChromeColors = {
  dark: "#0b1120",
  light: "#ffffff",
  paper: "#f7f1e3",
  forest: "#f0f5f0",
  midnight: "#070b1f",
  nord: "#2e3440",
};

// Resolve the theme the OS currently prefers.
function ReadSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Read the stored preferences once, outside the component lifecycle.
function ReadInitialPrefs() {
  // Start from the defaults.
  const prefs = {
    Theme: DefaultTheme,
    HighContrast: false,
    FontIndex: DefaultFontIndex,
    Dyslexia: false,
    Guide: false,
    ReduceMotion: false,
    FocusMode: false,
    Accent: "teal",
  };
  // Migrate the legacy dark-mode key when present.
  const legacy = window.localStorage.getItem(LegacyThemeKey);
  if (legacy === "dark" || legacy === "light") {
    prefs.Theme = legacy;
  }
  // Overlay the saved preference blob when present.
  try {
    const saved = JSON.parse(window.localStorage.getItem(StorageKey) || "{}");
    return {
      ...prefs,
      ...saved,
      // Drop unknown keys (a saved theme from a future version) and keep
      // the numeric fields within range.
      Theme: saved.Theme === "auto" || KnownThemes.includes(saved.Theme) ? saved.Theme : DefaultTheme,
      FontIndex: typeof saved.FontIndex === "number" && saved.FontIndex >= 0 && saved.FontIndex < FontSteps.length
        ? saved.FontIndex
        : DefaultFontIndex,
    };
  } catch {
    return prefs;
  }
}

// Export the preferences hook used by the app shell.
export function UsePreferences() {
  // Hold every preference in one state object.
  const [prefs, setPrefs] = useState(ReadInitialPrefs);

  // Track the OS color scheme so "auto" follows it live.
  const [systemTheme, setSystemTheme] = useState(ReadSystemTheme);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const OnChange = (event) => setSystemTheme(event.matches ? "dark" : "light");
    media.addEventListener("change", OnChange);
    return () => media.removeEventListener("change", OnChange);
  }, []);

  // Resolve the effective theme: the pinned one, or the OS scheme in auto.
  const effectiveTheme = prefs.Theme === "auto" ? systemTheme : prefs.Theme;

  // Apply the preferences to the document element on every change.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", effectiveTheme);
    root.setAttribute("data-accent", ["teal", "indigo", "violet", "rose"].includes(prefs.Accent) ? prefs.Accent : "teal");
    // Tell the browser chrome (mobile address bar, task switcher) which
    // surface color the active palette paints. The template ships two
    // media-query metas; a pinned theme overrides the OS scheme, so both
    // get the resolved color.
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute("content", ThemeChromeColors[effectiveTheme] || "#ffffff");
    });
    root.setAttribute("data-contrast", prefs.HighContrast ? "high" : "normal");
    root.setAttribute("data-dyslexia", prefs.Dyslexia ? "on" : "off");
    root.setAttribute("data-guide", prefs.Guide ? "on" : "off");
    root.setAttribute("data-motion", prefs.ReduceMotion ? "reduce" : "full");
    root.setAttribute("data-focus", prefs.FocusMode ? "on" : "off");
    root.style.fontSize = FontSteps[prefs.FontIndex] + "%";
    window.localStorage.setItem(StorageKey, JSON.stringify(prefs));
  }, [effectiveTheme, prefs]);

  // Update one preference key.
  const Update = useCallback((key, value) => {
    setPrefs((current) => ({ ...current, [key]: value }));
  }, []);

  // Cycle the theme mode from the top-bar button: auto → light → dark →
  // auto. From any curated palette, one click returns to auto first, so
  // the quick toggle is always a predictable escape hatch.
  const ToggleTheme = useCallback(() => {
    setPrefs((current) => ({
      ...current,
      Theme: current.Theme === "auto" ? "light" : current.Theme === "light" ? "dark" : "auto",
    }));
  }, []);

  // Pick the interface accent color.
  const SetAccent = useCallback((accent) => {
    setPrefs((current) => ({ ...current, Accent: accent }));
  }, []);

  // Flip the high-contrast palette.
  const ToggleContrast = useCallback(() => {
    setPrefs((current) => ({ ...current, HighContrast: !current.HighContrast }));
  }, []);

  // Flip the dyslexia-friendly typography.
  const ToggleDyslexia = useCallback(() => {
    setPrefs((current) => ({ ...current, Dyslexia: !current.Dyslexia }));
  }, []);

  // Flip the reading guide.
  const ToggleGuide = useCallback(() => {
    setPrefs((current) => ({ ...current, Guide: !current.Guide }));
  }, []);

  // Flip the reduced-motion mode (kills animations globally).
  const ToggleReduceMotion = useCallback(() => {
    setPrefs((current) => ({ ...current, ReduceMotion: !current.ReduceMotion }));
  }, []);

  // Flip the distraction-free focus mode (hides the app chrome).
  const ToggleFocusMode = useCallback(() => {
    setPrefs((current) => ({ ...current, FocusMode: !current.FocusMode }));
  }, []);

  // Step the text size up or down; 0 resets to the default.
  const AdjustFont = useCallback((Direction) => {
    setPrefs((current) => {
      let next = current.FontIndex + (Direction > 0 ? 1 : -1);
      if (Direction === 0) {
        next = DefaultFontIndex;
      }
      next = Math.max(0, Math.min(FontSteps.length - 1, next));
      return { ...current, FontIndex: next };
    });
  }, []);

  // Reset every preference to its default.
  const ResetAll = useCallback(() => {
    setPrefs({
      Theme: DefaultTheme,
      HighContrast: false,
      FontIndex: DefaultFontIndex,
      Dyslexia: false,
      Guide: false,
      ReduceMotion: false,
      FocusMode: false,
      Accent: "teal",
    });
  }, []);

  // Expose the preferences and their toggles.
  return {
    Accent: prefs.Accent,
    SetAccent,
    // The pinned preference (auto/light/dark) and the effective palette.
    ThemeMode: prefs.Theme,
    Theme: effectiveTheme,
    ToggleTheme,
    HighContrast: prefs.HighContrast,
    ToggleContrast,
    FontScale: FontSteps[prefs.FontIndex],
    AdjustFont,
    Dyslexia: prefs.Dyslexia,
    ToggleDyslexia,
    Guide: prefs.Guide,
    ToggleGuide,
    ReduceMotion: prefs.ReduceMotion,
    ToggleReduceMotion,
    FocusMode: prefs.FocusMode,
    ToggleFocusMode,
    ResetAll,
    Update,
  };
}
