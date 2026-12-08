// The one-click export bundle: zips the Word CV plus every text format
// (BibTeX, RIS, CSV, JSON Resume) into a single .zip using the same
// vendored JSZip the Word pipeline already ships.
import {
  BuildBibTeX,
  BuildJSONResume,
  BuildPublicationsCSV,
  BuildRIS,
} from "@/Utils/Exports";
import { BuildWordHtml, DefaultWordOptions, LoadExportImages } from "@/Utils/WordExport";

// Track the in-flight JSZip load so concurrent calls share it.
let JzipPromise = null;

// Resolve the global JSZip factory, loading the vendored script once.
function LoadJzip() {
  if (window.JSZip) {
    return Promise.resolve(window.JSZip);
  }
  if (!JzipPromise) {
    const baseUrl = import.meta.env.BASE_URL || "/";
    JzipPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = baseUrl + "vendor/jszip.min.js";
      script.onload = () => (window.JSZip ? resolve(window.JSZip) : reject(new Error("JSZip did not initialize")));
      script.onerror = () => reject(new Error("Failed to load JSZip"));
      document.head.appendChild(script);
    });
    JzipPromise.catch(() => {
      JzipPromise = null;
    });
  }
  return JzipPromise;
}

// Load html-docx-js through the same loader the Word export uses.
function LoadHtmlDocx() {
  if (window.htmlDocx) {
    return Promise.resolve(window.htmlDocx);
  }
  const baseUrl = import.meta.env.BASE_URL || "/";
  const loadScript = (src) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = baseUrl + src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load " + src));
    document.head.appendChild(script);
  });
  return loadScript("vendor/jszip.min.js")
    .then(() => loadScript("vendor/html-docx-js.min.js"))
    .then(() => {
      if (!window.htmlDocx) {
        throw new Error("html-docx-js did not initialize");
      }
      return window.htmlDocx;
    });
}

// Build and download the complete bundle as one zip.
export async function DownloadExportBundle(WordOptions) {
  // Resolve the libraries and the export images once.
  const Jzip = await LoadJzip();
  const htmlDocx = await LoadHtmlDocx();
  const Images = await LoadExportImages();
  // Compose the archive.
  const zip = new Jzip();
  const docxBlob = htmlDocx.asBlob(BuildWordHtml({ ...DefaultWordOptions, ...WordOptions, Images }));
  zip.file("Hossam_Magdy_Balaha_CV.docx", docxBlob);
  zip.file("publications.bib", BuildBibTeX());
  zip.file("publications.ris", BuildRIS());
  zip.file("publications.csv", BuildPublicationsCSV());
  zip.file("resume.json", JSON.stringify(BuildJSONResume(), null, 2) + "\n");
  zip.file(
    "README.txt",
    "Hossam Magdy Balaha — Online CV export bundle\n" +
    "===========================================\n\n" +
    "Contents:\n" +
    "- Hossam_Magdy_Balaha_CV.docx  the full Word CV\n" +
    "- publications.bib              BibTeX references (journal + conference + chapters)\n" +
    "- publications.ris              RIS references for reference managers\n" +
    "- publications.csv              the publications table as CSV\n" +
    "- resume.json                   the JSON Resume profile\n\n" +
    "Generated from hossambalaha.github.io.\n",
  );
  const blob = await zip.generateAsync({ type: "blob" });
  // Save the archive through a temporary anchor download.
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Hossam_Magdy_Balaha_CV_Bundle.zip";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
