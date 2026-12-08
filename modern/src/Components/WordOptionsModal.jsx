// Word export options modal for the modern CV app.
//
// A full port of the classic view's export modal: the six-tab settings
// panel (Guide, Layout & Theme, Content & Format, Advanced & ATS,
// Executive Polish, Sections), the complete option surface — 27
// typefaces, 7 sizes, 32 accent colors plus a custom picker, 8 papers,
// 6 margins, heading scale, paragraph spacing, DOI display, date
// format, bullets, publication range, watermark, contact layout,
// document language, target position, filename suffix, footer version,
// the job-description matcher, all 60 processing flags, and the classic's
// 32-section catalog with select/deselect-all — beside a live preview
// pane that renders the exact generated document HTML (the same markup
// the .docx is built from), refreshed with the classic's 400 ms debounce.
// The Guide tab mirrors the classic's comprehensive export guide, and
// the background page scroll is locked while the modal is open.
import { useEffect, useRef, useState } from "react";
import { FaFileCsv, FaFileWord, FaRedo, FaSlidersH, FaTimes } from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";
import { FaClipboardCheck, FaSave, FaTrash } from "react-icons/fa";
import { toast } from "sonner";

import { useLang } from "@/Data/LanguageContext";
import { UseScrollLock } from "@/Hooks/UseScrollLock";

import {
  BuildBibTeX,
  BuildJSONResume,
  BuildPublicationsCSV,
  BuildRIS,
  BuildMarkdownCV,
} from "@/Utils/Exports";
import {
  BuildWordHtml,
  DefaultWordOptions,
  GetSelectGuideEntry,
  LoadExportImages,
  ScoreAts,
  WordBulletOptions,
  WordCheckboxOptions,
  WordColorOptions,
  WordContactLayoutOptions,
  WordDateFormatOptions,
  WordDoiOptions,
  WordFontOptions,
  WordGuideGroups,
  WordHeadingScaleOptions,
  WordLanguageOptions,
  WordMarginOptions,
  WordPaperOptions,
  WordParagraphSpacingOptions,
  WordPubLimitOptions,
  WordSectionCatalog,
  WordSizeOptions,
  WordWatermarkOptions,
} from "@/Utils/WordExport";

// The debounced preview refresh interval (the classic's 400 ms).
const PreviewDebounceMs = 400;

// One labelled select row.
function OptionSelect({ Label, OnChange, Options, Tip, t, Value }) {
  // Render the labelled select control.
  return (
    <label className="word-option-select" title={t(Tip)}>
      <span className="word-option-label">{t(Label)}</span>
      <select onChange={OnChange} value={Value}>
        {Options.map((option) => (
          <option key={option.Value} value={option.Value}>{t(option.Label)}</option>
        ))}
      </select>
    </label>
  );
}

// One labelled text input row.
function OptionText({ Label, OnChange, Placeholder, t, Tip, Value }) {
  // Render the labelled text input.
  return (
    <label className="word-option-text" title={t(Tip)}>
      <span className="word-option-label">{t(Label)}</span>
      <input onChange={OnChange} placeholder={t(Placeholder)} type="text" value={Value}/>
    </label>
  );
}

// One processing-flag checkbox with its help text.
function OptionCheckbox({ Checked, OnChange, Tip }) {
  // Render the checkbox control with its tooltip.
  return (
    <label className="word-option-check" title={Tip}>
      <input checked={Checked} onChange={OnChange} type="checkbox"/>
      <span className="word-option-check-label">{Tip}</span>
    </label>
  );
}

// One section checkbox card.
function SectionCheckbox({ Checked, OnChange, t, Title }) {
  // Render the section toggle card.
  return (
    <label className="word-section-card" title={t(Title)}>
      <input checked={Checked} onChange={OnChange} type="checkbox"/>
      <span>{t(Title)}</span>
    </label>
  );
}

// Export the Word options modal component.
export default function WordOptionsModal({ Busy, OnClose, OnDownload, Open }) {
  const { t } = useLang();
  // Hold the editable options, starting from the defaults.
  const [options, setOptions] = useState(DefaultWordOptions);
  // Hold the active settings tab.
  const [tab, setTab] = useState("layout");
  // Hold whether the settings panel is shown (the Customize toggle).
  const [showSettings, setShowSettings] = useState(true);
  // Hold the debounced preview HTML.
  const [previewHtml, setPreviewHtml] = useState("");
  // Hold the QR data URI once generated.
  const [qrDataUri, setQrDataUri] = useState("");
  // Hold a ref to the hidden QR canvas wrapper.
  const qrCanvasRef = useRef(null);
  // Hold the "Other formats" dropdown state.
  const [formatsOpen, setFormatsOpen] = useState(false);
  // Hold a ref to the preview lane so its iframe can scale to fit.
  const previewFrameRef = useRef(null);
  // Hold the ATS lint report (null until the check runs).
  const [atsReport, setAtsReport] = useState(null);
  // Hold the name typed into the preset saver.
  const [presetName, setPresetName] = useState("");
  // Lock the background page scroll while the modal is open.
  UseScrollLock(Open);
  // Hold the user's saved option presets, loaded once from localStorage.
  const [savedPresets, setSavedPresets] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("cv-word-presets") || "{}");
    } catch {
      return {};
    }
  });

  // The built-in presets: curated option sets for the three archetypes.
  const builtInPresets = [
    {
      Key: "academic",
      Label: "Academic",
      Options: { CareerSnapshot: true, Toc: true, SectionNumbers: true, PubLimit: "all", UrlDirectory: true, HeadingBorders: true, TargetPosition: "Ph.D. Candidate — AI in Medical Imaging" },
    },
    {
      Key: "industry",
      Label: "Industry",
      Options: { CareerSnapshot: true, FlattenSnapshot: true, Toc: false, SectionNumbers: false, TargetPosition: "Senior AI / Full-Stack Engineer", ShowUrls: false, CompactEducationDetails: true },
    },
    {
      Key: "short",
      Label: "Short",
      Options: { CareerSnapshot: true, FlattenSnapshot: true, Toc: false, SectionNumbers: false, RemoveEmpty: true, YearsOnly: true, PubLimit: "recent", HideStats: true, Closing: false },
    },
  ];

  // Persist the saved presets map.
  const PersistPresets = (presets) => {
    setSavedPresets(presets);
    window.localStorage.setItem("cv-word-presets", JSON.stringify(presets));
  };

  // Apply a preset: merge its options over the current set.
  const ApplyPreset = (preset) => {
    setOptions((current) => ({
      ...current,
      ...preset.Options,
      Sections: { ...current.Sections, ...(preset.Options.Sections || {}) },
    }));
    setAtsReport(null);
  };

  // Save the current options under the typed name.
  const SavePreset = () => {
    const name = presetName.trim();
    if (!name) {
      return;
    }
    // Strip the runtime-only fields before persisting.
    const { QrDataUri, ...rest } = options;
    PersistPresets({ ...savedPresets, [name]: rest });
    setPresetName("");
  };

  // Delete a saved preset by name.
  const DeletePreset = (name) => {
    const next = { ...savedPresets };
    delete next[name];
    PersistPresets(next);
  };

  // Reset to the classic's main view: the full default option set.
  const ResetOptions = () => {
    setOptions(DefaultWordOptions);
    setAtsReport(null);
  };

  // Run the ATS lint over the exact document the .docx is built from.
  const RunAtsCheck = () => {
    setAtsReport(ScoreAts(BuildWordHtml(options), options, t));
  };

  // Scale the 816px letter page to fit the preview lane — the document
  // never needs a horizontal scrollbar, whatever the viewport width.
  useEffect(() => {
    const element = previewFrameRef.current;
    if (!element || !Open) {
      return undefined;
    }
    const Update = () => {
      // The letter page is 816px plus the shell's 32px of body padding;
      // scale the 848px lane down to the container's inner width.
      const scale = Math.min(1, (element.clientWidth - 8) / 848);
      element.style.setProperty("--preview-scale", String(scale > 0.05 ? scale : 0.05));
    };
    Update();
    const observer = new ResizeObserver(Update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [Open]);

  // Close on the Escape key while open.
  useEffect(() => {
    if (!Open) {
      return undefined;
    }
    function OnKeyDown(event) {
      if (event.key === "Escape") {
        OnClose();
      }
    }

    window.addEventListener("keydown", OnKeyDown);
    return () => window.removeEventListener("keydown", OnKeyDown);
  }, [OnClose, Open]);

  // Hold the export images (photo, WES badge, champion emblem) for the
  // live preview — the same embedded pictures the downloaded .docx gets.
  const [exportImages, setExportImages] = useState(null);
  useEffect(() => {
    if (!Open) {
      return undefined;
    }
    let alive = true;
    LoadExportImages().then((images) => {
      if (alive) {
        setExportImages(images);
      }
    });
    return () => {
      alive = false;
    };
  }, [Open]);

  // Debounce the preview refresh (the classic's 400 ms cadence).
  useEffect(() => {
    if (!Open) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setPreviewHtml(BuildWordHtml(exportImages ? { ...options, Images: exportImages } : options, true));
    }, PreviewDebounceMs);
    return () => window.clearTimeout(timer);
  }, [Open, options, exportImages]);

  // Harvest the QR data URI from the hidden canvas when the flag is on.
  useEffect(() => {
    if (!options.QrCode) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      const canvas = qrCanvasRef.current ? qrCanvasRef.current.querySelector("canvas") : null;
      if (canvas) {
        setQrDataUri(canvas.toDataURL("image/png"));
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [options.QrCode]);

  // Feed the harvested QR data URI back into the options.
  useEffect(() => {
    if (qrDataUri && options.QrDataUri !== qrDataUri) {
      setOptions((current) => ({ ...current, QrDataUri: qrDataUri }));
    }
  }, [options.QrDataUri, qrDataUri]);

  // Render nothing while closed.
  if (!Open) {
    return null;
  }

  // Update one top-level option key.
  function Update(key, value) {
    setOptions((current) => ({ ...current, [key]: value }));
  }

  // Flip one processing flag.
  function UpdateFlag(key) {
    setOptions((current) => ({ ...current, [key]: !current[key] }));
  }

  // Flip one section checkbox.
  function UpdateSection(key) {
    setOptions((current) => ({
      ...current,
      Sections: { ...current.Sections, [key]: !current.Sections[key] },
    }));
  }

  // Flip every section checkbox at once.
  function SetAllSections(value) {
    setOptions((current) => ({
      ...current,
      Sections: Object.fromEntries(WordSectionCatalog.map((section) => [section.Key, value])),
    }));
  }

  // Download a text payload as a file.
  function Download(text, fileName, mime) {
    try {
      const blob = new Blob([text], { type: mime });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(fileName + " downloaded.");
    } catch {
      toast.error(t("The export failed."));
    }
  }

  // The other export formats offered from the modal's footer.
  const otherFormats = [
    { Label: "Markdown", Icon: FaFileCsv, Run: () => Download(BuildMarkdownCV(), "Hossam_Magdy_Balaha_CV.md", "text/markdown;charset=utf-8") },
    { Label: "BibTeX", Icon: FaFileCsv, Run: () => Download(BuildBibTeX(), "Hossam_Magdy_Balaha_Publications.bib", "text/plain;charset=utf-8") },
    { Label: "JSON Resume", Icon: FaFileCsv, Run: () => Download(JSON.stringify(BuildJSONResume(), null, 2), "Hossam_Magdy_Balaha_Resume.json", "application/json") },
    { Label: "RIS", Icon: FaFileCsv, Run: () => Download(BuildRIS(), "Hossam_Magdy_Balaha_Publications.ris", "text/plain;charset=utf-8") },
    { Label: "CSV", Icon: FaFileCsv, Run: () => Download(BuildPublicationsCSV(), "Hossam_Magdy_Balaha_Publications.csv", "text/csv;charset=utf-8") },
  ];

  // The tab definitions.
  const tabs = [
    { Key: "guide", Label: "Guide" },
    { Key: "layout", Label: "Layout & Theme" },
    { Key: "content", Label: "Content & Format" },
    { Key: "advanced", Label: "Advanced & ATS" },
    { Key: "executive", Label: "Executive Polish" },
    { Key: "sections", Label: "Sections" },
  ];

  // Render the modal: the classic's two-panel layout with the Customize
  // toggle sliding the settings in and out beside the live preview.
  return (
    <div className="word-modal-scrim" onClick={OnClose} role="presentation">
      <div
          aria-label="Word export options"
          aria-modal="true"
          className="word-modal word-modal-wide"
          onClick={(event) => event.stopPropagation()}
          role="dialog"
      >
        <header className="word-modal-header">
          <h2 className="word-modal-title"><FaFileWord aria-hidden="true"/> {t("Export CV — Word document")}</h2>
          <button aria-label="Close export options" className="icon-button" onClick={OnClose} type="button">
            <FaTimes aria-hidden="true"/>
          </button>
        </header>

        {/* The preset bar: three built-in archetypes plus save/load of
            your own named option sets (kept in localStorage). */}
        <div className="word-preset-bar">
          <button
              className="word-preset-btn word-preset-reset"
              onClick={ResetOptions}
              title={t("Reset to the default document — the classic view's main layout")}
              type="button"
          >
            <FaRedo aria-hidden="true"/> {t("Reset")}
          </button>
          {builtInPresets.map((preset) => (
            <button
                className="word-preset-btn"
                key={preset.Key}
                onClick={() => ApplyPreset(preset)}
                title={t("Apply the preset: ") + t(preset.Label)}
                type="button"
            >{t(preset.Label)}</button>
          ))}
          {Object.keys(savedPresets).length ? (
            <select
                aria-label="Load a saved preset"
                className="filter-select word-preset-select"
                defaultValue=""
                onChange={(event) => {
                  const name = event.target.value;
                  if (name && savedPresets[name]) {
                    ApplyPreset({ Options: savedPresets[name] });
                  }
                }}
            >
              <option value="">{t("Load saved…")}</option>
              {Object.keys(savedPresets).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          ) : null}
          <input
              aria-label="Preset name"
              className="word-preset-input"
              onChange={(event) => setPresetName(event.target.value)}
              placeholder="Preset name…"
              type="text"
              value={presetName}
          />
          <button className="word-preset-btn word-preset-save" onClick={SavePreset} type="button">
            <FaSave aria-hidden="true"/> {t("Save")}
          </button>
          {Object.keys(savedPresets).length ? (
            <button
                aria-label="Delete the last saved preset"
                className="word-preset-btn word-preset-delete"
                onClick={() => DeletePreset(Object.keys(savedPresets)[Object.keys(savedPresets).length - 1])}
                title={"Delete \"" + Object.keys(savedPresets).slice(-1)[0] + "\""}
                type="button"
            >
              <FaTrash aria-hidden="true"/>
            </button>
          ) : null}
        </div>

        {/* The Customize toggle above the settings column. */}
        <div className="word-customize-bar">
          <button
              aria-expanded={showSettings}
              className="word-customize-toggle"
              onClick={() => setShowSettings((current) => !current)}
              type="button"
          >
            <FaSlidersH aria-hidden="true"/> {showSettings ? t("Hide settings") : t("Customize")}
          </button>
          <span className="word-customize-hint">{t("The preview on the right is the exact document the .docx is built from.")}</span>
          <button
              className="word-preset-btn word-ats-btn"
              onClick={RunAtsCheck}
              type="button"
          >
            <FaClipboardCheck aria-hidden="true"/> {t("ATS score")}
          </button>
        </div>

        <div className={"word-modal-columns" + (showSettings ? "" : " settings-hidden")}>
          {/* Left: the tabbed settings panel. */}
          <div className="word-modal-body">
            <div className="word-tabs" role="tablist">
              {tabs.map((entry) => (
                <button
                    aria-selected={tab === entry.Key}
                    className={"word-tab" + (tab === entry.Key ? " active" : "")}
                    key={entry.Key}
                    onClick={() => setTab(entry.Key)}
                    role="tab"
                    type="button"
                >
                  {t(entry.Label)}
                </button>
              ))}
            </div>

            {/* Guide tab — the classic view's comprehensive export guide. */}
            {tab === "guide" ? (
              <div className="word-tab-pane">
                <h4 className="word-guide-title">{t("Comprehensive Export Guide")}</h4>
                <p className="word-guide-text">
                  {t("This guide details every option available. Hover over any label or input to see a native browser tooltip with a detailed description.")}
                </p>
                {WordGuideGroups.map((group) => (
                  <div key={group.Key}>
                    <h4 className="word-guide-title">{t(group.Title)}</h4>
                    <ul className="word-guide-list">
                      {group.Selects.map((selectKey) => {
                        // Resolve the select's guide label and tip.
                        const entry = GetSelectGuideEntry(selectKey);
                        return entry ? (
                          <li key={selectKey}><strong>{t(entry.Label)}</strong>: {t(entry.Tip)}</li>
                        ) : null;
                      })}
                      {group.Flags.map((flagKey) => {
                        // Resolve the flag's guide label and tip.
                        const entry = WordCheckboxOptions.find((option) => option.Key === flagKey);
                        return entry ? (
                          <li key={flagKey}><strong>{t(entry.Label)}</strong>: {t(entry.Tip)}</li>
                        ) : null;
                      })}
                      {(group.Texts || []).map((entry) => (
                        <li key={entry.Label}><strong>{t(entry.Label)}</strong>: {t(entry.Tip)}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                <h4 className="word-guide-title">{t("5. Sections")}</h4>
                <ul className="word-guide-list">
                  <li><strong>{t("Sections to Export")}</strong>: {t("Allows you to selectively include or exclude any specific section of your CV using the checkboxes.")}</li>
                </ul>
                <h4 className="word-guide-title">{t("6. Real Word Preview")}</h4>
                <p className="word-guide-text">
                  {t("The live preview renders the exact processed HTML that will be exported. This provides a pixel-perfect representation of how Microsoft Word will interpret the document, including margins, fonts, and layout.")}
                </p>
                <h4 className="word-guide-title">{t("Recommended ATS preset")}</h4>
                <p className="word-guide-text">
                  {t("Calibri 11pt, black accent, US Letter, 0.75in margins, photo off, DOIs as links — then enable ATS Safe Tables and Flatten Snapshot Table for the strictest parser compatibility.")}
                </p>
              </div>
            ) : null}

            {/* Layout & Theme tab. */}
            {tab === "layout" ? (
              <div className="word-tab-pane">
                <div className="word-option-grid">
                  <OptionSelect
                      Label="Font family"
                      OnChange={(event) => Update("Font", event.target.value)}
                      Options={WordFontOptions}
                      Tip="Selects the primary typeface. Calibri is the gold standard for ATS parsing."
                      Value={options.Font}
                      t={t}
                  />
                  <OptionSelect
                      Label="Font size"
                      OnChange={(event) => Update("Size", event.target.value)}
                      Options={WordSizeOptions}
                      Tip="Adjusts the base text size."
                      Value={options.Size}
                      t={t}
                  />
                  <OptionSelect
                      Label="Paper size"
                      OnChange={(event) => Update("Paper", event.target.value)}
                      Options={WordPaperOptions}
                      Tip="Defines the physical page dimensions."
                      Value={options.Paper}
                      t={t}
                  />
                  <OptionSelect
                      Label="Page margins"
                      OnChange={(event) => Update("Margin", event.target.value)}
                      Options={WordMarginOptions}
                      Tip="Controls the white space around the page edges."
                      Value={options.Margin}
                      t={t}
                  />
                  <OptionSelect
                      Label="Heading scale"
                      OnChange={(event) => Update("HeadingScale", event.target.value)}
                      Options={WordHeadingScaleOptions}
                      Tip="Scales the section heading sizes."
                      Value={options.HeadingScale}
                      t={t}
                  />
                  <OptionSelect
                      Label="Paragraph spacing"
                      OnChange={(event) => Update("ParagraphSpacing", event.target.value)}
                      Options={WordParagraphSpacingOptions}
                      Tip="Controls the vertical rhythm between paragraphs and items."
                      Value={options.ParagraphSpacing}
                      t={t}
                  />
                </div>
                <div className="word-color-row">
                  <OptionSelect
                      Label="Accent color"
                      OnChange={(event) => Update("Color", event.target.value)}
                      Options={WordColorOptions}
                      Tip="Colors the headings, borders, and links."
                      Value={WordColorOptions.some((option) => option.Value === options.Color) ? options.Color : WordColorOptions[0].Value}
                      t={t}
                  />
                  <label className="word-option-color" title="Pick any custom accent color.">
                    <span className="word-option-label">{t("Custom")}</span>
                    <input
                        onChange={(event) => Update("Color", event.target.value)}
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(options.Color) ? options.Color : "#0f766e"}
                    />
                  </label>
                  <span aria-hidden="true" className="word-color-preview" style={{ background: options.Color }}/>
                </div>
                {/* The layout flags — the classic pane's four checkboxes. */}
                <div className="word-option-checks">
                  {WordCheckboxOptions.filter((option) => option.Pane === "layout").map((option) => (
                    <OptionCheckbox
                        Checked={options[option.Key]}
                        key={option.Key}
                        OnChange={() => UpdateFlag(option.Key)}
                        Tip={t(option.Label) + " — " + t(option.Tip)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {/* Content & Format tab. */}
            {tab === "content" ? (
              <div className="word-tab-pane">
                {/* The content flags — the classic pane's thirteen checkboxes. */}
                <div className="word-option-checks">
                  {WordCheckboxOptions.filter((option) => option.Pane === "content").map((option) => (
                    <OptionCheckbox
                        Checked={options[option.Key]}
                        key={option.Key}
                        OnChange={() => UpdateFlag(option.Key)}
                        Tip={t(option.Label) + " — " + t(option.Tip)}
                    />
                  ))}
                </div>
                <div className="word-option-grid">
                  <OptionSelect
                      Label="DOI display"
                      OnChange={(event) => Update("DoiStyle", event.target.value)}
                      Options={WordDoiOptions}
                      Tip="How publication DOIs are presented."
                      Value={options.DoiStyle}
                      t={t}
                  />
                  <OptionSelect
                      Label="Date format"
                      OnChange={(event) => Update("DateFormat", event.target.value)}
                      Options={WordDateFormatOptions}
                      Tip="How dates are rendered."
                      Value={options.DateFormat}
                      t={t}
                  />
                  <OptionSelect
                      Label="Bullet style"
                      OnChange={(event) => Update("BulletStyle", event.target.value)}
                      Options={WordBulletOptions}
                      Tip="The list bullet character."
                      Value={options.BulletStyle}
                      t={t}
                  />
                  <OptionSelect
                      Label="Publications"
                      OnChange={(event) => Update("PubLimit", event.target.value)}
                      Options={WordPubLimitOptions}
                      Tip="Filters the publication lists."
                      Value={options.PubLimit}
                      t={t}
                  />
                  <OptionSelect
                      Label="Watermark"
                      OnChange={(event) => Update("Watermark", event.target.value)}
                      Options={WordWatermarkOptions}
                      Tip="A diagonal watermark across every page."
                      Value={options.Watermark}
                      t={t}
                  />
                </div>
                <OptionText
                    Label="Target position (optional)"
                    OnChange={(event) => Update("TargetPosition", event.target.value)}
                    Placeholder="e.g., Senior AI Computer Vision Engineer"
                    Tip="Prints the target role under your name."
                    Value={options.TargetPosition}
                t={t}
                  />
                <OptionText
                    Label="Prepared for (optional)"
                    OnChange={(event) => Update("PreparedFor", event.target.value)}
                    Placeholder="e.g., Stanford University"
                    Tip="Prints a bold dedication line above your name."
                    Value={options.PreparedFor}
                t={t}
                  />
                <OptionText
                    Label="Filename suffix (optional)"
                    OnChange={(event) => Update("FilenameSuffix", event.target.value)}
                    Placeholder="e.g., Academic_2026"
                    Tip="Appended to the downloaded file name."
                    Value={options.FilenameSuffix}
                t={t}
                  />
              </div>
            ) : null}

            {/* Advanced & ATS tab. */}
            {tab === "advanced" ? (
              <div className="word-tab-pane">
                <div className="word-option-checks">
                  {WordCheckboxOptions.filter((option) => option.Pane === "advanced").map((option) => (
                    <OptionCheckbox
                        Checked={options[option.Key]}
                        key={option.Key}
                        OnChange={() => UpdateFlag(option.Key)}
                        Tip={t(option.Label) + " — " + t(option.Tip)}
                    />
                  ))}
                </div>
                {/* The job description matcher, exactly like the classic's
                    Advanced pane tail. */}
                <label className="word-option-text" title="Paste a job description to extract keywords for ATS injection.">
                  <span className="word-option-label">{t("Job description matcher (optional)")}</span>
                  <textarea
                      onChange={(event) => Update("JobDescription", event.target.value)}
                      placeholder={t("Paste target job description here…")}
                      rows={4}
                      value={options.JobDescription}
                  />
                </label>
              </div>
            ) : null}

            {/* Executive Polish tab. */}
            {tab === "executive" ? (
              <div className="word-tab-pane">
                <div className="word-option-checks">
                  {WordCheckboxOptions.filter((option) => option.Pane === "executive").map((option) => (
                    <OptionCheckbox
                        Checked={options[option.Key]}
                        key={option.Key}
                        OnChange={() => UpdateFlag(option.Key)}
                        Tip={t(option.Label) + " — " + t(option.Tip)}
                    />
                  ))}
                </div>
                {/* Executive document controls — the classic pane's closing
                    group: contact layout, document language, and footer
                    version, plus the three footer flags. */}
                <div className="word-option-grid">
                  <OptionSelect
                      Label="Contact layout"
                      OnChange={(event) => Update("ContactLayout", event.target.value)}
                      Options={WordContactLayoutOptions}
                      Tip="How the header contact line is arranged."
                      Value={options.ContactLayout}
                      t={t}
                  />
                  <OptionSelect
                      Label="Document language"
                      OnChange={(event) => Update("DocumentLanguage", event.target.value)}
                      Options={WordLanguageOptions}
                      Tip="The document's language metadata."
                      Value={options.DocumentLanguage}
                      t={t}
                  />
                  <OptionText
                      Label="Footer version (optional)"
                      OnChange={(event) => Update("FooterVersion", event.target.value)}
                      Placeholder="e.g., v2.0"
                      Tip="Adds a version label to the document control footer."
                      Value={options.FooterVersion}
                  t={t}
                    />
                </div>
              </div>
            ) : null}

            {/* Sections tab. */}
            {tab === "sections" ? (
              <div className="word-tab-pane">
                <div className="word-section-actions">
                  <button className="btn-ghost" onClick={() => SetAllSections(true)} type="button">{t("Select all")}</button>
                  <button className="btn-ghost" onClick={() => SetAllSections(false)} type="button">{t("Deselect all")}</button>
                </div>
                <div className="word-section-grid">
                  {WordSectionCatalog.map((section) => (
                    <SectionCheckbox
                        Checked={options.Sections[section.Key] === true}
                        key={section.Key}
                        OnChange={() => UpdateSection(section.Key)}
                        t={t}
                        Title={section.Name}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right: the live preview of the generated document. */}
          <aside aria-label={t("Live preview")} className="word-preview-pane">
            <div className="word-preview-pane-bar">
              {t("Live preview — the exact document, updated as you change the options")}
            </div>
            <div className="word-preview-frame" ref={previewFrameRef}>
              <iframe
                  sandbox="allow-same-origin"
                  srcDoc={previewHtml}
                  title="Word document live preview"
              />
            </div>
            {/* The hidden QR canvas that feeds the QR footer option. */}
            {options.QrCode ? (
              <div aria-hidden="true" className="word-qr-hidden" ref={qrCanvasRef}>
                <QRCodeCanvas
                    fgColor="#0f172a"
                    level="M"
                    size={180}
                    value="https://hossambalaha.github.io/"
                />
              </div>
            ) : null}
          </aside>
        </div>

        <footer className="word-modal-footer">
          <button className="btn-ghost" onClick={OnClose} type="button">{t("Cancel")}</button>
          {/* The other export formats dropdown. */}
          <div className="word-formats-drop">
            <button
                aria-expanded={formatsOpen}
                aria-haspopup="menu"
                className="btn-ghost"
                onClick={() => setFormatsOpen((current) => !current)}
                type="button"
            >
              {t("Other formats")}
            </button>
            {formatsOpen ? (
              <div className="word-formats-menu" role="menu">
                {otherFormats.map((format) => (
                  <button
                      className="word-format-item"
                      key={format.Label}
                      onClick={() => {
                        setFormatsOpen(false);
                        format.Run();
                      }}
                      role="menuitem"
                      type="button"
                  >
                    <format.Icon aria-hidden="true"/> {format.Label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <button
              className="btn-primary"
              disabled={Busy}
              onClick={() => {
                OnDownload(options).catch((error) => {
                  toast.error(t("The Word export failed:") + " " + (error && error.message ? error.message : t("unknown error")));
                });
              }}
              type="button"
          >
            {Busy ? t("Generating…") : t("Generate .docx")}
          </button>
        </footer>

        {/* The ATS lint report overlay. */}
        {atsReport ? (
          <div aria-label="ATS score report" className="ats-panel" role="region">
            <div className="ats-panel-head">
              <strong>{t("ATS Score")}</strong>
              <span className={"ats-score ats-" + (atsReport.Score >= 80 ? "good" : atsReport.Score >= 60 ? "ok" : "poor")}>
                {atsReport.Score}/100 · {atsReport.Grade}
              </span>
              <button
                  aria-label={t("Close the ATS report")}
                  className="ats-close"
                  onClick={() => setAtsReport(null)}
                  title={t("Close the ATS report")}
                  type="button"
              >
                <FaTimes aria-hidden="true"/> {t("Close")}
              </button>
            </div>
            <ul className="ats-list">
              {atsReport.Items.map((item) => (
                <li className={"ats-item ats-" + item.Status} key={item.Label}>
                  <span aria-hidden="true" className="ats-dot"/>
                  <span className="ats-item-label">{item.Label}</span>
                  <span className="ats-item-tip">{item.Tip}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
