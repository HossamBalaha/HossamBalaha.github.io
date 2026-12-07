// Application entry point: mounts the React app into the page shell.
import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";

import { registerSW } from "virtual:pwa-register";

import App from "@/App";
import "@/Styles/Global.css";
import "@/Styles/Tools.css";

// Mount the root component once the module graph is ready. The #root
// element may carry a build-time prerendered snapshot for crawlers and
// no-JS visitors; createRoot().render() replaces it with the live app.
// Register the offline service worker. A waiting update raises the
// cv-update-ready event; the app shell answers with a toast whose Reload
// button calls the real update callback (updateSW activates the waiting
// worker and reloads — a plain reload would leave it waiting forever,
// re-raising the toast on every load).
window.__updateSW = registerSW({
  immediate: true,
  onNeedRefresh: () => {
    // Raise the toast once per browser session — an ignored waiting
    // worker keeps calling onNeedRefresh on every load, and re-toasting
    // each time would read as "always showing". The next session (or
    // the next deploy) toasts again until the update is taken.
    if (window.sessionStorage.getItem("cv-update-toast")) {
      return;
    }
    try {
      window.sessionStorage.setItem("cv-update-toast", "1");
    } catch {
      // Storage is best-effort.
    }
    window.dispatchEvent(new CustomEvent("cv-update-ready"));
  },
  onOfflineReady: () => undefined,
  onRegisteredSW: () => undefined,
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <App/>
    </HelmetProvider>
  </React.StrictMode>,
);
