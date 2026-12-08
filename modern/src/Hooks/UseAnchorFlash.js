// The deep-link anchor flash: the shared hook behind the search-and-pick
// highlighting. When the route carries #<prefix>-<slug> for one of the
// page's entry prefixes (pub-, cert-, proj-, award-, exp-, edu-, talk-,
// book-, skills-), the page's prepare callback runs first (clear filters,
// switch tabs), then the target card centers and plays the same two-second
// focus flash the random paper picker uses.
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Flash a deep-linked entry card on the current page. Prefixes is a stable
// array of anchor prefixes this page owns; Prepare(anchor) optionally
// clears filters or switches tabs so the card is actually rendered.
export function UseAnchorFlash(Prefixes, Prepare) {
  // Read the router location so hash changes re-run the effect.
  const location = useLocation();
  // Keep the latest prepare callback without re-running the effect on
  // every render (the callback closes over the page's state setters).
  const prepareRef = useRef(Prepare);
  prepareRef.current = Prepare;

  // React only when the hash matches one of this page's prefixes.
  useEffect(() => {
    const anchor = location.hash ? location.hash.replace(/^#/, "") : "";
    const matched = Prefixes.some((prefix) => anchor.startsWith(prefix + "-"));
    if (!matched) {
      return undefined;
    }
    // Let the page make the target card visible (filters, tabs, view mode).
    if (prepareRef.current) {
      prepareRef.current(anchor);
    }
    // Center the card and play the flash once the re-render settles.
    const focusTimer = window.setTimeout(() => {
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.classList.add("surprise-flash");
        window.setTimeout(() => element.classList.remove("surprise-flash"), 2100);
      }
    }, 420);
    return () => window.clearTimeout(focusTimer);
  }, [location.hash, Prefixes]);
}
