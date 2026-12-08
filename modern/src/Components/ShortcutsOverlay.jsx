// Keyboard shortcuts help overlay for the modern CV app.
//
// Lists every global shortcut, mirroring the classic view's overlay, so
// keyboard users can discover the full navigation and accessibility
// toolset. Escape, the close button, or tapping the scrim dismisses it.
import { useEffect } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { FaTimes } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// The shortcut entries shared by the overlay.
const ShortcutRows = [
  { Keys: ["/"], Label: "Focus the search box" },
  { Keys: ["Ctrl/Cmd", "K"], Label: "Open the command palette" },
  { Keys: ["?"], Label: "Show this shortcuts help" },
  { Keys: ["Esc"], Label: "Clear search / close overlays" },
  { Keys: ["D"], Label: "Toggle dark mode" },
  { Keys: ["H"], Label: "Toggle high-contrast mode" },
  { Keys: ["G"], Label: "Toggle dyslexia-friendly font" },
  { Keys: ["T"], Label: "Read the current page aloud (TTS)" },
  { Keys: ["+", "−"], Label: "Increase / decrease text size" },
  { Keys: ["B"], Label: "Back to top" },
  { Keys: ["j", "k"], Label: "Scroll down / up (power-user keys)" },
  { Keys: ["Alt", "↓"], Label: "Jump to the next section" },
  { Keys: ["Alt", "↑"], Label: "Jump to the previous section" },
  { Keys: ["Z"], Label: "Zen reading mode (hide the app chrome)" },
  { Keys: ["1", "…", "9"], Label: "Jump to a pinned page (1-9)" },
];

// Export the shortcuts overlay component.
export default function ShortcutsOverlay({ OnClose, Open }) {
  // Lock the background page scroll while this overlay is open.
  UseScrollLock(Open);
  const { t } = useLang();
  // Close on the Escape key while open.
  useEffect(() => {
    if (!Open) {
      return undefined;
    }
    function OnKeyDown(event) {
      if (event.key === "Escape") {
        OnClose();
      }
    }

    window.addEventListener("keydown", OnKeyDown);
    return () => window.removeEventListener("keydown", OnKeyDown);
  }, [OnClose, Open]);

  // Render nothing while closed.
  if (!Open) {
    return null;
  }

  // Render the overlay card with its shortcut table.
  return (
    <div className="shortcuts-scrim" onClick={OnClose} role="presentation">
      <div
          aria-label={t("Keyboard shortcuts")}
          aria-modal="true"
          className="shortcuts-card"
          onClick={(event) => event.stopPropagation()}
          role="dialog"
      >
        <h2 className="shortcuts-title">{t("Keyboard Shortcuts")}</h2>
        <dl className="shortcuts-list">
          {ShortcutRows.map((row) => (
            <div className="shortcuts-row" key={row.Label}>
              <dt>
                {row.Keys.map((key) => (
                  <kbd className="shortcuts-kbd" key={key}>{key}</kbd>
                ))}
              </dt>
              <dd>{t(row.Label)}</dd>
            </div>
          ))}
        </dl>
        <button
            aria-label={t("Close shortcuts help")}
            className="shortcuts-close"
            onClick={OnClose}
            type="button"
        >
          <FaTimes aria-hidden="true"/>
        </button>
      </div>
    </div>
  );
}
