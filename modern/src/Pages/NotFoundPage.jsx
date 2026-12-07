// The 404 page shown for unknown routes.
import { Link } from "react-router-dom";
import { FaBolt } from "react-icons/fa";

import { PageHeader } from "@/Components/Ui";
import Seo from "@/Components/Seo";
import { ScholarStats } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Export the Not Found page component.
export default function NotFoundPage() {
  const { t } = useLang();

  // A random verified stat: something to take away even from a dead
  // link. The facts come from the shared scholar metrics.
  const facts = [
    ScholarStats.Citations + " " + t("citations") + " (Google Scholar)",
    t("H-Index") + " " + ScholarStats.HIndex,
    "i10-Index " + ScholarStats.I10Index,
    t("Top 2% Scientist") + " (Stanford/Elsevier)",
  ];
  const fact = facts[new Date().getMinutes() % facts.length];

  // The most-visited destinations.
  const popular = [
    { Label: t("Publications"), To: "/publications" },
    { Label: t("Research Analytics"), To: "/analytics" },
    { Label: t("Projects"), To: "/projects" },
    { Label: t("Contact"), To: "/contact" },
  ];

  return (
    <div>
      <Seo Description="Page not found." NoIndex Title="Page Not Found"/>
      <PageHeader Subtitle={t("That page does not exist.")} Title={t("Page Not Found")}/>
      <div className="search-empty">
        <p>{t("This page moved or never existed.")} — <Link to="/">{t("Back to top")}</Link></p>
      </div>
      <h3 className="card-title"><FaBolt aria-hidden="true"/> {t("Quick facts while you are here")}</h3>
      <div className="card">
        <p className="xp-desc"><strong>{fact}</strong></p>
        <p className="xp-sub" style={{marginTop: 8}}>{t("Popular pages")}</p>
        <div className="chip-row">
          {popular.map((page) => (
            <Link className="link-chip" key={page.To} to={page.To}>{page.Label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
