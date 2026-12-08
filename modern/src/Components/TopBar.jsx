// The top bar: hamburger (mobile), page title, global search, the
// command palette trigger, the share button, the accessibility menu
// button, and the light/dark theme toggle.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaAdjust, FaBars, FaLanguage, FaMicrophone, FaMoon, FaPalette, FaSearch, FaShareAlt, FaSun, FaTerminal, FaTimes, FaUniversalAccess } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";

import { FindPageTitle } from "@/Components/FindPageTitle";
import { Languages } from "@/Data/LanguageIndex";

// Export the top bar component.
export default function TopBar({ language, onOpenA11y, onOpenDrawer, onOpenPalette, onOpenShare, onSetLanguage, onToggleTheme, t, theme }) {
  // Hold the live search box content.
  const [query, setQuery] = useState("");
  // Track whether the language picker popover is open, and where its
  // toggle button sits (the portal popover anchors to it).
  const [langOpen, setLangOpen] = useState(false);
  // Track the network connection for the offline chip. The offline
  // state still serves the precached app — the chip explains that.
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const GoOnline = () => setOnline(true);
    const GoOffline = () => setOnline(false);
    window.addEventListener("online", GoOnline);
    window.addEventListener("offline", GoOffline);
    return () => {
      window.removeEventListener("online", GoOnline);
      window.removeEventListener("offline", GoOffline);
    };
  }, []);
  const [langAnchor, setLangAnchor] = useState({ Top: 0, Right: 0 });
  const langButtonRef = useRef(null);
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const location = useLocation();
  const searchRef = useRef(null);

  // Focus the search box when the "/" shortcut asks for it.
  useEffect(() => {
    function FocusSearch() {
      if (searchRef.current) {
        searchRef.current.focus();
        searchRef.current.select();
      }
    }

    window.addEventListener("cv-focus-search", FocusSearch);
    return () => window.removeEventListener("cv-focus-search", FocusSearch);
  }, []);

  // Submit the query to the search page.
  function HandleSearch(event) {
    // Enter (or the form submit) navigates to the grouped results.
    if (event) {
      event.preventDefault();
    }
    const trimmed = query.trim();
    if (trimmed) {
      navigate("/search?q=" + encodeURIComponent(trimmed));
    }
  }

  // Render the bar with its zones.
  return (
    <header className="topbar">
      {/* Hamburger opens the drawer on mobile only. */}
      <button aria-label={t("Open navigation")} className="icon-button hamburger-button" onClick={onOpenDrawer} type="button">
        <FaBars aria-hidden="true"/>
      </button>

      {/* The current page title (hidden on mobile). */}
      <div className="topbar-page-title">{FindPageTitle(location.pathname)}</div>

      {/* The global search box. */}
      <form className="topbar-search" onSubmit={HandleSearch}>
        <FaSearch aria-hidden="true" className="search-icon"/>
        <input
            aria-label={t("Search the CV")}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Search the CV…  (press /)")}
            ref={searchRef}
            type="search"
            value={query}
        />
        {query ? (
          <button aria-label={t("Clear search")} className="search-clear" onClick={() => setQuery("")} type="button">
            <FaTimes aria-hidden="true"/>
          </button>
        ) : null}
        {"webkitSpeechRecognition" in window || "SpeechRecognition" in window ? (
          <button
              aria-label={t("Search by voice")}
              className={"voice-search-btn" + (listening ? " listening" : "")}
              onClick={(event) => {
                // Dictate the search query through the Web Speech API;
                // the transcript lands in the box and runs the search.
                event.preventDefault();
                const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (!Ctor) {
                  return;
                }
                const recognizer = new Ctor();
                recognizer.lang = document.documentElement.lang === "ar" ? "ar-EG" : document.documentElement.lang;
                recognizer.interimResults = false;
                recognizer.maxAlternatives = 1;
                recognizer.onstart = () => setListening(true);
                recognizer.onend = () => setListening(false);
                recognizer.onerror = () => setListening(false);
                recognizer.onresult = (event) => {
                  const said = event.results[0][0].transcript || "";
                  if (said) {
                    setQuery(said);
                    navigate("/search?q=" + encodeURIComponent(said));
                  }
                };
                recognizer.start();
              }}
              title={t("Search by voice")}
              type="button"
          >
            <FaMicrophone aria-hidden="true" size={12}/>
          </button>
        ) : null}
      </form>

      {/* The command palette trigger (desktop only). */}
      <button
          aria-label={t("Command palette (Ctrl+K)")}
          className="icon-button palette-button"
          onClick={onOpenPalette}
          title={t("Command palette (Ctrl+K)")}
          type="button"
      >
        <FaTerminal aria-hidden="true"/>
      </button>

      {/* The share button. */}
      <button
          aria-label={t("Share this CV")}
          className="icon-button"
          onClick={onOpenShare}
          title={t("Share & QR code")}
          type="button"
      >
        <FaShareAlt aria-hidden="true"/>
      </button>

      {/* The accessibility preferences menu. */}
      <button
          aria-label={t("Open accessibility and theme preferences")}
          className="icon-button"
          onClick={onOpenA11y}
          title={t("Accessibility & preferences")}
          type="button"
      >
        <FaUniversalAccess aria-hidden="true"/>
      </button>

      {/* The connection chip: appears only while offline (the cached
          app keeps working — the chip says so). */}
      {!online ? (
        <span className="offline-chip" title={t("The cached app is serving you offline.")}>
          <span aria-hidden="true" className="offline-dot"/> {t("Offline")}
        </span>
      ) : null}

      {/* The interface language picker (the localization scaffold). The
          popover renders through a portal anchored to the button so no
          stacking context — the sticky On-this-page panel included — can
          ever paint over it. */}
      <div className="lang-picker">
        <button
            aria-expanded={langOpen}
            aria-haspopup="true"
            aria-label={t("Choose the interface language")}
            className="icon-button lang-picker-btn"
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setLangAnchor({ Top: Math.round(rect.bottom + 8), Right: Math.round(window.innerWidth - rect.right) });
              setLangOpen((current) => !current);
            }}
            ref={langButtonRef}
            title={t("Interface language")}
            type="button"
        >
          <FaLanguage aria-hidden="true"/>
          <span aria-hidden="true" className="lang-picker-code">{(language || "en").toUpperCase()}</span>
        </button>
        {langOpen ? createPortal(
          <>
            <div aria-hidden="true" className="lang-scrim" onClick={() => setLangOpen(false)}/>
            <div
                aria-label="Choose the interface language"
                className="lang-pop"
                role="menu"
                style={{ right: langAnchor.Right + "px", top: langAnchor.Top + "px" }}
            >
              {Languages.map((entry) => (
                <button
                    aria-current={language === entry.Code}
                    className={"lang-option" + (language === entry.Code ? " active" : "")}
                    key={entry.Code}
                    onClick={() => {
                      onSetLanguage(entry.Code);
                      setLangOpen(false);
                    }}
                    role="menuitem"
                    type="button"
                >
                  <span className="lang-option-native">{entry.Native}</span>
                  <span className="lang-option-code">{entry.Code.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </>,
          document.body
        ) : null}
      </div>

      {/* The theme toggle: cycles auto → light → dark → auto; from a
          curated palette (paper, forest, midnight, nord) one click returns
          to auto. */}
      <button
          aria-label={t("Toggle dark mode")}
          className="icon-button"
          onClick={onToggleTheme}
          title={theme === "auto"
            ? t("Theme: auto (follows your system) — click for light")
            : theme === "light" ? t("Theme: light — click for dark")
            : theme === "dark" ? t("Theme: dark — click for auto")
            : t("Theme:") + " " + t(theme) + " — " + t("click for auto")}
          type="button"
      >
        {theme === "auto"
          ? <FaAdjust aria-hidden="true"/>
          : theme === "light" ? <FaSun aria-hidden="true"/>
          : theme === "dark" ? <FaMoon aria-hidden="true"/>
          : <FaPalette aria-hidden="true"/>}
      </button>
    </header>
  );
}
