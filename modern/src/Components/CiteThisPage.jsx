// The "Cite this page" widget: a compact card at the end of every page
// with ready-made APA and IEEE citation snippets (one-click copy) and a
// QR code that always encodes the CURRENT page's live URL.
import { useMemo, useState } from "react";
import { FaCopy, FaQrcode, FaQuoteRight } from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";
import { useLocation } from "react-router-dom";

import { CopyToClipboard } from "@/Utils/Exports";
import { FindPageTitle } from "@/Components/FindPageTitle";

// The owner identity used across every citation snippet.
const Author = "Balaha, H. M.";
const SiteName = "Online CV";
const SiteUrl = "https://hossambalaha.github.io";
const Year = new Date().getFullYear();

// Render the cite widget for the current route.
export default function CiteThisPage({ t }) {
  // Read the current route and its page title.
  const location = useLocation();
  const [style, setStyle] = useState("APA");
  const [showQr, setShowQr] = useState(false);

  // Build the citation snippets for the current page, once per route.
  const snippets = useMemo(() => {
    const title = FindPageTitle(location.pathname) || "Online CV";
    const pageUrl = SiteUrl + "/modern/#" + location.pathname;
    return {
      APA: Author + " (" + Year + "). " + title + ". " + SiteName + ". " + pageUrl,
      IEEE: Author + ", \"" + title + ".\" " + SiteName + ", " + Year + ". [Online]. Available: " + pageUrl,
      PageUrl: pageUrl,
    };
  }, [location.pathname]);

  // Render the widget.
  return (
    <section aria-label={t("Cite this page")} className="cite-card">
      <div className="cite-main">
        <span aria-hidden="true" className="xp-icon"><FaQuoteRight/></span>
        <div className="cite-body">
          <strong className="cite-title">{t("Cite this page")}</strong>
          <p className="cite-snippet" data-testid="cite-snippet">{snippets[style]}</p>
          <div className="cite-actions">
            <select
                aria-label={t("Citation style")}
                className="filter-select"
                onChange={(event) => setStyle(event.target.value)}
                value={style}
            >
              <option value="APA">APA</option>
              <option value="IEEE">IEEE</option>
            </select>
            <button
                className="word-preset-btn"
                onClick={() => CopyToClipboard(snippets[style])
                  .then(() => undefined)
                  .catch(() => undefined)}
                type="button"
            >
              <FaCopy aria-hidden="true"/> {t("Copy citation")}
            </button>
            <button
                aria-expanded={showQr}
                className="word-preset-btn"
                onClick={() => setShowQr((current) => !current)}
                type="button"
            >
              <FaQrcode aria-hidden="true"/> {showQr ? t("Hide QR") : t("Page QR")}
            </button>
          </div>
        </div>
        {showQr ? (
          <div className="cite-qr">
            <QRCodeCanvas
                includeMargin={false}
                size={96}
                value={snippets.PageUrl}
            />
            <span className="cite-qr-label">{t("Scan to open this page")}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
