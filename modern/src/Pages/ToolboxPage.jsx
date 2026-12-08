// The Toolbox page: a catalog of every tool in the modern CV app.
//
// Every card here either triggers its tool directly or links to a
// distinct destination — the link-farm groups that just repeated the
// export and rankings pages were removed as redundant.
import { useMemo, useState } from "react";
import {
  FaAddressBook,
  FaArrowUp,
  FaBookOpen,
  FaChartLine,
  FaCode,
  FaCompress,
  FaCopy,
  FaDice,
  FaDownload,
  FaEnvelope,
  FaEnvelopeOpenText,
  FaExpand,
  FaEye,
  FaFileAlt,
  FaFileCode,
  FaFileCsv,
  FaFileWord,
  FaFilter,
  FaKeyboard,
  FaLayerGroup,
  FaListUl,
  FaMarkdown,
  FaMicrophone,
  FaMobileAlt,
  FaMoon,
  FaPalette,
  FaPrint,
  FaQrcode,
  FaQuoteRight,
  FaRandom,
  FaSearch,
  FaSignal,
  FaSortAmountDown,
  FaTable,
  FaTasks,
  FaTextHeight,
  FaTimes,
  FaTools,
  FaUniversalAccess,
  FaWifi,
} from "react-icons/fa";
import { Link } from "react-router-dom";

import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";

import { useLang } from "@/Data/LanguageContext";

// The full tool catalog: name, one-line description, route, and icon.
const ToolCatalog = [
  // --- Downloads & exports ---

  // --- Research analytics ---

  // --- Accessibility & reading ---
  { Name: "Dark mode", Desc: "Persisted toggle that respects the system preference", Route: "/", Icon: FaMoon, Group: "Accessibility & Reading" , Action: "theme"},
  { Name: "High contrast mode", Desc: "WCAG-strong palette in both light and dark", Route: "/", Icon: FaEye, Group: "Accessibility & Reading" , Action: "contrast"},
  { Name: "Text size control", Desc: "Seven-step text scaling across the whole document", Route: "/", Icon: FaTextHeight, Group: "Accessibility & Reading" , Action: "a11y"},
  { Name: "Dyslexia-friendly font", Desc: "Wider letter and word spacing typography", Route: "/", Icon: FaPalette, Group: "Accessibility & Reading" , Action: "dyslexia"},
  { Name: "Reading guide", Desc: "A highlight line that tracks the pointer while reading", Route: "/", Icon: FaTimes, Group: "Accessibility & Reading" , Action: "guide"},
  { Name: "Read aloud (TTS)", Desc: "Any page spoken through the Web Speech API", Route: "/", Icon: FaMicrophone, Group: "Accessibility & Reading" , Action: "speech"},
  { Name: "Reduce motion", Desc: "Kills every animation globally in one switch", Route: "/", Icon: FaSignal, Group: "Accessibility & Reading" , Action: "motion"},
  { Name: "Focus mode", Desc: "Distraction-free reading with the app chrome hidden", Route: "/", Icon: FaCompress, Group: "Accessibility & Reading" , Action: "focus"},
  { Name: "Keyboard shortcuts", Desc: "Full keyboard control with the classic view's bindings", Route: "/", Icon: FaKeyboard, Group: "Accessibility & Reading" , Action: "shortcuts"},
  { Name: "Shortcuts help overlay", Desc: "Press ? for the in-app cheat sheet", Route: "/", Icon: FaUniversalAccess, Group: "Accessibility & Reading" , Action: "shortcuts"},

  // --- Search & navigation ---
  { Name: "Command palette", Desc: "Ctrl/Cmd+K fuzzy launcher over everything, plus actions", Route: "/", Icon: FaTools, Group: "Search & Navigation" , Action: "palette"},
  { Name: "Fuzzy search page", Desc: "Typo-tolerant search grouped by type across every dataset", Route: "/search", Icon: FaSearch, Group: "Search & Navigation" },
  { Name: "Global search box", Desc: "The top bar search with the / shortcut", Route: "/", Icon: FaSearch, Group: "Search & Navigation" },
  { Name: "Publications data table", Desc: "Sortable, filterable, paginated table view of every list", Route: "/publications", Icon: FaTable, Group: "Search & Navigation" },
  { Name: "Per-row BibTeX copy", Desc: "Copy one citation without leaving the table", Route: "/publications", Icon: FaCopy, Group: "Search & Navigation" },
  { Name: "Filtered CSV export", Desc: "Export exactly the filtered table rows to CSV", Route: "/publications", Icon: FaFileCsv, Group: "Search & Navigation" },
  { Name: "Per-page section rail", Desc: "The sticky on-this-page map with active tracking", Route: "/experience", Icon: FaListUl, Group: "Search & Navigation" },
  { Name: "Keyword & year filters", Desc: "Per-page filters with live counts", Route: "/publications", Icon: FaFilter, Group: "Search & Navigation" },
  { Name: "Skills category filters", Desc: "Search and jump between the toolbox categories", Route: "/skills", Icon: FaFilter, Group: "Search & Navigation" },
  { Name: "Scroll progress bar", Desc: "The gradient strip showing reading position", Route: "/", Icon: FaChartLine, Group: "Search & Navigation" },
  { Name: "Back to top", Desc: "Smooth jump with the B shortcut and the floating button", Route: "/", Icon: FaArrowUp, Group: "Search & Navigation" },

  // --- Sharing & contact ---
  { Name: "QR code generator", Desc: "A scannable code for the live CV, rendered client-side", Route: "/", Icon: FaQrcode, Group: "Sharing & Contact" },
  { Name: "QR PNG download", Desc: "The QR code as a print-ready 3× PNG", Route: "/", Icon: FaDownload, Group: "Sharing & Contact" },
  { Name: "Copy CV link", Desc: "The live address copied with one click", Route: "/", Icon: FaCopy, Group: "Sharing & Contact" },
  { Name: "Copy email", Desc: "The primary contact address with one click", Route: "/", Icon: FaEnvelope, Group: "Sharing & Contact" },
  { Name: "Social sharing", Desc: "One-tap LinkedIn, X, WhatsApp, and email shares", Route: "/", Icon: FaEnvelope, Group: "Sharing & Contact" },
  { Name: "Native share sheet", Desc: "The platform share dialog where available", Route: "/", Icon: FaRandom, Group: "Sharing & Contact" },
  { Name: "Email composer", Desc: "Templates for collaboration, reviews, and student inquiries", Route: "/export", Icon: FaEnvelope, Group: "Sharing & Contact" },
  { Name: "Embed badges", Desc: "Live citation-stat badge snippets for READMEs", Route: "/export", Icon: FaCode, Group: "Sharing & Contact" },
  { Name: "Avatar lightbox", Desc: "The full-portrait view with keyboard control", Route: "/", Icon: FaExpand, Group: "Sharing & Contact" },

  // --- Platform ---
  { Name: "Offline PWA", Desc: "Installable app with an offline service worker", Route: "/", Icon: FaWifi, Group: "Platform" },
  { Name: "Live GitHub badges", Desc: "Star and fork counts on the project cards, cached 24h", Route: "/projects", Icon: FaSignal, Group: "Platform" },
  { Name: "Scroll reveal", Desc: "Content fades in as it enters the viewport", Route: "/", Icon: FaEye, Group: "Platform" },
  { Name: "Mobile bottom tabs", Desc: "The primary pages pinned under the thumb", Route: "/", Icon: FaMobileAlt, Group: "Platform" },
  { Name: "Persisted preferences", Desc: "Every setting saved per device and restored on load", Route: "/", Icon: FaTasks, Group: "Platform" },
  { Name: "SEO snapshot", Desc: "A build-time crawlable CV for search engines", Route: "/", Icon: FaSearch, Group: "Platform" },
];

// Export the Toolbox page component.
export default function ToolboxPage() {
  const { t } = useLang();
  // Hold the keyword filter and the active category filter.
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");

  // Derive the category list and the filtered tools.
  const { groups, total } = useMemo(() => {
    const categories = Array.from(new Set(ToolCatalog.map((tool) => tool.Group)));
    const needle = query.trim().toLowerCase();
    const filtered = ToolCatalog.filter((tool) =>
      (!needle || (tool.Name + " " + tool.Desc).toLowerCase().includes(needle)) &&
      (active === "All" || tool.Group === active));
    return { groups: categories.map((category) => ({
      Category: category,
      Tools: filtered.filter((tool) => tool.Group === category),
    })).filter((group) => group.Tools.length > 0), total: ToolCatalog.length };
  }, [active, query]);

  // Render the hub with its filter bar and the grouped tool cards.
  return (
    <div>
      <Seo
          Description={"The complete toolbox of the modern CV app: " + total + " tools across downloads, research analytics, accessibility, search, sharing, and the offline platform."}
          Title="Toolbox"
      />
      <PageHeader
          Subtitle={total + " tools across downloads, analytics, accessibility, search, sharing, and the platform — every one a click away."}
          Title="Toolbox"
      />

      {/* The keyword filter and the category quick-filters. */}
      <div className="filter-bar">
        <input
            aria-label={t("Filter by keyword…")}
            className="filter-input"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Filter tools…")}
            type="search"
            value={query}
        />
        <span className="filter-count">{groups.reduce((sum, group) => sum + group.Tools.length, 0)} of {total} tools</span>
      </div>
      <div aria-label="Filter by category" className="chip-row" role="group">
        {["All", ...Array.from(new Set(ToolCatalog.map((tool) => tool.Group)))].map((name) => (
          <button
              aria-pressed={active === name}
              className={"chip" + (active === name ? " active" : "")}
              key={name}
              onClick={() => setActive(name)}
              type="button"
          >
            {name}
          </button>
        ))}
      </div>

      {/* The grouped tool cards. */}
      {groups.map((group, index) => (
        <Reveal delay={Math.min(index, 5) * 45} key={group.Category}>
          <section className="toolbox-group">
            <h2 className="result-group-label">{t(group.Category)} ({group.Tools.length})</h2>
            <div className="toolbox-grid">
              {group.Tools.map((tool) => (
                tool.Action ? (
                  <button
                      className="card toolbox-card"
                      key={tool.Name}
                      onClick={() => window.dispatchEvent(new CustomEvent("cv:action", { detail: tool.Action }))}
                      type="button"
                  >
                    <span className="toolbox-icon"><tool.Icon aria-hidden="true"/></span>
                    <span className="toolbox-name">{t(tool.Name)}</span>
                    <span className="toolbox-desc">{t(tool.Desc)}</span>
                  </button>
                ) : (
                  <Link className="card toolbox-card" key={tool.Name} to={tool.Route}>
                    <span className="toolbox-icon"><tool.Icon aria-hidden="true"/></span>
                    <span className="toolbox-name">{t(tool.Name)}</span>
                    <span className="toolbox-desc">{t(tool.Desc)}</span>
                  </Link>
                )
              ))}
            </div>
          </section>
        </Reveal>
      ))}

      {/* Empty state. */}
      {groups.length === 0 ? (
        <div className="search-empty">No tools match “{query}”. Try “Word”, “chart”, or “QR”.</div>
      ) : null}
    </div>
  );
}
