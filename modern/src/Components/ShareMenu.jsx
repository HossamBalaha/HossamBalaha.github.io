// Share menu with a QR code for the modern CV app.
//
// Ports the classic view's QR share popup and expands it: a scannable
// code for the live CV (downloadable as a PNG), a copy-link button, a
// copy-email button, one-tap social sharing (LinkedIn, X, WhatsApp,
// email), and the native share sheet on devices that support it.
// qrcode.react renders the code client-side — no external service
// involved.
import { useState } from "react";
import {
  FaCopy,
  FaDownload,
  FaEnvelope,
  FaLinkedin,
  FaQrcode,
  FaTimes,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

import { Profile } from "@/Data/DataIndex";
import { CopyToClipboard } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// The live CV address shared everywhere.
// The shared URL: the live site, or the current page when the visitor
// is deep in the app (the QR then opens exactly what they see).
const BaseUrl = "https://hossambalaha.github.io/";
const ShareUrl = window.location.hash ? BaseUrl + window.location.hash : BaseUrl;
// The share text used by the social targets.
const ShareText = "The online CV of Hossam Magdy Balaha — AI researcher and full-stack engineer.";

// Export the share menu component.
export default function ShareMenu({ OnClose, Open }) {
  const { t } = useLang();
  // Hold whether the QR code is rendered (lazy mount keeps it cheap).
  const [qrShown, setQrShown] = useState(true);

  // Copy the live CV link with feedback.
  async function CopyLink() {
    const ok = await CopyToClipboard(ShareUrl);
    toast[ok ? "success" : "error"](ok ? "CV link copied to the clipboard." : "Could not copy — please copy it manually.");
  }

  // Copy the primary contact email with feedback.
  async function CopyEmail() {
    const ok = await CopyToClipboard("hmbala01@louisville.edu");
    toast[ok ? "success" : "error"](ok ? "Email copied to the clipboard." : "Could not copy — please copy it manually.");
  }

  // Download the QR code as a PNG by rasterizing the rendered SVG.
  function DownloadQR() {
    const svg = document.querySelector(".share-qr-box svg");
    if (!svg) {
      toast.error("The QR code is not rendered yet.");
      return;
    }
    let xml = new XMLSerializer().serializeToString(svg);
    // The SVG needs its namespace for data-URL rasterization; inject it.
    if (!/xmlns=/.test(xml)) {
      xml = xml.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    }
    const image = new Image();
    image.onload = () => {
      // Draw the SVG on a white canvas at 3x resolution for print.
      const scale = 3;
      const canvas = document.createElement("canvas");
      canvas.width = 168 * scale;
      canvas.height = 168 * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          toast.error("Could not generate the QR image.");
          return;
        }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "Hossam_Magdy_Balaha_CV_QR.png";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        toast.success("QR code downloaded as a PNG.");
      });
    };
    image.onerror = () => toast.error("Could not rasterize the QR code.");
    image.src = "data:image/svg+xml;base64," + window.btoa(unescape(encodeURIComponent(xml)));
  }

  // Open the native share sheet when the platform provides one.
  async function NativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ text: ShareText, title: Profile.Name + " — Online CV", url: ShareUrl });
      } catch {
        // The visitor dismissed the share sheet; nothing to report.
      }
    } else {
      CopyLink();
    }
  }

  // The social share targets.
  const socials = [
    {
      Label: "Share on LinkedIn",
      Url: "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(ShareUrl),
    },
    {
      Label: "Share on X",
      Url: "https://twitter.com/intent/tweet?text=" + encodeURIComponent(ShareText) + "&url=" + encodeURIComponent(ShareUrl),
    },
    {
      Label: "Share on WhatsApp",
      Url: "https://wa.me/?text=" + encodeURIComponent(ShareText + " " + ShareUrl),
    },
    {
      Label: "Share by email",
      Url: "mailto:?subject=" + encodeURIComponent(Profile.Name + " — Online CV") + "&body=" + encodeURIComponent(ShareText + " " + ShareUrl),
    },
  ];

  // Render nothing while closed.
  if (!Open) {
    return null;
  }

  // Render the popover with its sharing tools.
  return (
    <>
      <div aria-hidden="true" className="a11y-scrim" onClick={OnClose}/>
      <div aria-label={t("Share this CV")} className="share-menu" role="dialog">
        <button aria-label={t("Close share menu")} className="share-close" onClick={OnClose} type="button">
          <FaTimes aria-hidden="true"/>
        </button>

        {/* The QR code with its PNG download. */}
        <div className="share-qr">
          {qrShown ? (
            <div className="share-qr-box">
              <QRCodeSVG
                  fgColor="#0f172a"
                  level="M"
                  marginSize={2}
                  size={168}
                  value={ShareUrl}
              />
              <p className="share-qr-hint">{t("Scan to open the live CV on a phone.")}</p>
              <button className="share-action share-qr-download" onClick={DownloadQR} type="button">
                <FaDownload aria-hidden="true"/> {t("Download QR (PNG)")}
              </button>
            </div>
          ) : (
            <button className="share-qr-toggle" onClick={() => setQrShown(true)} type="button">
              <FaQrcode aria-hidden="true" size={54}/>
              <span>{t("Show QR code")}</span>
            </button>
          )}
        </div>

        {/* Copy and native share. */}
        <div className="share-actions">
          <button className="share-action" onClick={CopyLink} type="button">
            <FaCopy aria-hidden="true"/> {t("Copy CV link")}
          </button>
          <button className="share-action" onClick={CopyEmail} type="button">
            <FaEnvelope aria-hidden="true"/> {t("Copy email")}
          </button>
          <button className="share-action" onClick={NativeShare} type="button">
            <FaWhatsapp aria-hidden="true"/> {t("More share options…")}
          </button>
        </div>

        {/* One-tap social targets. */}
        <div className="share-socials">
          <a aria-label={t("Share on LinkedIn")} href={socials[0].Url} rel="noopener noreferrer" target="_blank">
            <FaLinkedin aria-hidden="true"/> LinkedIn
          </a>
          <a aria-label={t("Share on X")} href={socials[1].Url} rel="noopener noreferrer" target="_blank">
            <FaTwitter aria-hidden="true"/> X
          </a>
          <a aria-label={t("Share on WhatsApp")} href={socials[2].Url} rel="noopener noreferrer" target="_blank">
            <FaWhatsapp aria-hidden="true"/> WhatsApp
          </a>
          <a aria-label={t("Share by email")} href={socials[3].Url}>
            <FaEnvelope aria-hidden="true"/> Email
          </a>
        </div>
      </div>
    </>
  );
}
