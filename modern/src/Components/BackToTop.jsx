// Back-to-top button with a scroll progress bar for the modern CV app.
//
// Ports two classic view tools in one component: the thin gradient bar
// under the top bar that fills as the visitor scrolls, and the floating
// button that jumps back to the top once the page is tall enough.
import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// Export the back-to-top component.
export default function BackToTop() {
  const { t } = useLang();
  // Hold the scroll progress (0–100) and whether the button shows.
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  // Track the scroll position with a passive listener.
  useEffect(() => {
    function Update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      // A short page reports 100% right away and never shows the button.
      const ratio = max > 40 ? Math.min(1, window.scrollY / max) : 0;
      setProgress(Math.round(ratio * 100));
      setVisible(window.scrollY > 480);
    }

    // Debounce via rAF so rapid scroll events coalesce into one update.
    let frame = 0;
    function OnScroll() {
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        Update();
      });
    }

    window.addEventListener("scroll", OnScroll, { passive: true });
    window.addEventListener("resize", OnScroll, { passive: true });
    Update();
    return () => {
      window.removeEventListener("scroll", OnScroll);
      window.removeEventListener("resize", OnScroll);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  // Render the progress bar and the back-to-top button.
  return (
    <>
      <div aria-hidden="true" className="scroll-progress">
        <div className="scroll-progress-fill" style={{ width: progress + "%" }}/>
      </div>
      <button
          aria-label={t("Back to top")}
          className={"back-to-top" + (visible ? " visible" : "")}
          onClick={() => window.scrollTo({ behavior: "smooth", top: 0 })}
          title={t("Back to top (B)")}
          type="button"
      >
        <FaArrowUp aria-hidden="true"/>
      </button>
    </>
  );
}
