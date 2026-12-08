// The teaching syllabus viewer: a modal that opens for one teaching
// course and shows its full outline — role, terms, playlist and resource
// links, plus the matching educational-content course description when
// the same course number exists on the YouTube side.
import { useEffect } from "react";

import { UseScrollLock } from "@/Hooks/UseScrollLock";
import { FaCalendarAlt, FaExternalLinkAlt, FaGraduationCap, FaLanguage, FaTimes, FaYoutube } from "react-icons/fa";

import { EducationalContent } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Match a teaching course to its educational-content twin by course code
// (e.g., "BE 544" appears on both sides of the data).
function FindCoursePair(course) {
  // Mine the leading course code, like "BE 544", from the title.
  const match = String(course.Title || "").match(/^([A-Z]{2,4})\s*(\d{3})/);
  if (!match) {
    return null;
  }
  const code = (match[1] + " " + match[2]).toLowerCase();
  return EducationalContent.Courses.find((item) => item.Title.toLowerCase().includes(code)) || null;
}

// Render the syllabus modal for the given teaching course.
export default function SyllabusModal({ Course, OnClose }) {
  // Lock the background page scroll while this overlay is open.
  UseScrollLock(!!Course);
  const { t } = useLang();
  // Close on the Escape key while open.
  useEffect(() => {
    if (!Course) {
      return undefined;
    }
    function OnKeyDown(event) {
      if (event.key === "Escape") {
        OnClose();
      }
    }
    document.addEventListener("keydown", OnKeyDown);
    return () => document.removeEventListener("keydown", OnKeyDown);
  }, [Course, OnClose]);

  // Render nothing when no course is selected.
  if (!Course) {
    return null;
  }
  const twin = FindCoursePair(Course);
  const playlists = (Course.Links || []).filter((link) => /youtube\.com|youtu\.be/i.test(link.Url));
  const repositories = (Course.Links || []).filter((link) => /github\.com/i.test(link.Url));

  // Render the outline: header, meta rows, the outline list, and the
  // resource links.
  return (
    <div aria-modal="true" className="word-modal-scrim" onClick={OnClose} role="dialog">
      <div className="syllabus-modal" onClick={(event) => event.stopPropagation()}>
        <header className="word-modal-header">
          <h3 className="word-modal-title">
            <FaGraduationCap aria-hidden="true"/> {t("Course Syllabus")}
          </h3>
          <button aria-label={t("Close the syllabus")} className="icon-btn" onClick={OnClose} type="button">
            <FaTimes/>
          </button>
        </header>
        <div className="syllabus-body">
          <h4 className="syllabus-course">{Course.Title}</h4>
          <p className="xp-org">{Course.Org}</p>
          <ul className="mini-list syllabus-meta">
            {(Course.Details || []).slice(0, 2).map((detail) => (
              <li key={detail}>
                <FaCalendarAlt aria-hidden="true"/>
                <span>{detail}</span>
              </li>
            ))}
            {twin ? (
              <li>
                <FaLanguage aria-hidden="true"/>
                <span>
                  <span className="mini-meta">{t("Language: ")}</span><span> {twin.Language || "English"}
                  {twin.Term ? " · " + twin.Term : ""}
                  {twin.Level ? " · " + twin.Level : ""}
                </span>
              </span>
            </li>
          ) : null}
          </ul>
          {twin && twin.Description ? (
            <div className="syllabus-block">
              <h5>{t("Overview")}</h5>
              <p>{twin.Description}</p>
            </div>
          ) : null}
          <div className="syllabus-block">
            <h5>{t("Outline & Resources")}</h5>
            <p className="syllabus-note">
              The full recorded outline lives in the course playlist — every lecture video,
              in order, with the lab materials where published.
            </p>
            <div className="link-row">
              {playlists.map((link) => (
                <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                  <span className="link-chip"><FaYoutube aria-hidden="true"/> {t("Playlist")}</span>
                </a>
              ))}
              {repositories.map((link) => (
                <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                  <span className="link-chip"><FaExternalLinkAlt aria-hidden="true"/> {t("Materials")}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
