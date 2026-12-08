// Command palette for the modern CV app (Ctrl/Cmd+K).
//
// A modern, fuzzy-searchable launcher over the whole CV: pages,
// publications, projects, certifications, awards, skills, and quick
// actions (toggle dark mode, copy the email, open the export center…).
// Results group by kind with an icon tile each; arrow keys move the
// selection, Enter runs it, Escape closes the palette.
import { useEffect, useMemo, useRef, useState } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import {
  FaAward,
  FaBolt,
  FaBookOpen,
  FaChalkboardTeacher,
  FaCode,
  FaFileAlt,
  FaFileExcel,
  FaGraduationCap,
  FaHandsHelping,
  FaMicrophoneAlt,
  FaSearch,
  FaTools,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import { SearchCorpus, SearchFuse } from "@/Data/SearchIndex";

// The icon tile per result type (the palette's visual language).
const TypeIcons = {
  Page: FaFileAlt,
  Publication: FaBookOpen,
  Project: FaCode,
  Certification: FaFileExcel,
  Award: FaAward,
  Skill: FaTools,
  Course: FaChalkboardTeacher,
  Talk: FaMicrophoneAlt,
  Experience: FaGraduationCap,
  Mentorship: FaHandsHelping,
  Action: FaBolt,
};

// The display order of the result groups.
const GroupOrder = [
  "Page",
  "Action",
  "Publication",
  "Project",
  "Course",
  "Certification",
  "Award",
  "Skill",
  "Experience",
  "Mentorship",
  "Talk",
];

// The group labels shown as section headings.
const GroupLabels = {
  Action: "Quick actions",
  Award: "Awards & honors",
  Certification: "Certifications",
  Course: "Courses & teaching",
  Experience: "Experience",
  Mentorship: "Mentorship",
  Page: "Pages",
  Project: "Projects, codes & datasets",
  Publication: "Publications & writing",
  Skill: "Skills & tools",
  Talk: "Talks & conferences",
};

// Resolve one group label through the shared translator (identity for English).
function TGroup(T, label) {
  return typeof T === "function" ? T(label) : label;
}

// Export the command palette component.
export default function CommandPalette({ Actions, OnClose, Open, T }) {
  // Lock the background page scroll while this overlay is open.
  UseScrollLock(Open);
  // Hold the query and the selected index.
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Build the flat result list, then group it by kind.
  const results = useMemo(() => {
    const trimmed = query.trim();
    let flat;
    if (!trimmed) {
      // Show pages first, then the quick actions, when nothing is typed.
      const pages = SearchCorpus.filter((item) => item.Type === "Page");
      flat = [...pages.slice(0, 7), ...Actions].slice(0, 12);
    } else {
      flat = SearchFuse.search(trimmed, { limit: 10 }).map((match) => match.item)
        .concat(Actions.filter((action) => action.Label.toLowerCase().includes(trimmed.toLowerCase())))
        .slice(0, 12);
    }
    // Order by kind, then keep the grouped structure flat for indexing.
    flat = [...flat].sort((a, b) => GroupOrder.indexOf(a.Type) - GroupOrder.indexOf(b.Type));
    // Attach the running group index so the renderer knows when a new
    // group begins.
    let lastType = null;
    let groupIndex = -1;
    return flat.map((item) => {
      if (item.Type !== lastType) {
        groupIndex += 1;
        lastType = item.Type;
      }
      return { ...item, GroupIndex: groupIndex };
    });
  }, [Actions, query]);

  // Reset the query and the selection whenever the palette opens.
  useEffect(() => {
    if (Open) {
      setQuery("");
      setSelected(0);
      // Focus the input on the next frame so the transition settles.
      window.requestAnimationFrame(() => inputRef.current && inputRef.current.focus());
    }
  }, [Open]);

  // Keep the highlighted result in view.
  useEffect(() => {
    const node = listRef.current && listRef.current.querySelector("[data-active='true']");
    if (node && node.scrollIntoView) {
      node.scrollIntoView({ block: "nearest" });
    }
  }, [selected, results]);

  // Run one result: navigate, or invoke an action.
  function Run(item) {
    OnClose();
    if (item.Run) {
      item.Run();
      return;
    }
    if (item.Route) {
      // A per-item anchor lands on the entry's own card, which centers
      // and flashes — the search-and-pick highlighting flow.
      navigate(item.Anchor ? item.Route + "#" + item.Anchor : item.Route);
    }
  }

  // Handle the palette's own keyboard interactions.
  function HandleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      OnClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((current) => (current + 1) % Math.max(results.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((current) => (current - 1 + Math.max(results.length, 1)) % Math.max(results.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[selected]) {
        Run(results[selected]);
      }
    }
  }

  // Render nothing while closed.
  if (!Open) {
    return null;
  }

  // Render the overlay, its input, the grouped results, and the footer.
  return (
    <div className="palette-scrim" onClick={OnClose} role="presentation">
      <div
          aria-label={T("Command palette")}
          className="palette-card"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={HandleKeyDown}
          role="dialog"
      >
        <div className="palette-input-row">
          <FaSearch aria-hidden="true" className="palette-icon"/>
          <input
              aria-label={T("Search the CV or run a command")}
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setSelected(0);
              }}
              placeholder={(T ? T("Search pages, publications, projects, or run an action…") : "Search pages, publications, projects, or run an action…")}
              ref={inputRef}
              spellCheck="false"
              type="text"
              value={query}
          />
          {query ? (
            <button
                aria-label={T("Clear the palette query")}
                className="palette-clear"
                onClick={() => {
                  setQuery("");
                  setSelected(0);
                  if (inputRef.current) {
                    inputRef.current.focus();
                  }
                }}
                type="button"
            >✕</button>
          ) : null}
          <kbd aria-hidden="true" className="palette-kbd">Esc</kbd>
        </div>
        {results.length ? (
          <ul aria-label={T("Results")} className="palette-list" ref={listRef} role="listbox">
            {results.map((item, index) => {
              const Icon = TypeIcons[item.Type] || FaBolt;
              // A group heading renders when this item starts a new group.
              const startsGroup = index === 0 || results[index - 1].GroupIndex !== item.GroupIndex;
              return (
                <li key={(item.Type || "") + (item.Label || "") + index}>
                  {startsGroup && GroupLabels[item.Type] ? (
                    <div aria-hidden="true" className="palette-group">{TGroup(T, GroupLabels[item.Type])}</div>
                  ) : null}
                  <div
                      aria-selected={index === selected}
                      className={"palette-item" + (index === selected ? " active" : "")}
                      data-active={index === selected}
                      onClick={() => Run(item)}
                      onMouseEnter={() => setSelected(index)}
                      role="option"
                      tabIndex={-1}
                  >
                    <span aria-hidden="true" className="palette-item-icon"><Icon/></span>
                    <span className="palette-item-main">
                      <span className="palette-item-label">{T(item.Label)}</span>
                      {item.Subtitle ? <span className="palette-item-sub">{T(item.Subtitle)}</span> : null}
                    </span>
                    {index === selected ? (
                      <kbd aria-hidden="true" className="palette-kbd palette-enter-kbd">↵</kbd>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="palette-empty">
            <FaSearch aria-hidden="true"/>
            <span>{T("No matches for")} “{query}” {T("try a different keyword.")}</span>
          </div>
        )}
        <div className="palette-footer">
          <span><kbd className="palette-kbd">↑</kbd><kbd className="palette-kbd">↓</kbd> {T("move")}</span>
          <span><kbd className="palette-kbd">↵</kbd> {T("open")}</span>
          <span><kbd className="palette-kbd">Esc</kbd> {T("close")}</span>
          <span className="palette-footer-hint">{results.length} {T("results")}</span>
        </div>
      </div>
    </div>
  );
}
