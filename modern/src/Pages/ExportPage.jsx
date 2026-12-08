// The Export Center page: every download and sharing tool in one place —
// the customizable Word CV (with a live preview), BibTeX, RIS, CSV, JSON
// Resume, Markdown, vCard, citation formats, the metrics snippet, the
// embed badges, a tailored cover-letter generator with a live letter
// preview, an email composer, the random-paper explorer, a printable
// view, and the live CV QR code.
import { useMemo, useState } from "react";
import { FaAddressBook, FaBookOpen, FaBoxOpen, FaChartLine, FaCode, FaCopy, FaDice, FaDownload, FaEnvelope, FaEnvelopeOpenText, FaFileAlt, FaFileCode, FaFileCsv, FaFileWord, FaMarkdown, FaPrint, FaQrcode, FaQuoteRight, FaSlidersH, FaStar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { DownloadExportBundle } from "@/Utils/Bundle";
import { toast } from "sonner";

import WordOptionsModal from "@/Components/WordOptionsModal";
import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Papers } from "@/Data/DataIndex";
import {
  BuildBibTeX,
  BuildBibTeXEntry,
  BuildStarredBibTeX,
  BuildCitation,
  BuildCoverLetter,
  BuildEmbedBadge,
  BuildJSONResume,
  BuildMarkdownCV,
  BuildMetricsLine,
  BuildPublicationsCSV,
  BuildRIS,
  BuildVCard,
  CopyToClipboard,
  DownloadTextFile,
  PickRandomPublication,
  PublicationSlug,
} from "@/Utils/Exports";
import { DefaultWordOptions, DownloadWordDocument } from "@/Utils/WordExport";

import { useLang } from "@/Data/LanguageContext";

// Run a named text export with a success toast.
function RunExport(builder, fileName, mime, label, t) {
  try {
    DownloadTextFile(fileName, builder(), mime);
    toast.success(label + " " + t("downloaded."));
  } catch {
    toast.error(t("The") + " " + label + " " + t("export failed."));
  }
}

// Copy a built text with a toast.
function CopyBuilt(builder, label, t) {
  try {
    CopyToClipboard(builder()).then((ok) => {
      toast[ok ? "success" : "error"](ok ? label + " " + t("copied to the clipboard.") : t("Could not copy the") + " " + label + ".");
    });
  } catch {
    toast.error(t("Could not copy the") + " " + label + ".");
  }
}

// The email templates offered by the email composer.
const EmailTemplates = {
  collaboration: {
    Subject: "Research collaboration inquiry",
    Body: "Dear Dr. Balaha,\n\nI came across your work on explainable AI for medical imaging — particularly the HER2 digital-twin framework — and I am interested in exploring a collaboration with my team.\n\n[Please describe your project, timeline, and what you have in mind.]\n\nBest regards,\n[Your name]",
  },
  review: {
    Subject: "Peer review invitation",
    Body: "Dear Dr. Balaha,\n\nGiven your expertise in AI for cancer detection and digital pathology, we would like to invite you to review a manuscript for [journal name]. The manuscript is titled \"[title]\" and we believe your feedback would be invaluable.\n\n[Manuscript details and timeline.]\n\nSincerely,\n[Editor name]",
  },
  phd: {
    Subject: "Prospective Ph.D. student inquiry",
    Body: "Dear Dr. Balaha,\n\nI am a [your degree] student interested in your research on explainable AI and medical image analysis. I am writing to ask whether you are accepting new Ph.D. students for [term/year].\n\n[Briefly describe your background, research interests, and attach your CV.]\n\nBest regards,\n[Your name]",
  },
  general: {
    Subject: "Message via your online CV",
    Body: "Dear Dr. Balaha,\n\n[Your message.]\n\nBest regards,\n[Your name]",
  },
};

// Export the Export Center page component.
export default function ExportPage() {
  const { t } = useLang();
  // Hold the Word modal state and its busy flag.
  const [wordOpen, setWordOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  // Hold the cover-letter form and its live letter preview.
  const [form, setForm] = useState({ Focus: "", Highlight: "", Institution: "", TargetRole: "" });
  // Hold the citation tool state: paper, style, and the copied text.
  const [paperIndex, setPaperIndex] = useState(0);
  const [style, setStyle] = useState("apa");
  // Hold the email composer state: the active template plus its subject
  // and body, translated into the active interface language.
  const [template, setTemplate] = useState("collaboration");
  const [emailSubject, setEmailSubject] = useState(() => t(EmailTemplates.collaboration.Subject));
  const [emailBody, setEmailBody] = useState(() => t(EmailTemplates.collaboration.Body));
  // Hold the random paper pick.
  const [randomPaper, setRandomPaper] = useState(null);
  // The router navigator for the random-paper browse action.
  const navigate = useNavigate();

  // The live cover letter for the current form.
  const letter = useMemo(() => BuildCoverLetter(form), [form]);

  // The currently selected citation text.
  const citationText = useMemo(
    () => (Papers[paperIndex] ? BuildCitation(Papers[paperIndex], style) : ""),
    [paperIndex, style],
  );

  // Generate the Word document from the chosen options.
  async function HandleWordDownload(options) {
    setBusy(true);
    try {
      await DownloadWordDocument(options);
      toast.success(t("Word CV downloaded."));
      setWordOpen(false);
    } catch (error) {
      toast.error(t("The Word export failed:") + " " + (error && error.message ? error.message : t("unknown error")));
    } finally {
      setBusy(false);
    }
  }

  // Download the Word CV immediately with the default options — the file
  // itself, no detour through the customizer. The Customize action on the
  // same card opens the editor modal when the visitor wants to tailor it.
  async function HandleWordDirectDownload() {
    setBusy(true);
    try {
      await DownloadWordDocument(DefaultWordOptions);
      toast.success(t("Word CV downloaded."));
    } catch (error) {
      toast.error(t("The Word export failed:") + " " + (error && error.message ? error.message : t("unknown error")));
    } finally {
      setBusy(false);
    }
  }

  // Update one cover-letter form field (the letter re-renders live).
  function UpdateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  // Switch the email template and its subject/body (translated into the
  // active interface language).
  function UpdateTemplate(key) {
    setTemplate(key);
    setEmailSubject(t(EmailTemplates[key].Subject));
    setEmailBody(t(EmailTemplates[key].Body));
  }

  // The export cards, grouped by purpose.
  const exportCards = [
    {
      Icon: FaBoxOpen,
      Name: t("Complete Bundle (.zip)"),
      Desc: "One click: the Word CV plus BibTeX, RIS, CSV, and the JSON Resume, zipped together.",
      Run: () => {
        DownloadExportBundle()
          .then(() => toast.success(t("Complete bundle downloaded.")))
          .catch((error) => toast.error(t("The bundle failed:") + " " + (error && error.message ? error.message : t("unknown error"))));
      },
    },
    {
      Icon: FaFileWord,
      Name: t("Word CV (.docx)"),
      Desc: "The complete CV as an ATS-ready Word document. Download it with the standard layout, or customize first: font, accent color, margins, paper, sections, photo, and target position.",
      Custom: "word",
    },
    {
      Icon: FaBookOpen,
      Name: t("BibTeX (.bib)"),
      Desc: "Every journal article, conference paper, and book chapter with DOIs.",
      Run: () => RunExport(BuildBibTeX, "Hossam_Magdy_Balaha_Publications.bib", "text/plain;charset=utf-8", "BibTeX", t),
    },
    {
      Icon: FaStar,
      Name: t("Starred BibTeX (.bib)"),
      Desc: "Only the publications starred on the Publications page — build a tailored reading list's citations.",
      Run: () => {
        // The starred titles live in localStorage (set by the star
        // buttons); build BibTeX entries for the matching publications.
        let starred;
        try {
          starred = JSON.parse(window.localStorage.getItem("cv-starred-pubs") || "[]");
        } catch {
          starred = [];
        }
        const entries = BuildStarredBibTeX(starred);
        if (!entries) {
          toast.error(t("No starred publications yet — star a few on the Publications page first."));
          return;
        }
        RunExport(() => entries, "Hossam_Magdy_Balaha_Starred.bib", "text/plain;charset=utf-8", "Starred BibTeX", t);
      },
    },
    {
      Icon: FaFileAlt,
      Name: t("RIS (.ris)"),
      Desc: "Import the full publication list into Zotero, EndNote, or Mendeley.",
      Run: () => RunExport(BuildRIS, "Hossam_Magdy_Balaha_Publications.ris", "text/plain;charset=utf-8", "RIS", t),
    },
    {
      Icon: FaFileCsv,
      Name: t("Publications (.csv)"),
      Desc: "A spreadsheet-ready table of type, venue, year, DOI, and URL.",
      Run: () => RunExport(BuildPublicationsCSV, "Hossam_Magdy_Balaha_Publications.csv", "text/csv;charset=utf-8", "CSV", t),
    },
    {
      Icon: FaFileCode,
      Name: t("JSON Resume"),
      Desc: "The standard schema (jsonresume.org) for resume tooling and pipelines.",
      Run: () => RunExport(() => JSON.stringify(BuildJSONResume(), null, 2), "Hossam_Magdy_Balaha_Resume.json", "application/json", "JSON Resume", t),
    },
    {
      Icon: FaMarkdown,
      Name: t("Markdown CV"),
      Desc: "The complete CV as portable Markdown — perfect for GitHub profiles and READMEs.",
      Run: () => RunExport(BuildMarkdownCV, "Hossam_Magdy_Balaha_CV.md", "text/markdown;charset=utf-8", "Markdown CV", t),
    },
    {
      Icon: FaAddressBook,
      Name: t("vCard (.vcf)"),
      Desc: "Save the contact card straight into a phone or mail client's address book.",
      Run: () => RunExport(BuildVCard, "Hossam_Magdy_Balaha.vcf", "text/vcard;charset=utf-8", "vCard", t),
    },
    {
      Icon: FaPrint,
      Name: t("Print / Save as PDF"),
      Desc: "A clean print stylesheet — no sidebars, no toolbars, just the CV content.",
      Run: () => window.print(),
    },
  ];

  // Render the export center layout.
  return (
    <div>
      <Seo
          Description="Download the CV of Hossam Magdy Balaha in Word, BibTeX, RIS, CSV, JSON Resume, Markdown, or vCard format, generate citations, a tailored cover letter, or print a clean view."
          Title="Export Center"
      />
      <PageHeader
          Subtitle="Every CV download and sharing tool in one place: ATS-ready Word, citation formats, data files, badges, and the letter generator."
          Title="Export Center"
      />

      {/* 1. The download cards. */}
      <section className="export-section">
        <h2 className="result-group-label" id="downloads"><FaDownload aria-hidden="true"/> {t("Downloads & Exports")}</h2>
        <div className="export-grid">
          {exportCards.map((card, index) => (
            <Reveal delay={index * 35} key={card.Name}>
              {card.Custom === "word" ? (
                /* The Word card carries two distinct actions: the primary
                   button downloads the actual file with the default
                   layout, and the secondary button opens the customizer
                   (the live-preview editor modal). */
                <div className="card export-card export-card-word">
                  <div className="export-card-head">
                    <span className="export-icon"><card.Icon aria-hidden="true"/></span>
                    <div className="export-card-titles">
                      <span className="export-name">{card.Name}</span>
                      <span className="export-desc">{t(card.Desc)}</span>
                    </div>
                  </div>
                  <div className="export-card-actions">
                    <button
                        className="btn-primary"
                        disabled={busy}
                        onClick={HandleWordDirectDownload}
                        type="button"
                    >
                      {busy ? <span aria-hidden="true" className="btn-spinner"/> : <FaDownload aria-hidden="true"/>}
                      {t("Download the file")}
                    </button>
                    <button
                        className="btn-ghost"
                        onClick={() => setWordOpen(true)}
                        type="button"
                    >
                      <FaSlidersH aria-hidden="true"/> {t("Customize first")}
                    </button>
                  </div>
                </div>
              ) : (
                <button className="card export-card" onClick={card.Run} type="button">
                  <span className="export-icon"><card.Icon aria-hidden="true"/></span>
                  <span className="export-name">{card.Name}</span>
                  <span className="export-desc">{t(card.Desc)}</span>
                </button>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* The machine feeds, generated at build time from the shared data. */}
      <p className="freshness-row" style={{ marginTop: -8 }}>
        <span className="mini-meta">{t("Follow new publications:")}</span>
        <a className="freshness-chip freshness-link" href="rss.xml" target="_blank" rel="noopener noreferrer">{t("RSS feed")}</a>
        <a className="freshness-chip freshness-link" href="feed.json" target="_blank" rel="noopener noreferrer">{t("JSON feed")}</a>
      </p>

      {/* 2. The citation formatter. */}
      <section className="card export-tool" id="citation-formatter">
        <h2 className="card-title" id="citation-formatter"><FaQuoteRight aria-hidden="true"/> {t("Citation Formatter")}</h2>
        <p className="export-desc">
          {t("Pick any journal article and a citation style — the formatted citation updates live and copies in one click.")}
        </p>
        <div className="citation-tool">
          <label>
            <span>{t("Publication")}</span>
            <select
                aria-label="Pick a publication"
                onChange={(event) => setPaperIndex(Number(event.target.value))}
                value={paperIndex}
            >
              {Papers.map((paper, index) => (
                <option key={paper.Title} value={index}>{paper.Title.slice(0, 80)}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{t("Style")}</span>
            <select
                aria-label="Pick a citation style"
                onChange={(event) => setStyle(event.target.value)}
                value={style}
            >
              <option value="apa">APA</option>
              <option value="ieee">IEEE</option>
              <option value="vancouver">Vancouver</option>
              <option value="bibtex">BibTeX</option>
            </select>
          </label>
          <button
              className="btn-ghost citation-copy-btn"
              onClick={() => CopyBuilt(
                () => (style === "bibtex" ? BuildBibTeXEntry(Papers[paperIndex]) : citationText),
                "citation",
                t,
              )}
              type="button"
          >
            <FaCopy aria-hidden="true"/> {t("Copy citation")}
          </button>
        </div>
        <div className="citation-output">{citationText}</div>
      </section>

      {/* 3. The metrics snippet + embed badges. */}
      <section className="export-tool-grid" id="metrics-and-badges">
        <div className="card export-tool">
          <h2 className="card-title" id="metrics-snippet"><FaChartLine aria-hidden="true"/> {t("Metrics Snippet")}</h2>
          <p className="export-desc">{t("One line with the live citation metrics, ready to paste anywhere.")}</p>
          <div className="citation-output citation-output-sm">{BuildMetricsLine()}</div>
          <button className="btn-ghost" onClick={() => CopyBuilt(BuildMetricsLine, "metrics line", t)} type="button">
            <FaCopy aria-hidden="true"/> {t("Copy metrics line")}
          </button>
        </div>
        <div className="card export-tool">
          <h2 className="card-title" id="embed-badges"><FaCode aria-hidden="true"/> {t("Embed Badges")}</h2>
          <p className="export-desc">{t("Live citation-stat badges (shields.io) to embed in GitHub READMEs or websites.")}</p>
          <div className="citation-output citation-output-sm"><code>{BuildEmbedBadge()}</code></div>
          <button className="btn-ghost" onClick={() => CopyBuilt(BuildEmbedBadge, "embed badge", t)} type="button">
            <FaCopy aria-hidden="true"/> {t("Copy embed snippet")}
          </button>
        </div>
      </section>

      {/* 4. The cover letter generator with a live preview. */}
      <section className="card export-letter" id="cover-letter-generator">
        <h2 className="card-title" id="cover-letter-generator"><FaEnvelopeOpenText aria-hidden="true"/> {t("Cover Letter Generator")}</h2>
        <p className="export-desc">
          Fill in the target role and institution — the letter is composed live from the profile data,
          publication record, and citation metrics, and updates as you type.
        </p>
        <div className="letter-layout">
          <div className="letter-form">
            <label>
              <span>{t("Target role")}</span>
              <input
                  onChange={(event) => UpdateField("TargetRole", event.target.value)}
                  placeholder={t("e.g., Postdoctoral Researcher in Medical AI")}
                  type="text"
                  value={form.TargetRole}
              />
            </label>
            <label>
              <span>{t("Institution / company")}</span>
              <input
                  onChange={(event) => UpdateField("Institution", event.target.value)}
                  placeholder={t("e.g., Stanford University")}
                  type="text"
                  value={form.Institution}
              />
            </label>
            <label>
              <span>{t("Focus area (optional)")}</span>
              <input
                  onChange={(event) => UpdateField("Focus", event.target.value)}
                  placeholder={t("e.g., digital pathology and explainable AI")}
                  type="text"
                  value={form.Focus}
              />
            </label>
            <label>
              <span>{t("Extra highlights (optional)")}</span>
              <input
                  onChange={(event) => UpdateField("Highlight", event.target.value)}
                  placeholder={t("e.g., Top 2% scientist globally (Stanford/Elsevier)")}
                  type="text"
                  value={form.Highlight}
              />
            </label>
            <div className="letter-actions">
              <button
                  className="btn-primary"
                  onClick={() => RunExport(() => letter, "Hossam_Magdy_Balaha_Cover_Letter.txt", "text/plain;charset=utf-8", "Cover letter")}
                  type="button"
              >
                <FaDownload aria-hidden="true"/> {t("Download .txt")}
              </button>
              <button className="btn-ghost" onClick={() => CopyBuilt(() => letter, "cover letter")} type="button">
                <FaCopy aria-hidden="true"/> {t("Copy to clipboard")}
              </button>
            </div>
          </div>
          {/* The live letter preview styled like a printed page. */}
          <div className="letter-preview-wrap" aria-label="Live cover letter preview">
            <div className="letter-preview-bar">Live letter preview</div>
            <pre className="letter-preview">{letter}</pre>
          </div>
        </div>
      </section>

      {/* 5. The email composer. */}
      <section className="card export-tool" id="email-composer">
        <h2 className="card-title" id="email-composer"><FaEnvelope aria-hidden="true"/> {t("Email Composer")}</h2>
        <p className="export-desc">
          Start from a template, edit freely, then open your mail client with everything pre-filled.
        </p>
        <div className="citation-tool">
          {Object.entries(EmailTemplates).map(([key]) => (
            <button
                aria-pressed={template === key}
                className={"chip" + (template === key ? " active" : "")}
                key={key}
                onClick={() => UpdateTemplate(key)}
                type="button"
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
        <div className="composer-form">
          <label>
            <span>{t("Subject")}</span>
            <input
                aria-label="Email subject"
                onChange={(event) => setEmailSubject(event.target.value)}
                type="text"
                value={emailSubject}
            />
          </label>
          <label>
            <span>{t("Message")}</span>
            <textarea
                aria-label="Email message"
                onChange={(event) => setEmailBody(event.target.value)}
                rows={7}
                value={emailBody}
            />
          </label>
        </div>
        <div className="letter-actions">
          <a
              className="btn-primary composer-open"
              href={"mailto:hmbala01@louisville.edu?subject=" + encodeURIComponent(emailSubject) + "&body=" + encodeURIComponent(emailBody)}
          >
            {t("Open in mail client")}
          </a>
          <button className="btn-ghost" onClick={() => CopyBuilt(() => emailBody, "message")} type="button">
            <FaCopy aria-hidden="true"/> {t("Copy message")}
          </button>
        </div>
      </section>

      {/* 6. The random paper explorer. */}
      <section className="card export-tool">
        <h2 className="card-title" id="random-paper"><FaDice aria-hidden="true"/> {t("Random Paper Explorer")}</h2>
        <p className="export-desc">
          {t("Discover a random publication from the")} {Papers.length} {t("journal articles — a quick way to sample the research.")}
        </p>
        <div className="letter-actions">
          <button className="btn-primary" onClick={() => setRandomPaper(PickRandomPublication())} type="button">
            <FaDice aria-hidden="true"/> {t("Pick a random paper")}
          </button>
          {randomPaper ? (
            <button
                className="btn-ghost"
                onClick={() => navigate("/publications#pub-" + PublicationSlug(randomPaper.Title))}
                type="button"
            >
              <FaBookOpen aria-hidden="true"/> {t("Browse this paper")}
            </button>
          ) : null}
        </div>
        {randomPaper ? (
          <div className="random-paper-card">
            <strong>{randomPaper.Title}</strong>
            <span className="wp-meta"> {randomPaper.Venue} · {randomPaper.Time}</span>
            <div className="link-row" style={{ marginTop: 8 }}>
              {(randomPaper.Links || []).map((link) => (
                <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                  <span className="link-chip">{link.Label}</span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 7. The live CV QR card. */}
      <section className="card export-qr">
        <h2 className="card-title" id="live-cv-qr"><FaQrcode aria-hidden="true"/> {t("Share the Live CV")}</h2>
        <p className="export-desc">
          The QR code in the share menu (or the floating actions button) always points to the live online CV —
          scan it from a poster, a slide, or a business card, or download it as a PNG for print.
        </p>
      </section>

      {/* The Word options modal with the live preview. */}
      <WordOptionsModal Busy={busy} OnClose={() => setWordOpen(false)} OnDownload={HandleWordDownload} Open={wordOpen}/>
    </div>
  );
}
