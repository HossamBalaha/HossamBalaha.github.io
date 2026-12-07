// The Contact page: contact lines with copy buttons and every
// professional profile link.
import { FaCopy, FaEnvelope, FaExternalLinkAlt, FaIdCard } from "react-icons/fa";
import { toast } from "sonner";

import { PageHeader } from "@/Components/Ui";
import Seo from "@/Components/Seo";
import { Profile } from "@/Data/DataIndex";

import { QRCodeSVG } from "qrcode.react";

import { BuildVCard } from "@/Utils/Exports";
import { CopyToClipboard } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// One contact row with a copy button for its text content.
function ContactRow({ Item }) {
  const { t } = useLang();
  // Copy the row's display text with feedback.
  async function Copy() {
    const text = (Item.Url || "").replace(/^mailto:/, "") || Item.Text;
    const ok = await CopyToClipboard(text);
    toast[ok ? "success" : "error"](ok ? "Copied: " + text : "Could not copy.");
  }

  // Render one row: link/plain text plus the copy button.
  return (
    <li className="contact-row">
      <span className="contact-text">
        {Item.Url ? <a href={Item.Url}>{Item.Text}</a> : Item.Text}
      </span>
      <button aria-label={t("Copy: ") + Item.Text} className="icon-button" onClick={Copy} type="button">
        <FaCopy aria-hidden="true" size={11}/>
      </button>
    </li>
  );
}

// Export the Contact page component.
export default function ContactPage() {
  const { t } = useLang();
  // Render the contact details and the social grid.
  return (
    <div>
      <Seo
          Description="Contact Hossam Magdy Balaha: primary email hmbala01@louisville.edu (University of Louisville), Mansoura University address, phone, and 20+ professional profiles."
          Title="Contact & Profiles"
      />
      <PageHeader
          Subtitle="Reach out through any channel — the primary email is answered fastest."
          Title="Contact & Profiles"
      />

      {/* Contact details card with copy buttons. */}
      <article className="card" id="contact-details">
        <h3 className="card-title" id="contact-details"><FaIdCard aria-hidden="true"/> {t("Contact Details")}</h3>
        <ul className="entry-bullets contact-list">
          {Profile.Contact.map((item) => (
            <ContactRow Item={item} key={item.Text}/>
          ))}
        </ul>
      </article>

      {/* Professional profiles grid. */}
      <article className="card" id="professional-profiles">
        <h3 className="card-title" id="professional-profiles"><FaEnvelope aria-hidden="true"/> {t("Professional Profiles")}</h3>
        <div className="link-row">
          {Profile.Socials.map((social) => (
            <a
                href={social.Url}
                key={social.Label}
                rel="noopener noreferrer"
                target="_blank"
            >
              <span className="link-chip">
                <FaExternalLinkAlt aria-hidden="true" size={10}/> {social.Label}
              </span>
            </a>
          ))}
        </div>
      </article>

      {/* One-click purpose emails: a prefilled mailto per common intent. */}
      <h3 className="card-title" id="compose-email">{t("Compose an email")}</h3>
      <div className="chip-row">
        <a
            className="link-chip"
            href={"mailto:hmbala01@louisville.edu?subject=" + encodeURIComponent("Research collaboration proposal") + "&body=" + encodeURIComponent("Dear Hossam,\n\nI read your CV and would like to discuss a research collaboration.\n\nBest regards,")}
        >
          {t("Collaboration proposal")}
        </a>
        <a
            className="link-chip"
            href={"mailto:hmbala01@louisville.edu?subject=" + encodeURIComponent("Thesis or supervision inquiry") + "&body=" + encodeURIComponent("Dear Hossam,\n\nI would like to ask about supervision for a thesis or research project.\n\nBest regards,")}
        >
          {t("Thesis or supervision inquiry")}
        </a>
        <a
            className="link-chip"
            href={"mailto:hmbala01@louisville.edu?subject=" + encodeURIComponent("Freelance project inquiry") + "&body=" + encodeURIComponent("Dear Hossam,\n\nI have a project I would like to discuss with you.\n\nBest regards,")}
        >
          {t("Freelance")}
        </a>
      </div>

      {/* The contact QR: scan to save the whole contact card (vCard). */}
      <article className="card vcard-qr-card" id="contact-qr">
        <h3 className="card-title" id="contact-qr-title">{t("Save to contacts")}</h3>
        <div className="vcard-qr">
          <QRCodeSVG
              aria-label={t("Scan to save contact")}
              size={148}
              value={BuildVCard()}
          />
        </div>
        <p className="xp-desc">{t("Scan to save contact")} — vCard (VCARD 3.0), works with iOS and Android camera apps.</p>
      </article>
    </div>
  );
}
