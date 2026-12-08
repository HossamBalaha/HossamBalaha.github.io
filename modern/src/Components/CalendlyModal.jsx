// Schedule-a-meeting modal for the modern CV app — a port of the classic
// view's Calendly popup. The inline Calendly embed lets visitors book a
// slot right inside the app; an external link opens the full Calendly
// page for anyone who prefers it. Escape, the scrim, or the close button
// dismiss the modal.
import { useEffect } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { FaCalendarAlt, FaExternalLinkAlt, FaTimes } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// The public Calendly booking address.
const CalendlyUrl = "https://calendly.com/h3ossam";

// Export the schedule-a-meeting modal component.
export default function CalendlyModal({ OnClose, Open }) {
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

  // Render the modal with the inline Calendly embed.
  return (
    <div className="calendly-scrim" onClick={OnClose} role="presentation">
      <div
          aria-label={t("Schedule a meeting")}
          aria-modal="true"
          className="calendly-modal"
          onClick={(event) => event.stopPropagation()}
          role="dialog"
      >
        <header className="word-modal-header">
          <h2 className="word-modal-title"><FaCalendarAlt aria-hidden="true"/> {t("Schedule a Meeting")}</h2>
          <a
              className="btn-ghost calendly-external"
              href={CalendlyUrl}
              rel="noopener noreferrer"
              target="_blank"
          >
            <FaExternalLinkAlt aria-hidden="true"/> {t("Open my Calendly")}
          </a>
          <button aria-label={t("Close scheduling modal")} className="icon-button" onClick={OnClose} type="button">
            <FaTimes aria-hidden="true"/>
          </button>
        </header>
        <iframe
            loading="lazy"
            src={CalendlyUrl + "?embed_domain=" + window.location.hostname + "&embed_type=Inline"}
            title="Calendly scheduling"
        />
      </div>
    </div>
  );
}
