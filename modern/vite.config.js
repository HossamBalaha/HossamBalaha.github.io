// Vite configuration for the modern CV app.
//
// The app is served from the modern/ sub-path of the CV site (the classic
// view stays at the site root). VITE_BASE overrides the base path when a
// different deployment root is needed, mirroring the repository's deploy
// workflow. The shared CV data files under ../data are the single source
// of truth, exposed as the "@data" import alias.
//
// vite-plugin-pwa ships a web manifest and an offline service worker for
// the modern app (scoped to /modern/ — the classic view keeps its own
// root-level service worker), so the CV is installable and works offline.
import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Resolve the project directory from this module's location.
const projectDir = path.dirname(fileURLToPath(import.meta.url));

// Export the resolved Vite configuration.
export default defineConfig({
  // The app lives at /modern/ on the deployed site.
  base: process.env.VITE_BASE || "/modern/",
  plugins: [
    react(),
    VitePWA({
      // Prompt mode: the new service worker waits for an explicit reload
      // (Main.jsx raises the cv-update-ready toast with the button),
      // so a deploy never swaps content mid-reading.
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["favicon.ico", "avatar.jpg"],
      manifest: {
        name: "Hossam Magdy Balaha — Modern CV",
        short_name: "HMB CV",
        description: "The modern app of the online CV of Hossam Magdy Balaha — AI researcher, medical imaging, and full-stack engineer.",
        start_url: ".",
        scope: ".",
        display: "standalone",
        background_color: "#f4f7fa",
        theme_color: "#0f766e",
        lang: "en",
        categories: ["education", "productivity", "business"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Precache the app shell plus the profile photo; runtime requests
        // (the GitHub stats API) stay network-only and never block offline.
        globPatterns: ["**/*.{js,css,html,ico,png,jpg,svg,webmanifest}"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: "index.html",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(projectDir, "./src"),
      "@data": path.resolve(projectDir, "../data"),
    },
  },
  build: {
    // The build lands inside the classic build's dist/ tree so that one
    // artifact (dist/) carries both views.
    outDir: path.resolve(projectDir, "../dist/modern"),
    emptyOutDir: true,
    // Split the big vendor trees into their own long-lived chunks: the
    // react runtime, the charting library, and the icon set each change
    // on their own cadence, and no single chunk crosses 500 kB.
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vite 8 (rolldown) takes a function; the module id decides the
          // chunk. The trailing slash keeps react-icons out of react-vendor.
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/") || id.includes("node_modules/react-router-dom/")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/recharts/")) {
            return "chart-vendor";
          }
          if (id.includes("node_modules/react-icons/")) {
            return "icon-vendor";
          }
          return undefined;
        },
      },
    },
  },
});
