// Application shell: the router plus the shared layout chrome.
//
// The app uses hash routing (#/publications) so deep links work on GitHub
// Pages without any 404 fallback, mirroring the repository's deployment
// strategy. The layout is a fixed sidebar on desktop that collapses into
// a drawer plus a bottom tab bar on mobile. Every page route is lazily
// code-split (except the overview, which paints first), and the shell
// mounts the global toolbox: command palette, accessibility menu, reading
// guide, back-to-top, share menu, page TOC, quick actions, and toasts.
import { Suspense, lazy, useCallback, useEffect, useRef, useMemo, useState } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";

import A11yMenu from "@/Components/A11yMenu";
import CalendlyModal from "@/Components/CalendlyModal";
import BackToTop from "@/Components/BackToTop";
import BottomTabs from "@/Components/BottomTabs";
import CommandPalette from "@/Components/CommandPalette";
import FabMenu from "@/Components/FabMenu";
import PageToc, { PageTocMobile } from "@/Components/PageToc";
import CiteThisPage from "@/Components/CiteThisPage";
import OnboardingTour from "@/Components/OnboardingTour";
import ReadingGuide from "@/Components/ReadingGuide";
import Seo from "@/Components/Seo";
import ShareMenu from "@/Components/ShareMenu";
import ShortcutsOverlay from "@/Components/ShortcutsOverlay";
import Sidebar from "@/Components/Sidebar";
import TopBar from "@/Components/TopBar";
import { UseKeyboardShortcuts } from "@/Hooks/UseKeyboardShortcuts";
import { UseLanguage } from "@/Hooks/UseLanguage";
import { UsePreferences } from "@/Hooks/UsePreferences";
import { UseSpeech } from "@/Hooks/UseSpeech";
import { FaCompress } from "react-icons/fa";
import OverviewPage from "@/Pages/OverviewPage";
import { toast, Toaster } from "sonner";
import { LanguageContext } from "@/Data/LanguageContext";
import SectionLinks from "@/Components/SectionLinks";
import { Profile } from "@/Data/DataIndex";
import Site from "@data/Site.json";

// The lazily loaded page routes.
const AwardsPage = lazy(() => import("@/Pages/AwardsPage"));
const BiographyPage = lazy(() => import("@/Pages/BiographyPage"));
const BooksPage = lazy(() => import("@/Pages/BooksPage"));
const CertificationsPage = lazy(() => import("@/Pages/CertificationsPage"));
const ContactPage = lazy(() => import("@/Pages/ContactPage"));
const ExperiencePage = lazy(() => import("@/Pages/ExperiencePage"));
const ExportPage = lazy(() => import("@/Pages/ExportPage"));
const NotFoundPage = lazy(() => import("@/Pages/NotFoundPage"));
const ProjectsPage = lazy(() => import("@/Pages/ProjectsPage"));
const PublicationsPage = lazy(() => import("@/Pages/PublicationsPage"));
const RankingsPage = lazy(() => import("@/Pages/RankingsPage"));
const AnalyticsPage = lazy(() => import("@/Pages/AnalyticsPage"));
const SearchPage = lazy(() => import("@/Pages/SearchPage"));
const AccessibilityPage = lazy(() => import("@/Pages/AccessibilityPage"));
const SkillsPage = lazy(() => import("@/Pages/SkillsPage"));
const TalksPage = lazy(() => import("@/Pages/TalksPage"));

// The fallback shown while a lazily loaded page arrives.
function PageFallback() {
  // Render the skeleton placeholder that mirrors a page's real shape:
  // a header, an intro line, and a grid of card tiles.
  return (
    <div aria-busy="true" className="page-skeleton" role="status">
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-line"></div>
      <div className="skeleton skeleton-line short"></div>
      <div className="skeleton skeleton-cards">
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
      </div>
      <div className="skeleton skeleton-block"></div>
    </div>
  );
}

// The inner shell lives inside the router so it can read the location.
function AppShell({ Prefs, Speech }) {
  // The interface language state (the EN/AR scaffold).
  const Lang = UseLanguage();

  // The PWA update bridge: the service worker signals a new version; one
  // click installs it and reloads into the fresh build.
  useEffect(() => {
    const OnUpdate = () => {
      toast("A new version is available.", {
        action: {
          label: "Reload",
          // The real activation path: updateSW promotes the waiting
          // worker (and reloads). Falls back to a plain reload only if
          // the callback is somehow missing.
          onClick: () => (typeof window.__updateSW === "function" ? window.__updateSW(true) : window.location.reload()),
        },
        duration: 12000,
      });
    };
    window.addEventListener("cv-update-ready", OnUpdate);
    return () => window.removeEventListener("cv-update-ready", OnUpdate);
  }, []);

  // Bridge window-level cv-toast events (raised by DOM-level tools like
  // the section copy-links) into the toast system.
  useEffect(() => {
    const OnToast = (event) => {
      const payload = event.detail || {};
      if (payload.Kind === "error") {
        toast.error(payload.Text || "Something went wrong.");
      } else {
        toast.success(payload.Text || "Done.");
      }
    };
    window.addEventListener("cv-toast", OnToast);
    return () => window.removeEventListener("cv-toast", OnToast);
  }, []);

  // Hold the browser's install prompt for the PWA (shows the sidebar's
  // install row only when the browser actually offers one).
  const [installEvent, setInstallEvent] = useState(null);
  useEffect(() => {
    const Capture = (event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    window.addEventListener("beforeinstallprompt", Capture);
    return () => window.removeEventListener("beforeinstallprompt", Capture);
  }, []);
  // Track whether the mobile navigation drawer is open.
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Track the global overlays: palette, a11y menu, shortcuts, share.
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Open the shortcuts overlay from the sidebar link, the same as the ? key.
  useEffect(() => {
    const Open = () => setShortcutsOpen(true);
    window.addEventListener("cv-open-shortcuts", Open);
    return () => window.removeEventListener("cv-open-shortcuts", Open);
  }, []);
  const [shareOpen, setShareOpen] = useState(false);
  // Track whether the Calendly scheduling modal is open.
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const location = useLocation();
  // Zen reading mode: hides the app chrome for distraction-free reading
  // (Z toggles, and the floating chip exits it).
  const [zen, setZen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("zen-mode", zen);
    return () => document.body.classList.remove("zen-mode");
  }, [zen]);
  useEffect(() => {
    const ToggleZen = () => setZen((current) => !current);
    window.addEventListener("cv-toggle-zen", ToggleZen);
    return () => window.removeEventListener("cv-toggle-zen", ToggleZen);
  }, []);
  // Pull the stable preference handlers out of the prefs object so the
  // hook dependency arrays below stay exact.
  const { AdjustFont, ToggleContrast, ToggleDyslexia, ToggleTheme } = Prefs;

  // Close the drawer and jump to the top after every navigation, and stop
  // any running read-aloud playback.
  const StopSpeech = Speech.Stop;
  useEffect(() => {
    setDrawerOpen(false);
    setA11yOpen(false);
    setPaletteOpen(false);
    setShareOpen(false);
    StopSpeech();
    window.scrollTo(0, 0);
  }, [StopSpeech, location.pathname, location.search]);

  // Mark the document so reveal animations only hide content when JS is
  // live (the prerendered snapshot stays fully visible without it).
  useEffect(() => {
    document.documentElement.classList.add("anim-ready");
  }, []);

  // Keep a ref to the latest action handler so the cv:action event bus
  // (dispatched by the toolbox tool cards) stays registered exactly
  // once while always closing over the current state and handlers.
  const actionRef = useRef(null);
  actionRef.current = (action) => {
    if (action === "theme") {
      ToggleTheme();
      toast.success(Lang.t("Theme toggled."));
    } else if (action === "contrast") {
      ToggleContrast();
      toast.success(Lang.t("High contrast toggled."));
    } else if (action === "dyslexia") {
      ToggleDyslexia();
      toast.success(Lang.t("Dyslexia-friendly font toggled."));
    } else if (action === "guide") {
      Prefs.ToggleGuide();
      toast.success(Lang.t("Reading guide toggled."));
    } else if (action === "motion") {
      Prefs.ToggleReduceMotion();
      toast.success(Lang.t("Reduce motion toggled."));
    } else if (action === "focus") {
      Prefs.ToggleFocusMode();
      toast.success(Lang.t("Focus mode toggled."));
    } else if (action === "speech") {
      Speech.ToggleSpeak();
    } else if (action === "a11y") {
      setA11yOpen(true);
    } else if (action === "palette") {
      setPaletteOpen(true);
    } else if (action === "shortcuts") {
      setShortcutsOpen(true);
    }
  };
  useEffect(() => {
    function OnCvAction(event) {
      actionRef.current(event.detail);
    }
    window.addEventListener("cv:action", OnCvAction);
    return () => window.removeEventListener("cv:action", OnCvAction);
  }, []);

  // Run a preference action with a small confirmation toast.
  const RunPrefAction = useCallback((label, action) => {
    action();
    toast.success(label);
  }, []);

  // The quick actions offered by the command palette.
  const paletteActions = useMemo(() => [
    {
      Label: "Toggle dark mode",
      Run: () => RunPrefAction("Dark mode toggled.", ToggleTheme),
      Subtitle: "Accessibility",
      Type: "Action",
    },
    {
      Label: "Toggle high contrast",
      Run: () => RunPrefAction("High-contrast mode toggled.", ToggleContrast),
      Subtitle: "Accessibility",
      Type: "Action",
    },
    {
      Label: "Share the CV (QR code)",
      Run: () => setShareOpen(true),
      Subtitle: "Sharing",
      Type: "Action",
    },
    {
      Label: "Open the Export Center",
      Run: () => {
        window.location.hash = "#/export";
      },
      Route: "/export",
      Subtitle: "Word, BibTeX, RIS, CSV",
      Type: "Action",
    },
    {
      Label: "Show keyboard shortcuts",
      Run: () => setShortcutsOpen(true),
      Subtitle: "Help",
      Type: "Action",
    },
  ], [RunPrefAction, ToggleContrast, ToggleTheme]);

  // Wire the global keyboard shortcuts to the shell's handlers.
  UseKeyboardShortcuts(useMemo(() => ({
    Contrast: () => RunPrefAction("High-contrast mode toggled.", ToggleContrast),
    Dark: () => RunPrefAction("Dark mode toggled.", ToggleTheme),
    Dyslexia: () => RunPrefAction("Dyslexia-friendly font toggled.", ToggleDyslexia),
    FocusSearch: () => window.dispatchEvent(new CustomEvent("cv-focus-search")),
    Font: (direction) => AdjustFont(direction),
    Palette: () => setPaletteOpen((current) => !current),
    Shortcuts: () => setShortcutsOpen((current) => !current),
    Speak: () => {
      const result = Speech.ToggleSpeak();
      if (result === "unsupported") {
        toast.error(Lang.t("Read-aloud is not supported in this browser."));
      }
    },
    Top: () => window.scrollTo({ behavior: "smooth", top: 0 }),
  }), [AdjustFont, Lang, RunPrefAction, Speech, ToggleContrast, ToggleDyslexia, ToggleTheme]));

  // The deep-link bridge: copied section links carry #section-id after
  // the route; land on that heading once the page has painted.
  useEffect(() => {
    const anchor = location.hash ? location.hash.replace(/^#/, "") : "";
    if (!anchor) {
      return;
    }
    const timer = window.setTimeout(() => {
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [location]);

  // Expose the shell with the routed pages and the global tools. The
  // single language instance also feeds every useLang consumer below.
  return (
    <LanguageContext.Provider value={Lang}>
      {zen ? (
        <button className="zen-exit" onClick={() => setZen(false)} type="button">
          {Lang.t("Exit zen mode (Z)")}
        </button>
      ) : null}

      {/* The print-only footer: position:fixed prints it on every page. */}
      <div aria-hidden="true" className="print-footer">
        <span>{Profile.Name}</span>
        <span>hmbala01@louisville.edu</span>
        <span>{Site.BaseUrl}</span>
      </div>
      <div className="app-shell">
        <SectionLinks/>
        <Sidebar drawerOpen={drawerOpen} onInstall={installEvent ? () => {
          installEvent.prompt();
          setInstallEvent(null);
        } : null} t={Lang.t}/>
      {/* The scrim closes the drawer on tap; visible on mobile only. */}
      <div
        aria-hidden="true"
        className={"drawer-scrim" + (drawerOpen ? " visible" : "")}
        onClick={() => setDrawerOpen(false)}
      />
      <TopBar
          onOpenA11y={() => setA11yOpen((current) => !current)}
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenShare={() => setShareOpen(true)}
          language={Lang.Language}
          onSetLanguage={Lang.SetLanguage}
          onToggleTheme={Prefs.ToggleTheme}
          t={Lang.t}
          theme={Prefs.ThemeMode}
      />
      <main className="app-main">
        <div className="app-content">
          {/* The mobile in-flow "On this page" panel (hidden on wide
              screens, where the right rail takes over). */}
          <PageTocMobile t={Lang.t}/>
          <Routes>
            <Route element={<OverviewPage />} path="/"/>
            <Route element={<Suspense fallback={<PageFallback/>}><BiographyPage/></Suspense>} path="/biography"/>
            <Route element={<Suspense fallback={<PageFallback/>}><SkillsPage/></Suspense>} path="/skills"/>
            <Route element={<Suspense fallback={<PageFallback/>}><PublicationsPage/></Suspense>} path="/publications"/>
            <Route element={<Suspense fallback={<PageFallback/>}><TalksPage/></Suspense>} path="/talks"/>
            <Route element={<Suspense fallback={<PageFallback/>}><BooksPage/></Suspense>} path="/books"/>
            <Route element={<Suspense fallback={<PageFallback/>}><ProjectsPage/></Suspense>} path="/projects"/>
            <Route element={<Suspense fallback={<PageFallback/>}><RankingsPage/></Suspense>} path="/rankings"/>
            <Route element={<Suspense fallback={<PageFallback/>}><AnalyticsPage/></Suspense>} path="/analytics"/>
            <Route element={<Suspense fallback={<PageFallback/>}><CertificationsPage/></Suspense>} path="/certifications"/>
            <Route element={<Suspense fallback={<PageFallback/>}><AwardsPage/></Suspense>} path="/awards"/>
            <Route element={<Suspense fallback={<PageFallback/>}><ExperiencePage/></Suspense>} path="/experience"/>
            <Route element={<Suspense fallback={<PageFallback/>}><ContactPage/></Suspense>} path="/contact"/>
            <Route element={<Suspense fallback={<PageFallback/>}><ExportPage/></Suspense>} path="/export"/>
            <Route element={<Suspense fallback={<PageFallback/>}><SearchPage/></Suspense>} path="/search"/>
            <Route element={<Suspense fallback={<PageFallback/>}><AccessibilityPage/></Suspense>} path="/accessibility"/>
            <Route element={<Suspense fallback={<PageFallback/>}><NotFoundPage/></Suspense>} path="*"/>
          </Routes>
          {/* The cite-this-page widget with per-page QR, on every page. */}
          <CiteThisPage t={Lang.t}/>
        </div>
        {/* The per-page section rail (desktop only). */}
        <PageToc t={Lang.t}/>
      </main>
      <BottomTabs onOpenDrawer={() => setDrawerOpen(true)}/>

      {/* The first-visit onboarding tour. */}
      <OnboardingTour/>

      {/* The focus-mode exit affordance: focus mode hides the
          sidebar and topbar, so a floating pill is the visible way
          back out without remembering the keyboard shortcut. */}
      {Prefs.FocusMode ? (
        <button
            aria-label={Lang.t("Exit focus mode")}
            className="focus-exit"
            onClick={() => Prefs.ToggleFocusMode()}
            title={Lang.t("Exit focus mode (Shift+F)")}
            type="button"
        >
          <FaCompress aria-hidden="true"/> {Lang.t("Exit focus mode")}
        </button>
      ) : null}

      {/* The global toolbox. */}
      <BackToTop/>
      <CalendlyModal OnClose={() => setScheduleOpen(false)} Open={scheduleOpen}/>
            <FabMenu OnSchedule={() => setScheduleOpen(true)} OnShare={() => setShareOpen(true)} Prefs={Prefs}/>
      <ReadingGuide Enabled={Prefs.Guide}/>
      <CommandPalette T={Lang.t} Actions={paletteActions} OnClose={() => setPaletteOpen(false)} Open={paletteOpen}/>
      <ShortcutsOverlay OnClose={() => setShortcutsOpen(false)} Open={shortcutsOpen}/>
      <ShareMenu OnClose={() => setShareOpen(false)} Open={shareOpen}/>
      <A11yMenu
          OnClose={() => setA11yOpen(false)}
          OnReset={() => {
            Prefs.ResetAll();
            toast.success(Lang.t("All preferences were reset."));
          }}
          OnShortcuts={() => {
            setA11yOpen(false);
            setShortcutsOpen(true);
          }}
          Open={a11yOpen}
          Prefs={Prefs}
          Speech={Speech}
      />
      </div>
    </LanguageContext.Provider>
  );
}

// Export the root application component.
export default function App() {
  // Hold the preferences and the speech controller for the whole shell.
  const prefs = UsePreferences();
  const speech = UseSpeech();

  // Reveal the app: the boot loader (index.html) covered the raw
  // prerendered snapshot while the shell booted; once React has mounted,
  // swap it out for the live app in the same frame.
  useEffect(() => {
    const root = document.getElementById("root");
    if (root) {
      root.style.visibility = "visible";
    }
    const loader = document.getElementById("boot-loader");
    if (loader) {
      loader.remove();
    }
  }, []);
  return (
    <HashRouter>
      <Seo Description="Ph.D. Candidate and Graduate Teaching Assistant in Bioengineering at the University of Louisville — AI researcher in medical imaging, deep learning, and explainable AI." Title="Online CV"/>
      <AppShell Prefs={prefs} Speech={speech}/>
      <Toaster position="bottom-right" richColors/>
    </HashRouter>
  );
}
