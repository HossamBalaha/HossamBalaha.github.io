// The fixed sidebar navigation (a slide-in drawer on mobile).
import { FaCoffee, FaDownload, FaExchangeAlt, FaPrint, FaRegLightbulb, FaRegQuestionCircle } from "react-icons/fa";
import { NavLink } from "react-router-dom";

import { NavSections } from "@/Components/NavConfig";
import { PreloadPage } from "@/Data/PageRegistry";
import { Profile } from "@/Data/DataIndex";

// Export the sidebar component.
export default function Sidebar({ drawerOpen, onInstall, t }) {
  // Render the brand, grouped links, and the footer shortcuts.
  return (
    <nav aria-label={t("Primary mobile")} className={"sidebar" + (drawerOpen ? " drawer-open" : "")}>
      {/* Brand: avatar, name, and role. */}
      <div className="sidebar-brand">
        <img alt="Portrait of Hossam Magdy Balaha" className="sidebar-avatar" src="avatar.jpg"/>
        <div>
          <div className="sidebar-brand-name">Hossam Balaha</div>
          <div className="sidebar-brand-sub">Ph.D. Candidate • AI Researcher</div>
        </div>
      </div>

      {/* Grouped navigation sections. */}
      {NavSections.map((section) => (
        <div key={section.Label}>
          <div className="sidebar-section-label">{t(section.Label)}</div>
          {section.Items.map((item) => (
            <NavLink
                className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
                end={item.To === "/"}
                key={item.To}
                onFocus={() => PreloadPage(item.To)}
                onMouseEnter={() => PreloadPage(item.To)}
                to={item.To}
            >
              {/* The section icon (rendered by react-icons). */}
              <item.Icon aria-hidden="true"/>
              <span>{t(item.Label)}</span>
              {/* The entry count, when the dataset provides one. */}
              {item.Count ? <span className="link-count">{item.Count}</span> : null}
            </NavLink>
          ))}
        </div>
      ))}

      {/* Footer shortcuts: cross-view link and support. */}
      <div className="sidebar-footer">
        <a className="sidebar-footer-link" href="../">
          <FaExchangeAlt aria-hidden="true"/> {t("Classic View (Print/PDF)")}
        </a>
        <a
            className="sidebar-footer-link sidebar-footer-support"
            href="https://www.buymeacoffee.com/hossammbalaha"
            rel="noopener noreferrer"
            target="_blank"
        >
          <FaCoffee aria-hidden="true"/> {t("Buy Me A Coffee")}
        </a>
        <a
            className="sidebar-footer-link"
            href="#shortcuts"
            onClick={(event) => {
              // Open the keyboard shortcuts overlay (same as the ? key).
              event.preventDefault();
              window.dispatchEvent(new CustomEvent("cv-open-shortcuts"));
            }}
        >
          <FaRegQuestionCircle aria-hidden="true"/> {t("Keyboard Shortcuts (?)")}
        </a>
        <a
            className="sidebar-footer-link"
            href="#tour"
            onClick={(event) => {
              // Re-run the first-visit onboarding tour.
              event.preventDefault();
              window.dispatchEvent(new CustomEvent("cv-tour-start"));
            }}
        >
          <FaRegLightbulb aria-hidden="true"/> {t("Take the Tour")}
        </a>
        <a
            className="sidebar-footer-link"
            href="#print"
            onClick={(event) => {
              // Print the current page through the print stylesheet.
              event.preventDefault();
              window.print();
            }}
        >
          <FaPrint aria-hidden="true"/> {t("Print This Page")}
        </a>
        {onInstall ? (
          <a
              className="sidebar-footer-link sidebar-footer-install"
              href="#install"
              onClick={(event) => {
                // Show the browser's install prompt for the PWA.
                event.preventDefault();
                onInstall();
              }}
          >
            <FaDownload aria-hidden="true"/> {t("Install the app")}
          </a>
        ) : null}
      </div>
    </nav>
  );
}
