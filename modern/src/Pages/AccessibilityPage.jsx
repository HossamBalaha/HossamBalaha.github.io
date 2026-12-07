// The Accessibility Audit page: a live self-report of the app's WCAG
// features — with real checks computed from the running DOM (alt text
// coverage, accessible names, text contrast) alongside the built-in
// feature inventory.
import { useMemo } from "react";
import { FaCheck, FaTimes, FaUniversalAccess } from "react-icons/fa";

import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";

import { useLang } from "@/Data/LanguageContext";

// Compute the WCAG relative-luminance contrast ratio of two CSS colors.
function ContrastRatio(colorA, colorB) {
  // Parse an rgb()/rgba() string into [r, g, b] floats.
  const parse = (color) => {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [0, 0, 0];
  };
  const channel = (value) => {
    const scaled = value / 255;
    return scaled <= 0.03928 ? scaled / 12.92 : Math.pow((scaled + 0.055) / 1.055, 2.4);
  };
  const lum = (color) => {
    const [r, g, b] = parse(color);
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const l1 = lum(colorA);
  const l2 = lum(colorB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// One audit row renderer: the status dot, title, and detail line.
function AuditRow({ Row }) {
  return (
    <li className={"ats-item ats-" + Row.Status}>
      <span aria-hidden="true" className="ats-dot"/>
      <span className="ats-item-label">
        {Row.Title}
        {Row.Live ? <span className="mini-meta"> (live)</span> : null}
        {Row.Status === "pass"
          ? <FaCheck aria-hidden="true" className="audit-icon"/>
          : Row.Status === "fail" ? <FaTimes aria-hidden="true" className="audit-icon audit-icon-fail"/> : null}
      </span>
      <span className="ats-item-tip">{Row.Detail}</span>
    </li>
  );
}

// Export the Accessibility Audit page component.
export default function AccessibilityPage() {
  const { t } = useLang();
  // Run the live DOM checks once per mount.
  const checks = useMemo(() => {
    // Count images and buttons/links without accessible names.
    const images = Array.from(document.querySelectorAll("img"));
    const altless = images.filter((img) => !img.hasAttribute("alt")).length;
    const controls = Array.from(document.querySelectorAll("button, a"));
    const nameless = controls.filter((control) => {
      const label = control.getAttribute("aria-label") || control.getAttribute("title") || control.textContent.trim();
      return !label;
    }).length;
    // The body text contrast against its background, per the live theme.
    const bodyStyle = getComputedStyle(document.body);
    const ratio = ContrastRatio(bodyStyle.color, bodyStyle.backgroundColor);
    return {
      Altless: altless,
      Contrast: ratio,
      Images: images.length,
      Nameless: nameless,
    };
  }, []);

  // The live rows, computed from the running DOM.
  const liveRows = [
    {
      Live: true,
      Status: checks.Altless === 0 ? "pass" : "fail",
      Title: "Every image has alt text",
      Detail: checks.Altless === 0
        ? checks.Images + " images on this page, all with alt attributes."
        : checks.Altless + " of " + checks.Images + " images are missing alt text.",
    },
    {
      Live: true,
      Status: checks.Nameless === 0 ? "pass" : "warn",
      Title: "Controls have accessible names",
      Detail: checks.Nameless === 0
        ? "Every button and link exposes a text or aria-label name."
        : checks.Nameless + " control(s) lack an accessible name.",
    },
    {
      Live: true,
      Status: checks.Contrast >= 4.5 ? "pass" : checks.Contrast >= 3 ? "warn" : "fail",
      Title: "Body text contrast",
      Detail: "The live body text measures " + checks.Contrast.toFixed(2) + ":1 against its background (WCAG AA asks 4.5:1).",
    },
  ];

  // The feature inventory: the built-in accessibility affordances.
  const inventoryRows = [
    {
      Status: "pass",
      Title: "Keyboard-first navigation",
      Detail: "Every control is reachable by Tab; / focuses search, Ctrl+K opens the command palette, and ? lists all shortcuts.",
    },
    {
      Status: "pass",
      Title: "Reduced-motion respect",
      Detail: "A built-in toggle plus the prefers-reduced-motion media query pause animations and entrance reveals.",
    },
    {
      Status: "pass",
      Title: "Theme modes",
      Detail: "Auto (follows the OS color scheme live), light, and dark palettes, plus a high-contrast mode and a dyslexia-friendly font.",
    },
    {
      Status: "pass",
      Title: "Text sizing",
      Detail: "Seven text-size steps (85%–130%) apply through the root font size, so browser zoom and reflow keep working.",
    },
    {
      Status: "pass",
      Title: "Focus visibility",
      Detail: "Interactive elements show a visible focus ring; a reading guide and focus mode are available as comfort aids.",
    },
    {
      Status: "pass",
      Title: "Semantic structure",
      Detail: "Landmark elements, one h1 per page, sectioned h2/h3 outlines, and the On-this-page rail mirrors the heading tree.",
    },
    {
      Status: "pass",
      Title: "Responsive layout",
      Detail: "Fluid layouts from 320px phones to 4K desktops, with a collapsible On-this-page panel and bottom tabs on mobile.",
    },
  ];

  // Render the audit: the live checks, then the feature inventory.
  return (
    <div>
      <Seo
          Description="The accessibility self-audit of the online CV: live-checked alt text, contrast, and accessible names, plus the full feature inventory."
          Title="Accessibility Audit"
      />
      <PageHeader
          Subtitle="A live self-report of the app's accessibility — some rows are computed from the running page."
          Title="Accessibility Audit"
      />

      <h2 className="result-group-label" id="live-checks">{t("Live Checks")}</h2>
      <Reveal>
        <div className="card">
          <ul className="ats-list">
            {liveRows.map((row) => (
              <AuditRow key={row.Title} Row={row}/>
            ))}
          </ul>
          <p className="page-footnote">
            <FaUniversalAccess aria-hidden="true"/> The live rows re-compute every time this page
            loads, so they always reflect the current palette and content.
          </p>
        </div>
      </Reveal>

      <h2 className="result-group-label" id="feature-inventory">{t("Feature Inventory")}</h2>
      <Reveal>
        <div className="card">
          <ul className="ats-list">
            {inventoryRows.map((row) => (
              <AuditRow key={row.Title} Row={row}/>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  );
}
