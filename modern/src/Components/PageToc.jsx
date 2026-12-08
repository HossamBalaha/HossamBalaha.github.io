// Sticky per-page table of contents for the modern CV app.
//
// Ports the classic view's sticky TOC in a modern shape: a slim right-rail
// (desktop only) that lists the current page's sections and highlights
// the one in view. It hides itself on pages without sections.
import { UsePageToc } from "@/Hooks/UsePageToc";

// Smooth-scroll to a section heading without touching the hash route.
function JumpTo(event, id) {
  event.preventDefault();
  const node = document.getElementById(id);
  if (node) {
    node.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// The loading stand-in: while the routed page is still arriving, the rail
// reads as loading too — a title bar and section lines that match the
// skeleton language of the page body, never the previous page's list.
function TocSkeleton() {
  return (
    <nav aria-busy="true" aria-label="Loading" className="page-toc page-toc-skeleton" role="status">
      <div className="page-toc-title skeleton skeleton-line short"></div>
      <ul className="page-toc-list">
        <li className="page-toc-item"><span className="skeleton skeleton-line short"></span></li>
        <li className="page-toc-item"><span className="skeleton skeleton-line"></span></li>
        <li className="page-toc-item"><span className="skeleton skeleton-line short"></span></li>
        <li className="page-toc-item"><span className="skeleton skeleton-line"></span></li>
        <li className="page-toc-item"><span className="skeleton skeleton-line short"></span></li>
      </ul>
    </nav>
  );
}

// Export the page TOC component.
export default function PageToc({ busy = false, t }) {
  // Collect the headings of the current page.
  const { Active, Items } = UsePageToc();

  // While the page's content is still loading, skeletonize the whole rail.
  if (busy) {
    return <TocSkeleton/>;
  }

  // Hide the rail entirely on section-less pages.
  if (Items.length < 2) {
    return null;
  }

  // Render the rail with one link per section.
  return (
    <nav aria-label={t("On this page")} className="page-toc">
      <div className="page-toc-title">{t("On this page")}</div>
      <ul className="page-toc-list">
        {Items.map((item) => (
          <li className={"page-toc-item" + (item.Id === Active ? " active" : "")} key={item.Id}>
            <a href={"#" + item.Id} onClick={(event) => JumpTo(event, item.Id)}>{item.Text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// The mobile variant: the same section list as a collapsible panel that
// flows at the top of the content — the rail is desktop-only, so narrow
// screens get this instead. It collapses after a jump so it never crowds
// the reading view.
export function PageTocMobile({ busy = false, t }) {
  // Collect the headings of the current page.
  const { Active, Items } = UsePageToc();

  // While the page's content is still loading, skeletonize the panel too.
  if (busy) {
    return (
      <div aria-busy="true" className="page-toc-mobile page-toc-skeleton" role="status">
        <div className="skeleton skeleton-line short"></div>
      </div>
    );
  }

  // Hide on section-less pages.
  if (Items.length < 2) {
    return null;
  }

  // Render the collapsible panel.
  return (
    <details aria-label={t("On this page")} className="page-toc-mobile">
      <summary>
        {t("On this page")}
        <span aria-hidden="true" className="page-toc-mobile-count">{Items.length}</span>
      </summary>
      <ul className="page-toc-list">
        {Items.map((item) => (
          <li className={"page-toc-item" + (item.Id === Active ? " active" : "")} key={item.Id}>
            <a href={"#" + item.Id}
               onClick={(event) => {
                 JumpTo(event, item.Id);
                 // Collapse the panel after picking a section on mobile.
                 const panel = event.currentTarget.closest("details");
                 if (panel) {
                   panel.open = false;
                 }
               }}
            >{item.Text}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}
