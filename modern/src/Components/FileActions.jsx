// The file action cluster: one consistent control for opening any file in
// the CV — certificates, rosters, ranking certificates, and editorial
// letters. The control reads as a FILE, not a link: a colored file-type
// tile, the action label with the real file name beneath it, and a split
// tail with a distinct Open (viewer) action and a direct Download action.
// It replaces both the old text-only link-chip buttons and the first
// pill-and-icons redesign, which read as ordinary external links.
//
// The download goes through a blob so the real file name is kept, and it
// never routes through the app shell: the bytes on disk are the bytes
// saved.
import { FaDownload, FaExternalLinkAlt, FaFile, FaFileImage, FaFilePdf } from "react-icons/fa";
import { toast } from "sonner";

import { CertificateKind } from "@/Components/CertificateViewerModal";
import { useLang } from "@/Data/LanguageContext";

// Decode a file name defensively: URLs with a literal percent (like "Top
// 2% Scientists 2026 Certificate.pdf") make decodeURIComponent throw
// URIError — a malformed sequence must fall back to the raw string, never
// crash the page that renders the button.
export function SafeDecodeName(value) {
  const raw = String(value || "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

// The icon for a file URL by its extension.
export function FileIcon({ url }) {
  const kind = CertificateKind(url);
  if (kind === "pdf") {
    return <FaFilePdf aria-hidden="true"/>;
  }
  if (kind === "image") {
    return <FaFileImage aria-hidden="true"/>;
  }
  return <FaFile aria-hidden="true"/>;
}

// The short format label for the chip's meta line (PDF / IMG / FILE).
function FileTypeLabel(url) {
  const kind = CertificateKind(url);
  if (kind === "pdf") {
    return "PDF";
  }
  if (kind === "image") {
    return "IMG";
  }
  return "FILE";
}

// Download a file through a blob so the file name survives; fall back to
// the browser's native download when the fetch fails (the anchor's
// download attribute then names the file).
export async function DownloadUrlAsFile(url, fileName) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = "noopener noreferrer";
    anchor.target = "_blank";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return false;
  }
}

// Export the file action cluster component. Props:
//   Url       the resolved file URL (required);
//   Label     the chip's label (defaults to "Open Certificate");
//   OnOpen    opens the built-in viewer modal (required);
//   AriaLabel the accessible name override;
//   Compact   renders the smaller one-line variant used on dense pages
//             (the editorial tab's certificate lines).
export default function FileActions({ AriaLabel, Compact, Label, OnOpen, Url }) {
  const { t } = useLang();
  const url = String(Url || "");
  const label = Label || t("Open Certificate");
  // The real file name (decoded) shown under the label so the control
  // always identifies exactly which file it opens.
  const rawName = SafeDecodeName(url.substring(url.lastIndexOf("/") + 1)) || "File";
  // Trim very long names to keep one line (the full name stays in the
  // accessible label and the title tooltip).
  const shortName = rawName.length > 34 ? rawName.slice(0, 31) + "…" : rawName;
  const kind = CertificateKind(url);

  // Direct download: blob first, native download as the fallback.
  async function HandleDownload() {
    const ok = await DownloadUrlAsFile(url, rawName);
    if (ok) {
      toast.success(t("File downloaded.") + " (" + rawName + ")");
    } else {
      toast.error(t("The direct download failed — opened in a new tab instead."));
    }
  }

  return (
    <span className={"file-actions" + (Compact ? " file-actions-compact" : "")} role="group">
      <button
          aria-label={(AriaLabel || label) + " — " + rawName}
          className="file-open-btn"
          onClick={OnOpen}
          title={rawName}
          type="button"
      >
        <span aria-hidden="true" className={"file-icon-tile" + (kind === "pdf" ? " is-pdf" : kind === "image" ? " is-image" : " is-file")}>
          <FileIcon url={url}/>
        </span>
        <span className="file-open-copy">
          <span className="file-open-label">{label}</span>
          <span className="file-open-name">{shortName} · {FileTypeLabel(url)}</span>
        </span>
        <FaExternalLinkAlt aria-hidden="true" className="file-open-arrow"/>
      </button>
      <button
          aria-label={t("Download the file") + " — " + rawName}
          className="file-quick-btn"
          onClick={HandleDownload}
          title={t("Download the file") + " — " + rawName}
          type="button"
      >
        <FaDownload aria-hidden="true" size={12}/>
        <span className="file-quick-label">{t("Download")}</span>
      </button>
    </span>
  );
}
