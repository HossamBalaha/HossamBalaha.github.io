// Accessibility & preferences menu for the modern CV app.
//
// Ports the classic view's accessibility popover: dark mode, high
// contrast, text size, dyslexia-friendly font, reading guide, read-aloud,
// the shortcuts help, and a reset. Everything operates on the preferences
// hook so the state persists across visits.
import { FaAdjust, FaCircleNotch, FaKeyboard, FaMinus, FaPlay, FaPlus, FaStop, FaSyncAlt, FaTextHeight } from "react-icons/fa";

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

  // Render the popover with its sections.
  return (
    <>
      <div aria-hidden="true" className="a11y-scrim" onClick={OnClose}/>
      <div aria-label={t("Accessibility and theme preferences")} className="a11y-menu" role="dialog">
        <div className="a11y-section-label">{t("Theme")}</div>
        {/* The theme cycles auto → light → dark; auto follows the OS
            scheme live, light and dark pin the palette. */}
        <div className="a11y-row">
          <span className="a11y-label"><FaAdjust aria-hidden="true"/> {t("Color scheme")}</span>
          <div aria-label={t("Choose the color scheme")} className="a11y-stepper" role="group">
            <button
                aria-label={t("Follow the system color scheme")}
                className={"a11y-scheme-btn" + (Prefs.ThemeMode === "auto" ? " active" : "")}
                onClick={() => Prefs.Update("Theme", "auto")}
                title={t("Auto — follow your system")}
                type="button"
            >{t("Auto")}</button>
            <button
                aria-label={t("Use the light color scheme")}
                className={"a11y-scheme-btn" + (Prefs.ThemeMode === "light" ? " active" : "")}
                onClick={() => Prefs.Update("Theme", "light")}
                title={t("Light")}
                type="button"
            >{t("Light")}</button>
            <button
                aria-label={t("Use the dark color scheme")}
                className={"a11y-scheme-btn" + (Prefs.ThemeMode === "dark" ? " active" : "")}
                onClick={() => Prefs.Update("Theme", "dark")}
                title={t("Dark")}
                type="button"
            >{t("Dark")}</button>
          </div>
        </div>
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
