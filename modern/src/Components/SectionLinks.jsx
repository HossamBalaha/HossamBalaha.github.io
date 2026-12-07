// Per-section copy-link buttons: every section heading (h2 with an id)
// gains a small link button that copies the page URL with that section's
// anchor — sharing a deep link to any section. DOM-level, like the page
// TOC: pages render lazily, so a mutation observer watches the content
// area and decorates each heading as it appears.
import { useEffect } from "react";

// Export the section-links decorator component.
export default function SectionLinks() {
  useEffect(() => {
    const root = document.querySelector(".app-content");
    if (!root) {
      return undefined;
    }

    // Copy one section deep link and confirm it with a toast event.
    const CopyLink = (id) => {
      const url = window.location.origin + window.location.pathname + window.location.search + "#" + id;
      navigator.clipboard.writeText(url).then(() => {
        window.dispatchEvent(new CustomEvent("cv-toast", { detail: { Kind: "success", Text: "Section link copied: #" + id } }));
      }).catch(() => {
        window.dispatchEvent(new CustomEvent("cv-toast", { detail: { Kind: "error", Text: "The clipboard is unavailable." } }));
      });
    };

    // Decorate one heading (idempotent).
    const Decorate = (heading) => {
      if (!heading.id || heading.querySelector(".section-copy-link")) {
        return;
      }
      const button = document.createElement("button");
      button.setAttribute("aria-label", "Copy link to this section");
      // data-toc-skip keeps the link glyph out of the page TOC labels.
      button.setAttribute("data-toc-skip", "true");
      button.className = "section-copy-link";
      button.title = "Copy link to this section";
      button.type = "button";
      button.innerHTML = "&#128279;";
      button.addEventListener("click", () => CopyLink(heading.id));
      heading.appendChild(button);
    };

    // Decorate whatever already rendered.
    root.querySelectorAll("h2.result-group-label[id]").forEach(Decorate);

    // Watch for lazily rendered sections.
    const observer = new MutationObserver(() => {
      root.querySelectorAll("h2.result-group-label[id]").forEach(Decorate);
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // The decorator renders nothing itself.
  return null;
}
