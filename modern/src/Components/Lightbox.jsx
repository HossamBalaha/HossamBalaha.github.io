// Image lightbox for the modern CV app.
//
// Ports the classic view's avatar lightbox: tapping the profile photo
// opens a full-screen, dimmed view with the original image; Escape, the
// close button, or tapping anywhere dismisses it.
import { useEffect } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { FaTimes } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// Export the lightbox component.
export default function Lightbox({ Alt, OnClose, Open, Src }) {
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

  // Render the dimmed overlay with the full-size image.
  return (
    <div className="lightbox-scrim" onClick={OnClose} role="presentation">
      <figure className="lightbox-figure">
        <img alt={Alt} className="lightbox-image" src={Src}/>
        <figcaption className="lightbox-caption">{Alt}</figcaption>
      </figure>
      <button aria-label={t("Close image")} className="lightbox-close" onClick={OnClose} type="button">
        <FaTimes aria-hidden="true"/>
      </button>
    </div>
  );
}
