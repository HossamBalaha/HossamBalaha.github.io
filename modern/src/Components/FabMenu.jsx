// Floating quick-actions menu for the modern CV app.
//
// Ports the classic view's FAB and expands it: a round button that opens
// quick actions — share with QR, copy the email, open the export center,
// open the export center, pick a random paper, toggle the focus mode,
// print the page, and jump to the top. It docks bottom-right above the
// mobile tab bar and stays out of the content flow.
import { useEffect, useRef, useState } from "react";
import {
  FaArrowUp,
  FaCalendarAlt,
  FaCompress,
  FaDice,
  FaEllipsisH,
  FaEnvelope,
  FaFileWord,
  FaPrint,
  FaQrcode,
  FaTools,
} from "react-icons/fa";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

import { CopyToClipboard, PickRandomPublication, PublicationSlug } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// Export the floating quick-actions menu component.
export default function FabMenu({ OnSchedule, OnShare, Prefs }) {
  const { t } = useLang();
  // Hold whether the menu is expanded.
  const [open, setOpen] = useState(false);
  const dockRef = useRef(null);
  const navigate = useNavigate();

  // Copy the primary contact email with feedback.
  async function CopyEmail() {
    const ok = await CopyToClipboard("hmbala01@louisville.edu");
    toast[ok ? "success" : "error"](ok ? "Email copied to the clipboard." : "Could not copy the email.");
  }

  // Show a random paper as a toast with its title; the Browse action
  // deep-links straight to that paper's card, where it flashes and
  // centers for a beat — the browse-and-focus discovery flow. The toast
  // stays for ten seconds so the Browse button is always comfortably
  // clickable.
  function PickRandomPaper() {
    const paper = PickRandomPublication();
    if (paper) {
      toast(t("Random pick:") + " " + paper.Title.slice(0, 72) + (paper.Title.length > 72 ? "…" : ""), {
        action: {
          label: t("Browse"),
          onClick: () => navigate("/publications#pub-" + PublicationSlug(paper.Title)),
        },
        duration: 10000,
      });
    }
  }

  // The quick actions in display order.
  const actions = [
    {
      Label: "Share & QR code",
      Icon: FaQrcode,
      Run: () => OnShare(),
    },
    {
      Label: "Copy email",
      Icon: FaEnvelope,
      Run: CopyEmail,
    },
    {
      Label: "Schedule a meeting",
      Icon: FaCalendarAlt,
      Run: () => OnSchedule(),
    },
    {
      Label: "Download Word CV",
      Icon: FaFileWord,
      Run: () => navigate("/export"),
    },
    {
      Label: "Random paper",
      Icon: FaDice,
      Run: PickRandomPaper,
    },
    {
      Label: Prefs.FocusMode ? "Exit focus mode" : "Focus mode",
      Icon: FaCompress,
      Run: () => {
        Prefs.ToggleFocusMode();
        toast.success(Prefs.FocusMode ? "Focus mode disabled." : "Focus mode enabled — chrome hidden.");
      },
    },
    {
      Label: "Print this page",
      Icon: FaPrint,
      Run: () => window.print(),
    },
    {
      Label: "Back to top",
      Icon: FaArrowUp,
      Run: () => window.scrollTo({ behavior: "smooth", top: 0 }),
    },
  ];

  // Clicking anywhere outside the dock (or pressing Escape) dismisses
  // the open action list — the scrim-free counterpart to a backdrop.
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const OnKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const OnClick = (event) => {
      if (!dockRef.current || !dockRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", OnKey);
    // The click lands after the opening click would toggle it back — a
    // timeout-free guard via capture:false is enough because the opening
    // click finishes before this listener is attached.
    window.addEventListener("click", OnClick);
    return () => {
      window.removeEventListener("keydown", OnKey);
      window.removeEventListener("click", OnClick);
    };
  }, [open]);

  // Render the dock and its expanding action list.
  return (
    <div className={"fab-dock" + (open ? " open" : "")} ref={dockRef}>
      <div aria-label={t("Quick actions")} className="fab-items" role="menu">
        {actions.map((action) => (
          <button
              aria-label={action.Label}
              className="fab-item"
              key={action.Label}
              onClick={() => {
                setOpen(false);
                action.Run();
              }}
              role="menuitem"
              type="button"
          >
            <action.Icon aria-hidden="true" size={14}/>
              <span className="fab-item-label">{t(action.Label)}</span>
          </button>
        ))}
      </div>
      <button
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={open ? "Close quick actions" : "Open quick actions"}
          className="fab-main"
          onClick={() => setOpen((current) => !current)}
          type="button"
      >
        <FaEllipsisH aria-hidden="true"/>
      </button>
    </div>
  );
}
