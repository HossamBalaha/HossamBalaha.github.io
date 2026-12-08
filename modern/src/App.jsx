// Application shell: the router plus the shared layout chrome.
//
// The app uses hash routing (#/publications) so deep links work on GitHub
// Pages without any 404 fallback, mirroring the repository's deployment
// strategy. The layout is a fixed sidebar on desktop that collapses into
// a drawer plus a bottom tab bar on mobile. Every page route is lazily
// code-split (except the overview, which paints first), and the shell
// mounts the global toolbox: command palette, accessibility menu, reading
// guide, back-to-top, share menu, page TOC, quick actions, and toasts.
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
import { IsPageReady, PreloadPage } from "@/Data/PageRegistry";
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

// The lazily loaded page routes (through the registry, so every route can
// be prefetched and its readiness tracked).
const AwardsPage = lazy(() => import("@/Pages/AwardsPage"));
const BiographyPage = lazy(() => import("@/Pages/BiographyPage"));
const BooksPage = lazy(() => import("@/Pages/BooksPage"));
const CertificationsPage = lazy(() => import("@/Pages/CertificationsPage"));
const ContactPage = lazy(() => import("@/Pages/ContactPage"));
const EditorialPage = lazy(() => import("@/Pages/EditorialPage"));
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

// The skeleton stand-in for the "Cite this page" card: while the routed
// page's chunk is still arriving, the whole content area must read as one
// loading page — the cite card cannot sit fully rendered under a skeleton
// page body, or the page looks half-loaded.
function CiteSkeleton() {
  return (
    <section aria-busy="true" className="cite-card cite-skeleton" role="status">
      <div className="cite-main">
        <span aria-hidden="true" className="skeleton skeleton-cite-icon"></span>
        <div className="cite-skeleton-lines">
          <div className="skeleton skeleton-line short"></div>
          <div className="skeleton skeleton-line"></div>
          <div className="skeleton skeleton-line"></div>
        </div>
      </div>
    </section>
  );
}

// The minimum time a route's skeleton stays on screen once shown: a
// sub-100ms skeleton is a flash, not a signal (the loading protocol's
// 300ms minimum display rule).
const SkeletonMinimumMs = 300;

// One route element: while the page's chunk is still arriving, the page
// skeleton shows as ordinary content (a Suspense fallback would be
// suppressed by the router's navigation transition); once the chunk is in,
// the page mounts. The load promise is cached in the registry, so the
// skeleton appears only on a route's first visit — later visits mount
// instantly, and prefetched routes skip the skeleton entirely.
//
// When a skeleton IS shown, it holds for the 300ms minimum and then
// reveals the page with a fade — and the shell only clears its busy flag
// once this route reports itself MOUNTED (PageMountedProbe below), so the
// page body, the cite card, and the TOC rail all swap from skeleton to
// real content in one single paint. There is no latched boolean to get
// stuck: the shell derives "busy" purely from (current pathname != last
// mounted pathname), and any render re-evaluates it.
function RouteShell({ OnMounted, Path, Page }) {
  // A prefetched route starts ready and skips the skeleton beat entirely;
  // an unloaded route starts in its skeleton phase and stamps the clock.
  const initiallyReady = IsPageReady(Path);
  const [ready, setReady] = useState(initiallyReady);
  const [showPage, setShowPage] = useState(initiallyReady);
  const skeletonStart = useRef(initiallyReady ? 0 : Date.now());

  // Load the chunk on first arrival (the promise is cached in the registry).
  useEffect(() => {
    let alive = true;
    if (!ready) {
      PreloadPage(Path).then(() => {
        if (alive) {
          setReady(true);
        }
      });
    }
    return () => {
      alive = false;
    };
  }, [Path, ready]);

  // Once the chunk is in, finish the skeleton's 300ms minimum before the
  // reveal (the fade-in plays on the mounted page itself).
  useEffect(() => {
    if (!ready || showPage) {
      return undefined;
    }
    const remaining = SkeletonMinimumMs - (Date.now() - skeletonStart.current);
    const timer = window.setTimeout(() => setShowPage(true), Math.max(0, remaining));
    return () => window.clearTimeout(timer);
  }, [ready, showPage]);

  // Stay on the skeleton until the chunk is in AND the minimum has held.
  if (!ready || !showPage) {
    return <PageFallback/>;
  }
  return (
    <div className="page-enter">
      <Suspense fallback={<PageFallback/>}>
        <PageMountedProbe OnMounted={OnMounted}/>
        <Page/>
      </Suspense>
    </div>
  );
}

// Reports the route as mounted in the same commit the page paints (a
// layout effect, before the browser paints) — the shell swaps its cite
// card and TOC rail from skeleton to real content in that same paint, so
// a fully rendered widget can never dangle under (or over) a skeleton.
function PageMountedProbe({ OnMounted }) {
  const location = useLocation();
  useLayoutEffect(() => {
    OnMounted(location.pathname);
  }, [OnMounted, location.pathname]);
  return null;
}

// The overview route is bundled eagerly (no chunk to wait for); the
// probe reports the route as mounted as soon as it renders, so navigating
// home from a lazy route clears the busy flag in the same commit.
function OverviewRoute({ OnMounted }) {
  return (
    <>
      <PageMountedProbe OnMounted={OnMounted}/>
      <OverviewPage/>
    </>
  );
}

// The inner shell lives inside the router so it can read the location.
function AppShell({ Prefs, Speech }) {
  // The interface language state (the EN/AR scaffold).
  const Lang = UseLanguage();
  // Track which route's page has fully MOUNTED. The whole content area —
  // page body, "Cite this page" card, and the TOC rail — reads as one
  // loading page until then: no fully rendered widget may sit under (or
  // over) a skeleton, and no skeleton may linger after the page is real.
  //
  // This is derived, not latched: `busy` is computed on every render from
  // (current pathname != last mounted pathname), so it can never get stuck
  // — any state change re-evaluates it, and the probe reports the mount in
  // the page's own pre-paint commit so the swap is a single visible frame.
  const location = useLocation();
  // Nothing is mounted before the first paint: a deep link boots straight
  // into the full-page skeleton (page body, cite card, and rail), and the
  // eager overview clears the flag in its own pre-paint commit.
  const [mountedPath, setMountedPath] = useState("");
  const busy = location.pathname !== "/" && mountedPath !== location.pathname;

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
              screens, where the right rail takes over). It skeletons with
              the page too, so no stale section list outlives the swap. */}
          <PageTocMobile busy={busy} t={Lang.t}/>
          <Routes>
            <Route element={<OverviewRoute OnMounted={setMountedPath}/>} path="/"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={BiographyPage} Path="/biography"/>} path="/biography"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={SkillsPage} Path="/skills"/>} path="/skills"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={PublicationsPage} Path="/publications"/>} path="/publications"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={TalksPage} Path="/talks"/>} path="/talks"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={BooksPage} Path="/books"/>} path="/books"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={ProjectsPage} Path="/projects"/>} path="/projects"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={RankingsPage} Path="/rankings"/>} path="/rankings"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={EditorialPage} Path="/editorial"/>} path="/editorial"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={AnalyticsPage} Path="/analytics"/>} path="/analytics"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={CertificationsPage} Path="/certifications"/>} path="/certifications"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={AwardsPage} Path="/awards"/>} path="/awards"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={ExperiencePage} Path="/experience"/>} path="/experience"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={ContactPage} Path="/contact"/>} path="/contact"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={ExportPage} Path="/export"/>} path="/export"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={SearchPage} Path="/search"/>} path="/search"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={AccessibilityPage} Path="/accessibility"/>} path="/accessibility"/>
            <Route element={<RouteShell OnMounted={setMountedPath} Page={NotFoundPage} Path="*"/>} path="*"/>
          </Routes>
          {/* The cite-this-page widget with per-page QR, on every page. It
              swaps with its skeleton in the SAME paint as the page body
              (the busy flag clears in the page's own pre-paint commit), so
              the whole page reads as one skeleton while loading and one
              real page after — never a mix of the two. */}
          {busy ? <CiteSkeleton/> : <CiteThisPage t={Lang.t}/>}
        </div>
        {/* The per-page section rail (desktop only). It skeletons with the
            page too, so the old page's section list never lingers beside a
            loading body. */}
        <PageToc busy={busy} t={Lang.t}/>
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
