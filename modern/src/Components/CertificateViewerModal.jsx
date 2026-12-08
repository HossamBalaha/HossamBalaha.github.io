// The certificate viewer: a modal that opens any certificate from the CV
// data — PDF, JPG, JPEG, PNG, or WEBP — and shows it inline with a full
// action bar: download the original file, open it in a new tab, copy the
// direct link, and print it. Images get zoom controls; PDFs render in the
// browser's native viewer embedded in the modal.
//
// Same-origin files are fetched as BLOBS and mounted through object URLs:
// an <iframe> (or <img>) load is a navigation request, and a stale service
// worker's SPA fallback (serve index.html for every navigation) would
// otherwise render THE WHOLE CV APP inside the modal instead of the file.
// A blob URL never passes through the service worker, so the bytes the
// viewer shows are always the file's own bytes. The fetch doubles as the
// preflight: a 404 or an HTML answer (a stale shell, an error page) shows
// the viewer's "not available" state instead of a fake document.
import { useEffect, useState } from "react";
import {
  FaCopy,
  FaDownload,
  FaExternalLinkAlt,
  FaFile,
  FaFileImage,
  FaFilePdf,
  FaMinus,
  FaPlus,
  FaPrint,
  FaRedoAlt,
  FaTimes,
} from "react-icons/fa";
import { toast } from "sonner";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { CopyToClipboard } from "@/Utils/Exports";
import { DownloadUrlAsFile, SafeDecodeName } from "@/Components/FileActions";

import { useLang } from "@/Data/LanguageContext";

// Resolve a certificate URL from the shared data files into one the modern
// app can fetch: absolute URLs pass through untouched, while the classic
// view's "assets/..." paths resolve against the app's own copy (the app
// ships its own public/assets/certifications mirror).
export function ResolveCertificateUrl(url) {
  const value = String(url || "");
  // Absolute links (http/https/data) need no rewriting.
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }
  // Classic-rooted paths ("assets/certifications/…") resolve against the
  // app's own public mirror; strip any leading "../" first so the path
  // works in every deployment shape.
  return value.replace(/^\.\.\//, "");
}

// Detect the certificate kind from its URL extension.
export function CertificateKind(url) {
  const clean = String(url || "").split("?")[0].toLowerCase();
  if (clean.endsWith(".pdf")) {
    return "pdf";
  }
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg") || clean.endsWith(".png") || clean.endsWith(".webp") || clean.endsWith(".gif")) {
    return "image";
  }
  return "other";
}

// Derive a friendly download file name from the URL path.
export function CertificateFileName(url) {
  const clean = SafeDecodeName(String(url || "").split("?")[0].replace(/\\/g, "/"));
  return clean.substring(clean.lastIndexOf("/") + 1) || "Certificate";
}

// The MIME type the blob should carry per file kind, so the iframe always
// triggers the right embedded viewer.
function KindMime(kind) {
  if (kind === "pdf") {
    return "application/pdf";
  }
  if (kind === "image") {
    return "image/*";
  }
  return "application/octet-stream";
}

// Whether a URL is same-origin enough to fetch as a blob (relative paths
// and same-origin absolutes; data: URLs pass through untouched).
function IsLocalFetchableUrl(url) {
  if (url.startsWith("data:")) {
    return false;
  }
  if (/^\/\//i.test(url)) {
    return false;
  }
  if (/^https?:\/\//i.test(url)) {
    try {
      return new URL(url, window.location.href).origin === window.location.origin;
    } catch {
      return false;
    }
  }
  return true;
}

// The kind icon used in the modal header.
function KindIcon({ kind }) {
  if (kind === "pdf") {
    return <FaFilePdf aria-hidden="true" className="cert-viewer-kind-icon"/>;
  }
  if (kind === "image") {
    return <FaFileImage aria-hidden="true" className="cert-viewer-kind-icon"/>;
  }
  return <FaFile aria-hidden="true" className="cert-viewer-kind-icon"/>;
}

// Export the certificate viewer modal component. The Certificate prop is
// { Title, Issuer, Url, Meta } or null when closed.
export default function CertificateViewerModal({ Certificate, OnClose }) {
  // Lock the background page scroll while this overlay is open.
  UseScrollLock(!!Certificate);
  const { t } = useLang();
  // Hold the image zoom scale for image certificates.
  const [zoom, setZoom] = useState(1);
  // Hold the load state of the embedded document.
  const [ready, setReady] = useState(false);
  // Hold the failure state when the file cannot be embedded.
  const [failed, setFailed] = useState(false);
  // Hold the preflight state while the file's bytes are being verified.
  const [checking, setChecking] = useState(false);
  // Hold the blob object URL that serves the file's real bytes (bypassing
  // any service-worker navigation fallback).
  const [blobUrl, setBlobUrl] = useState("");

  // Reset the transient state whenever a new certificate opens, then load
  // the file: a same-origin file is fetched and re-served as a blob (the
  // frame then truly shows the file, not an SPA fallback page); a
  // cross-origin file is embedded directly (a service worker cannot
  // intercept cross-origin navigations anyway).
  useEffect(() => {
    const url = Certificate ? ResolveCertificateUrl(Certificate.Url) : "";
    const kind = CertificateKind(url);
    setZoom(1);
    setReady(kind === "other");
    setFailed(false);
    setChecking(false);
    setBlobUrl("");
    if (!Certificate || kind === "other" || !url) {
      return undefined;
    }
    let alive = true;
    let objectUrl = "";
    // Non-embeddable-by-fetch files (cross-origin) embed directly.
    if (!IsLocalFetchableUrl(url)) {
      return undefined;
    }
    // The blob load: fetch the real bytes, verify they are not an HTML
    // shell (a 404 page or the app itself), and hand the frame an object
    // URL no service worker can rewrite.
    setChecking(true);
    fetch(url)
      .then((response) => {
        if (!alive) {
          return null;
        }
        const type = String(response.headers.get("content-type") || "").toLowerCase();
        if (!response.ok || type.includes("text/html")) {
          throw new Error("Not a real file response.");
        }
        return response.blob();
      })
      .then((blob) => {
        if (!alive || !blob) {
          return;
        }
        // Re-type the blob so the embedded viewer always engages (some
        // servers answer PDFs with a generic octet-stream type).
        const typed = blob.type && !blob.type.includes("text/html") ? blob : new Blob([blob], { type: KindMime(kind) });
        objectUrl = URL.createObjectURL(typed);
        setBlobUrl(objectUrl);
        setChecking(false);
      })
      .catch(() => {
        if (!alive) {
          return;
        }
        // The blob path failed (offline, CORS-shaped setup, or the URL
        // answers with a page): show the explicit not-available state
        // rather than ever embedding the app shell by accident.
        setChecking(false);
        setFailed(true);
      });
    return () => {
      alive = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [Certificate]);

  // Close on the Escape key while open.
  useEffect(() => {
    if (!Certificate) {
      return undefined;
    }
    function OnKeyDown(event) {
      if (event.key === "Escape") {
        OnClose();
      }
    }
    document.addEventListener("keydown", OnKeyDown);
    return () => document.removeEventListener("keydown", OnKeyDown);
  }, [Certificate, OnClose]);

  // Render nothing when no certificate is selected.
  if (!Certificate) {
    return null;
  }

  // Resolve the display data for the current certificate.
  const url = ResolveCertificateUrl(Certificate.Url);
  const kind = CertificateKind(url);
  const fileName = CertificateFileName(url);
  // The URL the frame actually embeds: the blob when available, the raw
  // URL only for cross-origin files.
  const embedUrl = blobUrl || url;

  // Download the certificate file through a blob so the file name is kept.
  async function DownloadCertificate() {
    const ok = await DownloadUrlAsFile(url, fileName);
    if (ok) {
      toast.success(t("Certificate downloaded.") + " (" + fileName + ")");
    } else {
      toast.error(t("The direct download failed — opened in a new tab instead."));
    }
  }

  // Copy the certificate's full URL to the clipboard.
  async function CopyCertificateLink() {
    // Build the absolute URL so the copied link works anywhere.
    const absolute = new URL(url, window.location.href).href;
    const ok = await CopyToClipboard(absolute);
    toast[ok ? "success" : "error"](ok ? t("Certificate link copied.") : t("Could not copy the link."));
  }

  // Print the certificate through its own window (the embedded browser
  // viewer carries the print command for PDFs; images print directly).
  function PrintCertificate() {
    window.open(embedUrl, "_blank", "noopener,noreferrer");
    toast.info(t("Opened the certificate — use the browser's print or save as PDF."));
  }

  // Render the embedded document body per kind.
  function RenderBody() {
    if (failed) {
      return (
        <div className="cert-viewer-fallback">
          <FaFilePdf aria-hidden="true"/>
          <p className="cert-viewer-fallback-title">{t("This file is not available.")}</p>
          <p>{t("The link may be outdated or the file is missing from this build — it was not embedded as a placeholder.")}</p>
          <a className="link-chip" href={url} rel="noopener noreferrer" target="_blank">
            {t("Try opening it in a new tab")}
          </a>
        </div>
      );
    }
    if (checking) {
      return (
        <div aria-busy="true" className="cert-viewer-skeleton skeleton" role="status">
          <div className="skeleton skeleton-line"></div>
          <div className="skeleton skeleton-line short"></div>
          <div className="skeleton skeleton-block"></div>
          <p className="cert-viewer-checking">{t("Checking the file…")}</p>
        </div>
      );
    }
    if (kind === "pdf") {
      return (
        <div className={"cert-viewer-frame-wrap" + (ready ? "" : " cert-viewer-loading")}>
          {!ready ? (
            <div aria-busy="true" className="cert-viewer-skeleton skeleton" role="status">
              <div className="skeleton skeleton-line"></div>
              <div className="skeleton skeleton-line short"></div>
              <div className="skeleton skeleton-block"></div>
            </div>
          ) : null}
          <iframe
              className="cert-viewer-frame"
              key={embedUrl}
              onLoad={() => setReady(true)}
              onError={() => setFailed(true)}
              src={embedUrl}
              title={Certificate.Title + " — PDF"}
          />
        </div>
      );
    }
    if (kind === "image") {
      return (
        <div className={"cert-viewer-image-wrap" + (ready ? "" : " cert-viewer-loading")}>
          {!ready ? (
            <div aria-busy="true" className="cert-viewer-skeleton skeleton" role="status">
              <div className="skeleton skeleton-block"></div>
            </div>
          ) : null}
          <img
              alt={Certificate.Title}
              className="cert-viewer-image"
              onError={() => setFailed(true)}
              onLoad={() => setReady(true)}
              src={embedUrl}
              style={{ transform: "scale(" + zoom + ")" }}
          />
        </div>
      );
    }
    return (
      <div className="cert-viewer-fallback">
        <FaFile aria-hidden="true"/>
        <p>{t("This certificate format opens in a new tab.")}</p>
        <a className="link-chip" href={url} rel="noopener noreferrer" target="_blank">
          {t("Open it in a new tab")}
        </a>
      </div>
    );
  }

  // Render the modal: header, the embedded certificate, and the action bar.
  return (
    <div
        aria-modal="true"
        className="word-modal-scrim"
        onClick={OnClose}
        role="dialog"
    >
      <div className="cert-viewer-modal" onClick={(event) => event.stopPropagation()}>
        <header className="word-modal-header">
          <div className="cert-viewer-heading">
            <h3 className="word-modal-title">
              <KindIcon kind={kind}/> {t("Document Viewer")}
            </h3>
            <p className="cert-viewer-subtitle">
              {Certificate.Title}
              {Certificate.Issuer ? " — " + Certificate.Issuer : ""}
              {Certificate.Meta ? " · " + Certificate.Meta : ""}
            </p>
          </div>
          <button aria-label={t("Close the certificate viewer")} className="icon-btn" onClick={OnClose} type="button">
            <FaTimes/>
          </button>
        </header>

        <div className="cert-viewer-body">
          {RenderBody()}
        </div>

        <footer className="cert-viewer-actions">
          {kind === "image" && !failed ? (
            <div aria-label={t("Image zoom controls")} className="cert-viewer-zoom" role="group">
              <button
                  aria-label={t("Zoom out")}
                  className="icon-btn"
                  onClick={() => setZoom((current) => Math.max(0.5, Number((current - 0.25).toFixed(2))))}
                  type="button"
              >
                <FaMinus/>
              </button>
              <span className="cert-viewer-zoom-value">{Math.round(zoom * 100)}%</span>
              <button
                  aria-label={t("Zoom in")}
                  className="icon-btn"
                  onClick={() => setZoom((current) => Math.min(3, Number((current + 0.25).toFixed(2))))}
                  type="button"
              >
                <FaPlus/>
              </button>
              <button
                  aria-label={t("Reset zoom")}
                  className="icon-btn"
                  onClick={() => setZoom(1)}
                  title={t("Reset zoom")}
                  type="button"
              >
                <FaRedoAlt/>
              </button>
            </div>
          ) : null}
          <button className="btn-primary" onClick={DownloadCertificate} type="button">
            <FaDownload aria-hidden="true"/> {t("Download")}
          </button>
          <a className="btn-ghost" href={url} rel="noopener noreferrer" target="_blank">
            <FaExternalLinkAlt aria-hidden="true"/> {t("Open in new tab")}
          </a>
          <button className="btn-ghost" onClick={CopyCertificateLink} type="button">
            <FaCopy aria-hidden="true"/> {t("Copy link")}
          </button>
          <button className="btn-ghost" onClick={PrintCertificate} type="button">
            <FaPrint aria-hidden="true"/> {t("Print")}
          </button>
        </footer>
      </div>
    </div>
  );
}
