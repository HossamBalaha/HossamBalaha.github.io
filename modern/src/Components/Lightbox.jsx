// Image lightbox for the modern CV app.
//
// Ports the classic view's avatar lightbox: tapping an image opens a
// full-screen, dimmed view with the original file and its caption. In
// gallery mode (an Images array) it also carries the classic's prev/next
// navigation — on-screen buttons, the arrow keys, and the counter caption —
// while Escape, the close button, or tapping the scrim dismisses it.
import { useEffect, useState } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// Export the lightbox component. Single-image callers keep the Src/Alt
// props; gallery callers pass Images: [{ Src, Alt }] plus StartIndex.
export default function Lightbox({ Alt, Images, OnClose, Open, Src, StartIndex }) {
  // Lock the background page scroll while this overlay is open.
  UseScrollLock(Open);
  const { t } = useLang();
  // The gallery list (single-image callers wrap their Src/Alt once).
  const gallery = Images && Images.length
    ? Images
    : (Src ? [{ Alt, Src }] : []);
  const [index, setIndex] = useState(Math.min(Math.max(StartIndex || 0, 0), Math.max(gallery.length - 1, 0)));

  // Reset the position whenever the lightbox reopens.
  useEffect(() => {
    if (Open) {
      setIndex(Math.min(Math.max(StartIndex || 0, 0), Math.max(gallery.length - 1, 0)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Open, StartIndex]);

  const move = (direction) => {
    setIndex((current) => (current + direction + gallery.length) % gallery.length);
  };

  // Keyboard control while open: Escape closes; the arrows navigate in
  // gallery mode — the classic view's exact bindings.
  useEffect(() => {
    if (!Open) {
      return undefined;
    }
    function OnKeyDown(event) {
      if (event.key === "Escape") {
        OnClose();
      } else if (gallery.length > 1 && event.key === "ArrowLeft") {
        move(-1);
      } else if (gallery.length > 1 && event.key === "ArrowRight") {
        move(1);
      }
    }

    window.addEventListener("keydown", OnKeyDown);
    return () => window.removeEventListener("keydown", OnKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [OnClose, Open, gallery.length]);

  // Render nothing while closed.
  if (!Open || !gallery.length) {
    return null;
  }
  const current = gallery[Math.min(index, gallery.length - 1)];

  // Render the dimmed overlay with the full-size image, its caption, and
  // the gallery navigation when more than one image is present.
  return (
    <div className="lightbox-scrim" onClick={OnClose} role="presentation">
      {gallery.length > 1 ? (
        <button
            aria-label={t("Previous image")}
            className="lightbox-nav lightbox-prev"
            onClick={(event) => { event.stopPropagation(); move(-1); }}
            type="button"
        >
          <FaChevronLeft aria-hidden="true"/>
        </button>
      ) : null}
      <figure className="lightbox-figure" onClick={(event) => event.stopPropagation()}>
        <img alt={current.Alt || ""} className="lightbox-image" src={current.Src}/>
        <figcaption className="lightbox-caption">
          {current.Alt}
          {gallery.length > 1 ? (
            <span className="lightbox-counter"> {index + 1} / {gallery.length}</span>
          ) : null}
        </figcaption>
      </figure>
      {gallery.length > 1 ? (
        <button
            aria-label={t("Next image")}
            className="lightbox-nav lightbox-next"
            onClick={(event) => { event.stopPropagation(); move(1); }}
            type="button"
        >
          <FaChevronRight aria-hidden="true"/>
        </button>
      ) : null}
      <button aria-label={t("Close image")} className="lightbox-close" onClick={OnClose} type="button">
        <FaTimes aria-hidden="true"/>
      </button>
    </div>
  );
}
