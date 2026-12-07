// The onboarding tour: five spotlight steps that walk the app's main
// affordances — navigation, search, the filter bar, the On-this-page
// rail, and the export center. Manual only: it opens from the sidebar
// footer or a palette action, never on arrival.
import { useEffect, useLayoutEffect, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaTimes } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// The tour steps: a CSS selector target, a title, and a body.
const Steps = [
  {
    Selector: ".sidebar, .bottom-tabs",
    Title: "Navigate everywhere",
    Body: "The sidebar groups every page — or use the bottom tabs on a phone. The Overview page carries the highlights of the whole CV.",
  },
  {
    Selector: ".topbar-search, [aria-label='Open the command palette (Ctrl+K)']",
    Title: "Search anything, instantly",
    Body: "Press / to search or Ctrl+K for the command palette. Results are typo-tolerant and the searched words are highlighted.",
  },
  {
    Selector: ".filter-bar",
    Title: "Filter the long lists",
    Body: "Publications, projects, teaching, and certifications all filter by keyword, year, or category — try typing a topic here.",
  },
  {
    Selector: ".page-toc, .page-toc-mobile",
    Title: "On this page",
    Body: "Long pages list their sections here — click any entry to jump straight to it. On a phone it is a collapsible panel at the top.",
  },
  {
    Selector: "a[href='/export'], a[href='#/export']",
    Title: "Take the CV with you",
    Body: "The Export Center builds a customizable Word CV (with an ATS score), a one-click bundle of every format, citations, and QR sharing.",
  },
];

// Export the onboarding tour component.
export default function OnboardingTour() {
  const { t } = useLang();
  // Hold the current step index; -1 means the tour is closed.
  const [step, setStep] = useState(-1);
  // Hold the target element's on-screen rectangle.
  const [rect, setRect] = useState(null);

  // The tour never auto-starts: it opens only when the user asks for it
  // (the sidebar link or a palette action). First visits land directly
  // on the content.

  // Re-run the tour on request (a custom event from the sidebar link).
  useEffect(() => {
    const Start = () => setStep(0);
    window.addEventListener("cv-tour-start", Start);
    return () => window.removeEventListener("cv-tour-start", Start);
  }, []);

  // Measure the current step's target on every step change and resize.
  useLayoutEffect(() => {
    if (step < 0 || step >= Steps.length) {
      setRect(null);
      return undefined;
    }
    const Measure = () => {
      const element = document.querySelector(Steps[step].Selector);
      if (element) {
        const box = element.getBoundingClientRect();
        setRect({ Height: box.height, Left: box.left, Top: box.top, Width: box.width });
      } else {
        setRect(null);
      }
    };
    Measure();
    window.addEventListener("resize", Measure);
    return () => window.removeEventListener("resize", Measure);
  }, [step]);

  // Close the tour, remembering the choice.
  const Finish = () => {
    window.localStorage.setItem("cv-tour-done", "1");
    setStep(-1);
  };

  // Render nothing while closed.
  if (step < 0) {
    return null;
  }
  const current = Steps[step];
  const last = step === Steps.length - 1;

  // Render the spotlight overlay and the step card.
  return (
    <div aria-label={t("App tour")} className="tour-layer" role="dialog">
      {/* The spotlight: a cut-out effect via a huge outline shadow. */}
      {rect ? (
        <div
            aria-hidden="true"
            className="tour-spot"
            style={{
              height: rect.Height,
              left: rect.Left,
              top: rect.Top,
              width: rect.Width,
            }}
        />
      ) : null}
      <div className="tour-card">
        <div className="tour-head">
          <strong>{t(current.Title)}</strong>
          <span className="tour-count">{step + 1} / {Steps.length}</span>
          <button aria-label={t("Skip the tour")} className="icon-btn" onClick={Finish} type="button">
            <FaTimes/>
          </button>
        </div>
        <p className="tour-body">{t(current.Body)}</p>
        <div className="tour-actions">
          <button
              className="word-preset-btn"
              disabled={step === 0}
              onClick={() => setStep((current2) => current2 - 1)}
              type="button"
          >
            <FaArrowLeft aria-hidden="true"/> {t("Back")}
          </button>
          <button
              className="btn-primary tour-next"
              onClick={() => (last ? Finish() : setStep((current2) => current2 + 1))}
              type="button"
          >
            {last ? "Done" : "Next"} <FaArrowRight aria-hidden="true"/>
          </button>
        </div>
      </div>
    </div>
  );
}
