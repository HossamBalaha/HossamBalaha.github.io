// Per-page table of contents hook for the modern CV app.
//
// Ports the classic view's sticky TOC: after each route renders, the hook
// collects the page's section headings (h2/h3 elements that carry an id)
// and tracks the heading currently in view so the page TOC can highlight
// it while the visitor scrolls.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// Export the page TOC hook used by the PageToc component.
export function UsePageToc() {
  // Hold the collected headings and the active heading id.
  const [items, setItems] = useState([]);
  const [active, setActive] = useState("");
  const location = useLocation();

  // Recollect the headings whenever the route changes.
  useEffect(() => {
    // Reset first so a shorter page never keeps stale entries.
    setItems([]);
    setActive("");
    const root = document.querySelector(".app-content");
    if (!root) {
      return undefined;
    }
    // Collect the current headings into state.
    const collect = () => {
      const headings = Array.from(root.querySelectorAll("h2[id], h3[id]"));
      setItems(headings.map((heading) => {
        // Count badges (data-toc-skip) are decorative — a heading like
        // "Programming Languages <14>" must read as "Programming Languages",
        // never glue into "Programming Languages14".
        const clone = heading.cloneNode(true);
        clone.querySelectorAll("[data-toc-skip]").forEach((node) => node.remove());
        return { Id: heading.id, Text: (clone.textContent || "").replace(/\s+/g, " ").trim() };
      }));
      return headings;
    };
    // Wait a frame so lazily rendered pages have painted their headings.
    let observer = null;
    let mutationObserver = null;
    const frame = window.requestAnimationFrame(() => {
      collect();
      const watch = () => {
        // Skip the section highlighting when nothing is watchable yet.
        if (!("IntersectionObserver" in window) || !Array.from(root.querySelectorAll("h2[id], h3[id]")).length) {
          return;
        }
        if (observer) {
          observer.disconnect();
        }
        observer = new IntersectionObserver(
          (entries) => {
            // Highlight the topmost heading crossing into the band.
            const visible = entries.filter((entry) => entry.isIntersecting);
            if (visible.length) {
              setActive(visible[0].target.id);
            }
          },
          { rootMargin: "-12% 0px -72% 0px", threshold: 0 },
        );
        // Re-query the live headings so late-mounted sections are watched too.
        Array.from(root.querySelectorAll("h2[id], h3[id]"))
          .forEach((heading) => observer.observe(heading));
      };
      watch();
      // Lazy routes replace the page content after the first collect (the
      // first collect may see nothing but the loading skeleton), so watch
      // for mutations and re-collect (debounced to a frame) whenever the
      // routed content settles — set up even when no headings exist yet.
      if (!("MutationObserver" in window)) {
        return;
      }
      let queued = false;
      mutationObserver = new MutationObserver(() => {
        if (queued) {
          return;
        }
        queued = true;
        window.requestAnimationFrame(() => {
          queued = false;
          collect();
          watch();
        });
      });
      mutationObserver.observe(root, { childList: true, subtree: true });
    });
    // Disconnect by cancelling the frame and the observers.
    return () => {
      window.cancelAnimationFrame(frame);
      if (observer) {
        observer.disconnect();
      }
      if (mutationObserver) {
        mutationObserver.disconnect();
      }
    };
  }, [location.pathname, location.search]);

  // Expose the headings and the active id.
  return { Active: active, Items: items };
}
