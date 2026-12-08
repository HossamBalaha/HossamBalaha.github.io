// The Experience & Education page: professional experience, education
// (with the WES-verified badge), languages, teaching experience, graduate
// mentorship, and the earlier instructional roles — every classic section
// carried over, in a crafted card layout with filters on the long lists.
import { useMemo, useState } from "react";

import { UseAnchorFlash } from "@/Hooks/UseAnchorFlash";
import { PublicationSlug } from "@/Utils/Exports";
import {
  FaAward,
  FaChalkboardTeacher,
  FaGlobeAmericas,
  FaGraduationCap,
  FaLanguage,
  FaLink,
  FaUsers,
} from "react-icons/fa";

import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import SyllabusModal from "@/Components/SyllabusModal";
import PageAnalytics from "@/Components/PageAnalytics";
import { FilterBar, PageHeader } from "@/Components/Ui";
import {
  EducationalContent,
  ExtractYear,
  FilterByQuery,
  InstructorRoles,
  Languages,
  Mentorships,
  Profile,
  Teaching,
} from "@/Data/DataIndex";
import { FaPlayCircle } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";

// One educational-content course card body with its lazy playlist embed:
// the first click swaps the poster for a privacy-friendly iframe.
function CourseEmbed({ Course }) {
  const { t } = useLang();
  // Hold whether the embed has been activated.
  const [playing, setPlaying] = useState(false);
  const playlist = (Course.Links || []).find((link) => /youtube\.com|youtu\.be/i.test(link.Url));
  if (!playlist) {
    return null;
  }
  const id = String(playlist.Url).match(/list=([A-Za-z0-9_-]+)/);
  const embed = id ? "https://www.youtube-nocookie.com/embed/videoseries?list=" + id[1] : "";
  if (!embed) {
    return null;
  }
  // Render the poster button or the activated iframe.
  return playing ? (
    <div className="talk-embed">
      <iframe
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          frameBorder="0"
          src={embed}
          title={Course.Title + " — playlist"}
      />
    </div>
  ) : (
    <button className="talk-poster" onClick={() => setPlaying(true)} type="button">
      <span className="talk-poster-play"><FaPlayCircle aria-hidden="true"/></span>
      <span>{t("Watch the playlist — loads on click")}</span>
    </button>
  );
}

// Give a teaching-course link a contextual label: the shared data uses
// the generic "Click to Open" label, so derive a meaningful one from the
// URL (playlist, repository, or page) exactly like the classic's aria text.
function TeachingLinkLabel(link) {
  // YouTube links become "Playlist" chips (with the URL's context kept).
  if (/youtube\.com|youtu\.be/i.test(link.Url || "")) {
    return "YouTube Playlist";
  }
  // GitHub links become "Repository" chips.
  if (/github\.com/i.test(link.Url || "")) {
    return "GitHub Repo";
  }
  // Any other link keeps its own label.
  return link.Label || "Open";
}

// The teaching entries carry several playlists (one per term); the chip
// labels stay distinguishable by pairing each YouTube link, in order, with
// the matching "YouTube Playlist Link - <term>" context line from the
// entry's details — e.g., "Playlist — Spring 2026 (Recorded)".
function TeachingLinks(course) {
  const terms = (course.Details || [])
    .map((detail) => String(detail).match(/^YouTube Playlist Link\s*-\s*([^:]+):/i))
    .filter(Boolean)
    .map((match) => match[1].trim());
  let playlistIndex = 0;
  return (course.Links || []).map((link, linkIndex) => {
    let label = TeachingLinkLabel(link);
    if (/youtube\.com|youtu\.be/i.test(link.Url || "")) {
      const term = terms[playlistIndex];
      playlistIndex += 1;
      if (term) {
        label = "Playlist — " + term;
      }
    }
    return { Label: label, Url: link.Url, _key: link.Url + "-" + linkIndex };
  });
}

// Render the Experience & Education page component.
export default function ExperiencePage() {
  const { t } = useLang();
  // The filters for the two long lists.
  const [teachQuery, setTeachQuery] = useState("");
  const [teachYear, setTeachYear] = useState("");
  const [mentorQuery, setMentorQuery] = useState("");
  // The teaching course whose syllabus is open (the syllabus viewer).
  const [syllabusCourse, setSyllabusCourse] = useState(null);

  // Deep-link flash: a picked search result (#exp-<slug> or #edu-<slug>)
  // clears the teaching and mentorship filters so every card stays
  // reachable, then centers and flashes the target card.
  UseAnchorFlash(["exp", "edu"], () => {
    setTeachQuery("");
    setTeachYear("");
    setMentorQuery("");
  });

  // Derive the filterable teaching and mentorship lists.
  const teachYears = useMemo(() => {
    // The years mined from the teaching details (role and terms lines).
    const years = new Set();
    for (const course of Teaching) {
      for (const detail of course.Details || []) {
        const year = ExtractYear(detail);
        if (year) {
          years.add(year);
        }
      }
    }
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, []);
  const filteredTeaching = useMemo(() => {
    // Filter by the year term line first, then the free-text query.
    let list = Teaching;
    if (teachYear) {
      list = list.filter((course) => (course.Details || []).some((line) => line.includes(teachYear)));
    }
    return FilterByQuery(list, teachQuery);
  }, [teachQuery, teachYear]);
  const filteredMentorships = useMemo(
    () => FilterByQuery(Mentorships, mentorQuery),
    [mentorQuery],
  );

  // Derive the experience analytics datasets once from the shared data.
  const analytics = useMemo(() => {
    // The professional roles by year: current roles, instructor roles,
    // and mentorships stacked per calendar year.
    const yearMap = new Map();
    const AddRole = (timeText, field) => {
      const year = ExtractYear(timeText || "");
      if (!year) {
        return;
      }
      const row = yearMap.get(year) || { Label: year, Roles: 0, Teaching: 0, Mentorships: 0 };
      row[field] += 1;
      yearMap.set(year, row);
    };
    for (const role of Profile.Experience || []) {
      AddRole(role.Time, "Roles");
    }
    for (const role of InstructorRoles) {
      AddRole(role.Time, "Teaching");
    }
    for (const mentorship of Mentorships) {
      AddRole(mentorship.Time, "Mentorships");
    }
    const rolesByYear = Array.from(yearMap.values()).sort((a, b) => Number(a.Label) - Number(b.Label));
    // The teaching roles by academic year (from the term lines).
    const teachMap = new Map();
    for (const course of Teaching) {
      const termLine = (course.Details || []).find((line) => /terms?:/i.test(line));
      const years = (termLine || (course.Details || []).join(" ")).match(/(19|20)\d{2}/g) || [];
      const year = years.length ? years[years.length - 1] : "";
      if (year) {
        teachMap.set(year, (teachMap.get(year) || 0) + 1);
      }
    }
    const teachingByYear = Array.from(teachMap.entries())
      .map(([year, count]) => ({ Label: year, Courses: count }))
      .sort((a, b) => Number(a.Label) - Number(b.Label));
    // The mentorship status mix.
    const ongoing = Mentorships.filter((m) => /present/i.test(m.Time || "")).length;
    const mentorStatus = [
      { Label: "Ongoing", Value: ongoing },
      { Label: "Completed", Value: Mentorships.length - ongoing },
    ];
    // The course series by level.
    const levelMap = new Map();
    for (const course of EducationalContent.Courses || []) {
      const level = course.Level || "Other";
      levelMap.set(level, (levelMap.get(level) || 0) + 1);
    }
    const coursesByLevel = Array.from(levelMap.entries())
      .map(([level, count]) => ({ Label: level, Series: count }))
      .sort((a, b) => b.Series - a.Series);
    // The stat strip totals.
    const statsRow = [
      { Value: (Profile.Experience || []).length, Label: "Professional Roles" },
      { Value: (Profile.Education || []).length, Label: "Degrees" },
      { Value: Teaching.length, Label: "Courses Taught" },
      { Value: Mentorships.length, Label: "Students Mentored" },
      { Value: Languages.length, Label: "Languages" },
    ];
    return { statsRow, rolesByYear, teachingByYear, mentorStatus, coursesByLevel };
  }, []);

  // The chart cards for the experience analytics section.
  const analyticsCharts = [
    {
      Id: "roles-by-year",
      Type: "bar",
      Title: "Roles by Year",
      Note: "Professional roles, instructional roles, and mentorships stacked per year.",
      Data: analytics.rolesByYear,
      XKey: "Label",
      Series: [
        { Key: "Roles", Name: "Professional Roles" },
        { Key: "Teaching", Name: "Instructional Roles" },
        { Key: "Mentorships", Name: "Mentorships" },
      ],
      Stacked: true,
    },
    {
      Id: "teaching-by-year",
      Type: "bar",
      Title: "Teaching by Academic Year",
      Note: "Course sections and assistantships per teaching year.",
      Data: analytics.teachingByYear,
      XKey: "Label",
      Series: [{ Key: "Courses", Name: "Courses" }],
    },
    {
      Id: "mentorship-status",
      Type: "donut",
      Title: "Mentorship Status",
      Note: "Ongoing versus completed graduate mentorships.",
      Data: analytics.mentorStatus,
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Mentorships" }],
    },
    {
      Id: "courses-by-level",
      Type: "hbar",
      Title: "Course Series by Level",
      Note: "The educational content catalog by academic level and language.",
      Data: analytics.coursesByLevel,
      XKey: "Label",
      Series: [{ Key: "Series", Name: "Course series" }],
    },
  ];

  // Render the page sections; every heading carries an id so the
  // On-this-page rail can list them.
  return (
    <div>
      <Seo
          Description="The academic path of Hossam Magdy Balaha: Graduate Teaching and Research Assistant at the University of Louisville, Assistant Lecturer at Mansoura University, WES-verified degrees, 26 taught courses, 7+ educational course series, and 9 mentored graduate students."
          Title="Experience & Education"
      />
      <PageHeader
          Subtitle="Roles, degrees, languages, courses taught, and students mentored — the complete journey."
          Title="Experience & Education"
      />

      {/* 1. Professional experience. */}
      <h2 className="result-group-label" id="experience">{t("Experience")}</h2>
      <div className="xp-grid">
        {(Profile.Experience || []).map((role, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={role.Title}>
            <article className="card xp-card" id={"exp-" + PublicationSlug(role.Title)}>
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaAward/></span>
                <div>
                  <h3 className="xp-title">{role.Title}</h3>
                  <span className="xp-org">{role.Org}</span>
                </div>
              </div>
              <div className="xp-time">{role.Time}{role.TimeNote ? " " + role.TimeNote : ""}</div>
              {(role.Bullets || []).length ? (
                <ul className="xp-bullets">
                  {role.Bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 2. Education, with the WES-verified badge entry. */}
      <h2 className="result-group-label" id="education">{t("Education")}</h2>
      <div className="xp-grid">
        {(Profile.Education || []).map((degree, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={degree.Title}>
            <article className="card xp-card" id={"edu-" + PublicationSlug(degree.Title)}>
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaGraduationCap/></span>
                <div>
                  <h3 className="xp-title">{degree.Title}</h3>
                  <span className="xp-org">{degree.Org}</span>
                </div>
              </div>
              <div className="xp-time">{degree.Time}</div>
              {(degree.Bullets || []).length ? (
                <ul className="xp-bullets">
                  {degree.Bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
              {degree.BadgeImage ? (
                <div className="edu-badge">
                  <a href={degree.BadgeUrl} rel="noopener noreferrer" target="_blank">
                    <img alt="WES Verified International Academic Qualifications badge"
                         height={128}
                         loading="lazy"
                         src={degree.BadgeImage}
                         width={128}/>
                  </a>
                  <div className="edu-badge-links">
                    <a href={degree.BadgeUrl} rel="noopener noreferrer" target="_blank">
                      <FaLink aria-hidden="true"/> {t("Verification Badge")}
                    </a>
                    <a href={degree.BadgeEvidenceUrl} rel="noopener noreferrer" target="_blank">
                      <FaLink aria-hidden="true"/> {t("Badge Evidence")}
                    </a>
                  </div>
                </div>
              ) : null}
              {degree.Description ? (
                <p className="xp-desc">{degree.Description}</p>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 3. Languages. */}
      <h2 className="result-group-label" id="languages">{t("Languages")}</h2>
      <Reveal>
        <div className="card lang-row">
          {Languages.map((language) => (
            <span className="lang-chip" key={language.Name}>
              <FaLanguage aria-hidden="true"/>
              <strong>{language.Name}</strong>
              <span className="lang-level">{language.Level}</span>
            </span>
          ))}
        </div>
      </Reveal>

      {/* 4. Teaching experience, with keyword and year filters. */}
      <h2 className="result-group-label" id="teaching-experience">{t("Teaching Experience")}</h2>
      <FilterBar
          Count={filteredTeaching.length}
          OnQueryChange={setTeachQuery}
          OnYearChange={setTeachYear}
          Query={teachQuery}
          Year={teachYear}
          Years={teachYears}
      />
      <div className="xp-grid xp-grid-wide">
        {filteredTeaching.map((course, index) => (
          <Reveal delay={Math.min(index, 5) * 40} key={course.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaChalkboardTeacher/></span>
                <div>
                  <h3 className="xp-title">{course.Title}</h3>
                  <span className="xp-org">{course.Org}</span>
                </div>
              </div>
              <ul className="xp-details">
                {(course.Details || []).map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <div className="link-row">
                {TeachingLinks(course).map((link) => (
                  <a href={link.Url} key={link._key} rel="noopener noreferrer" target="_blank">
                    <span className="link-chip">{link.Label}</span>
                  </a>
                ))}
                <button
                    className="link-chip link-chip-btn"
                    onClick={() => setSyllabusCourse(course)}
                    type="button"
                >
                  <FaPlayCircle aria-hidden="true"/> {t("Syllabus")}
                </button>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {/* 5. Educational content & courses — the classic's YouTube-Courses. */}
      <h2 className="result-group-label" id="educational-content">{t("Educational Content & Courses")}</h2>
      <div className="stat-grid">
        {EducationalContent.Stats.map((stat) => (
          <div className="stat-card" key={stat.Label}>
            <span className="stat-value">{stat.Value}</span>
            <span className="stat-label">{stat.Label}</span>
          </div>
        ))}
      </div>
      <div className="xp-grid">
        {EducationalContent.Courses.map((course, index) => (
          <Reveal delay={Math.min(index, 5) * 40} key={course.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaPlayCircle/></span>
                <div>
                  <h3 className="xp-title">{course.Title}</h3>
                  <span className="xp-org">{[course.Language, course.Term, course.Level, course.Topic].filter(Boolean).join(" · ")}</span>
                </div>
              </div>
              {course.Description ? <p className="xp-desc">{course.Description}</p> : null}
              <CourseEmbed Course={course}/>
              {(course.Links || []).length ? (
                <div className="link-row">
                  {course.Links.map((link, linkIndex) => (
                    <a href={link.Url} key={link.Url + linkIndex} rel="noopener noreferrer" target="_blank">
                      <span className="link-chip">{link.Label}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 6. Graduate mentorship & co-supervision, filterable by student or topic. */}
      <h2 className="result-group-label" id="graduate-mentorship">{t("Graduate Mentorship & Co-Supervision")}</h2>
      <FilterBar Count={filteredMentorships.length} OnQueryChange={setMentorQuery} Query={mentorQuery}/>
      <div className="xp-grid">
        {filteredMentorships.map((student, index) => (
          <Reveal delay={Math.min(index, 5) * 40} key={student.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaUsers/></span>
                <div>
                  <h3 className="xp-title">{student.Title}</h3>
                  <span className="xp-org">{student.Org}</span>
                </div>
              </div>
              <div className="xp-time">
                {student.Time}
                <span className={"status-chip " + (/present/i.test(student.Time || "") ? "status-ongoing" : "status-completed")}>
                  {/present/i.test(student.Time || "") ? "Ongoing" : "Completed"}
                </span>
              </div>
              {student.Focus ? <p className="xp-focus">{student.Focus}</p> : null}
              {student.Description ? <p className="xp-desc">{student.Description}</p> : null}
              {(student.Bullets || []).length ? (
                <ul className="xp-bullets">
                  {student.Bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 7. The earlier work experience (the classic's Work Experience). */}
      <h2 className="result-group-label" id="work-experience">{t("Work Experience")}</h2>
      <div className="xp-grid">
        {InstructorRoles.map((role, index) => (
          <Reveal delay={Math.min(index, 5) * 40} key={role.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaGlobeAmericas/></span>
                <div>
                  <h3 className="xp-title">{role.Title}</h3>
                  <span className="xp-org">{role.Org}</span>
                </div>
              </div>
              <div className="xp-time">{role.Time}</div>
              {role.Description ? <p className="xp-desc">{role.Description}</p> : null}
              {/* The classic's technology tag chips, restored from the
                  structured TechTags field (the classic view renders the
                  same chips inline after each work-experience card). */}
              {(role.TechTags || []).length ? (
                <p className="xp-tech-row">
                  <span className="xp-tech-label">{t("Technologies")}:</span>
                  {role.TechTags.map((tag) => (
                    <span className="tech-tag" key={tag}>{tag}</span>
                  ))}
                </p>
              ) : null}
              {(role.Bullets || []).length ? (
                <ul className="xp-bullets">
                  {role.Bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* The teaching syllabus viewer. */}
      <SyllabusModal Course={syllabusCourse} OnClose={() => setSyllabusCourse(null)}/>

      {/* The page analytics: the academic journey at a glance. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="experience-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Experience & Education Analytics"
      />
    </div>
  );
}
