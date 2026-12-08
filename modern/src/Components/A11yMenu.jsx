// Accessibility & preferences menu for the modern CV app.
//
// Ports the classic view's accessibility popover: dark mode, high
// contrast, text size, dyslexia-friendly font, reading guide, read-aloud,
// the shortcuts help, and a reset. Everything operates on the preferences
// hook so the state persists across visits.
import { FaCircleNotch, FaKeyboard, FaMinus, FaPlay, FaPlus, FaStop, FaSyncAlt, FaTextHeight } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// One labelled switch row.
function MenuSwitch({ Checked, Label, OnToggle }) {
  // Render the switch control.
  return (
    <div className="a11y-row">
      <span className="a11y-label">{Label}</span>
      <button
          aria-checked={Checked}
          aria-label={Label}
          className={"a11y-switch" + (Checked ? " on" : "")}
          onClick={OnToggle}
          role="switch"
          type="button"
      >
        <span aria-hidden="true" className="a11y-switch-thumb"/>
      </button>
    </div>
  );
}

// Export the accessibility menu component.
export default function A11yMenu({ OnClose, OnReset, OnShortcuts, Open, Prefs, Speech }) {
  const { t } = useLang();
  // Render nothing while closed.
  if (!Open) {
    return null;
  }

  // The theme catalog: the OS families (light, dark) plus the four
  // curated palettes, each with its two swatch colors (the page surface
  // and the palette's accent) for the picker's preview chips.
  const themeOptions = [
    { Key: "auto", B: "#ffffff", Label: t("Auto"), Split: "#0b1120" },
    { Key: "light", B: "#ffffff", Label: t("Light") },
    { Key: "dark", B: "#0b1120", Label: t("Dark") },
    { Key: "paper", B: "#f7f1e3", Label: t("Paper") },
    { Key: "forest", B: "#f0f5f0", Label: t("Forest") },
    { Key: "midnight", B: "#070b1f", Label: t("Midnight") },
    { Key: "nord", B: "#2e3440", Label: t("Nord") },
  ];
  const accentOf = { dark: "#2dd4bf", light: "#0f766e", paper: "#8a5a2b", forest: "#2d6a4f", midnight: "#93b4ff", nord: "#88c0d0" };

  // Render the popover with its sections.
  return (
    <>
      <div aria-hidden="true" className="a11y-scrim" onClick={OnClose}/>
      <div aria-label={t("Accessibility and theme preferences")} className="a11y-menu" role="dialog">
        <div className="a11y-section-label">{t("Theme")}</div>
        {/* The theme picker: Auto follows the OS scheme live; every other
            chip pins that palette. Auto shows a half-light/half-dark
            swatch; each palette chip previews its surface and accent. */}
        <div aria-label={t("Choose the color scheme")} className="a11y-theme-grid" role="group">
          {themeOptions.map((theme) => (
            <button
                aria-label={theme.Key === "auto" ? t("Auto — follow your system") : theme.Label}
                aria-pressed={Prefs.ThemeMode === theme.Key}
                className={"a11y-theme-btn" + (Prefs.ThemeMode === theme.Key ? " active" : "")}
                key={theme.Key}
                onClick={() => Prefs.Update("Theme", theme.Key)}
                title={theme.Key === "auto" ? t("Auto — follow your system") : theme.Label}
                type="button"
            >
              <span aria-hidden="true" className="a11y-theme-swatch" style={{ background: theme.B }}>
                {theme.Split ? <span className="a11y-theme-half" style={{ background: theme.Split }}/> : null}
                <span className="a11y-theme-dot" style={{ background: accentOf[theme.Key] || "currentColor" }}/>
              </span>
              <span className="a11y-theme-name">{theme.Label}</span>
            </button>
          ))}
        </div>
        <p className="a11y-note">{t("Auto follows your system; the rest pin the palette.")}</p>
        <MenuSwitch Checked={Prefs.ThemeMode !== "auto"} Label={t("Manual override")} OnToggle={Prefs.ToggleTheme}/>

        <div className="a11y-section-label">{t("Accent color")}</div>
        <div className="a11y-row accent-row">
          {[
            { Key: "teal", Hex: "#0f766e" },
            { Key: "indigo", Hex: "#4f46e5" },
            { Key: "violet", Hex: "#7c3aed" },
            { Key: "rose", Hex: "#e11d48" },
          ].map((accent) => (
            <button
                aria-label={"Accent color: " + accent.Key}
                aria-pressed={Prefs.Accent === accent.Key}
                className={"accent-dot" + (Prefs.Accent === accent.Key ? " active" : "")}
                key={accent.Key}
                onClick={() => Prefs.SetAccent(accent.Key)}
                style={{ background: accent.Hex }}
                title={t("Accent color: ") + accent.Key}
                type="button"
            />
          ))}
        </div>

        <div className="a11y-section-label">{t("Reading comfort")}</div>
        <MenuSwitch Checked={Prefs.HighContrast} Label={t("High contrast")} OnToggle={Prefs.ToggleContrast}/>
        <MenuSwitch Checked={Prefs.Dyslexia} Label={t("Dyslexia-friendly font")} OnToggle={Prefs.ToggleDyslexia}/>
        <div className="a11y-row">
          <span className="a11y-label"><FaTextHeight aria-hidden="true"/> {t("Text size")}</span>
          <div aria-label={t("Adjust text size")} className="a11y-stepper" role="group">
            <button aria-label={t("Decrease text size")} className="a11y-mini-btn" onClick={() => Prefs.AdjustFont(-1)} type="button">
              <FaMinus aria-hidden="true" size={10}/>
            </button>
            <span aria-live="polite" className="a11y-stepper-value">{Math.round(Prefs.FontScale)}%</span>
            <button aria-label={t("Increase text size")} className="a11y-mini-btn" onClick={() => Prefs.AdjustFont(1)} type="button">
              <FaPlus aria-hidden="true" size={10}/>
            </button>
          </div>
        </div>
        <MenuSwitch Checked={Prefs.Guide} Label={t("Reading guide")} OnToggle={Prefs.ToggleGuide}/>
        <MenuSwitch Checked={Prefs.ReduceMotion} Label={t("Reduce motion")} OnToggle={Prefs.ToggleReduceMotion}/>
        <MenuSwitch Checked={Prefs.FocusMode} Label={t("Focus mode (hide chrome)")} OnToggle={Prefs.ToggleFocusMode}/>

        <div className="a11y-section-label">{t("Read aloud")}</div>
        <button
            className="a11y-wide-btn"
            disabled={!Speech.Supported}
            onClick={Speech.ToggleSpeak}
            type="button"
        >
          {Speech.Speaking ? <FaStop aria-hidden="true"/> : <FaPlay aria-hidden="true"/>}
          {Speech.Speaking ? "Stop reading this page" : "Read this page aloud"}
          {!Speech.Supported ? <span className="a11y-note"> — not supported in this browser</span> : null}
        </button>

        <div className="a11y-section-label">{t("Help")}</div>
        <button className="a11y-wide-btn" onClick={OnShortcuts} type="button">
          <FaKeyboard aria-hidden="true"/> {t("Keyboard shortcuts")}
        </button>
        <button className="a11y-wide-btn" onClick={OnReset} type="button">
          <FaSyncAlt aria-hidden="true"/> {t("Reset all preferences")}
        </button>

        <p className="a11y-footnote">
          <FaCircleNotch aria-hidden="true"/> {t("Preferences save automatically on this device.")}
        </p>
      </div>
    </>
  );
}
