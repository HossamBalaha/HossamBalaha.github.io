// The mobile bottom tab bar: four primary tabs plus a "More" button that
// opens the full navigation drawer.
import { FaEllipsisH } from "react-icons/fa";
import { NavLink } from "react-router-dom";

import { PrimaryTabs } from "@/Components/NavConfig";
import { PreloadPage } from "@/Data/PageRegistry";

import { useLang } from "@/Data/LanguageContext";

// Export the bottom tabs component.
export default function BottomTabs({ onOpenDrawer }) {
  const { t } = useLang();
  // Render the pinned tabs and the More button.
  return (
    <nav aria-label={t("Primary mobile")} className="bottom-tabs">
      {PrimaryTabs.map((tab) => (
        <NavLink
            className={({ isActive }) => "bottom-tab" + (isActive ? " active" : "")}
            end={tab.To === "/"}
            key={tab.To}
            onTouchStart={() => PreloadPage(tab.To)}
            to={tab.To}
        >
          {/* The tab icon and its label. */}
          <tab.Icon aria-hidden="true" size={18}/>
          <span>{t(tab.Label)}</span>
        </NavLink>
      ))}
      {/* More opens the drawer with every page. */}
      <button aria-label={t("More pages")} className="bottom-tab" onClick={onOpenDrawer} type="button">
        <FaEllipsisH aria-hidden="true" size={18}/>
        <span>{t("More")}</span>
      </button>
    </nav>
  );
}
