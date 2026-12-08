// Build-time crawlable content snapshot for the modern CV app.
//
// This component is rendered to static HTML by scripts/PrerenderSeo.mjs
// right after the vite build and injected into dist/modern/index.html
// inside #root. The React app replaces it when it mounts, but search
// engine crawlers (and visitors without JavaScript) see the complete,
// link-rich CV content in the initial HTML — the strongest single SEO
// lever for a hash-routed SPA, which otherwise exposes one empty div.
//
// Constraints, deliberately:
//   - no imports beyond the shared data files (no CSS, router, icons, or
//     browser APIs) so it renders identically in Node at build time;
//   - only external https:// links plus the bundled avatar.jpg, so the
//     repository's link validator stays green;
//   - the same class names as the live app (hero, card, …) so the
//     snapshot is already styled when it flashes before hydration.
import {
  BookChapters,
  Books,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Profile,
  Projects,
  ScholarRankings,
  ScholarService,
  ScholarStats,
  Site,
  Skills,
} from "@/Data/DataIndex";

// Pull the four-digit year out of a time text.
function YearOf(Entry) {
  const match = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// Extract the first DOI link from an entry's links.
function DoiOf(Entry) {
  const link = (Entry.Links || []).find((item) => (item.Url || "").includes("doi.org"));
  return link ? link.Url : "";
}

// Export the snapshot component rendered at build time.
export default function SeoSnapshot() {
  // Render the complete, crawlable CV content.
  return (
    <div>
      {/* The hero block: name, roles, and photo. */}
      <section className="hero">
        <div className="hero-inner">
          <img alt="Portrait of Hossam Magdy Balaha" className="hero-avatar" src="avatar.jpg"/>
          <div>
            <h1 className="hero-name">Hossam Magdy Balaha</h1>
            <p className="hero-title">{Profile.Headline}</p>
            <p className="hero-secondary">{Profile.SecondaryHeadline}</p>
            <p>
              Artificial Intelligence Engineer • Senior Full Stack Web and Cross-platform Mobile
              Developer/Instructor • Freelancer
            </p>
          </div>
        </div>
      </section>

      {/* The headline scholar statistics. */}
      <div className="stat-grid">
        <div className="stat-card"><span className="stat-value">{ScholarStats.Citations}</span><span className="stat-label">Citations</span></div>
        <div className="stat-card"><span className="stat-value">{ScholarStats.HIndex}</span><span className="stat-label">H-Index</span></div>
        <div className="stat-card"><span className="stat-value">{ScholarStats.I10Index}</span><span className="stat-label">i10-Index</span></div>
        <div className="stat-card"><span className="stat-value">{Papers.length + ConferencePapers.length + BookChapters.length}</span><span className="stat-label">Publications</span></div>
      </div>

      {/* The professional summary. */}
      <article className="card">
        <h2 className="card-title">Professional Summary</h2>
        <p>{Profile.Summary}</p>
        <p>{Profile.Biography}</p>
      </article>

      {/* Education and experience. */}
      <article className="card">
        <h2 className="card-title">Education</h2>
        {(Profile.Education || []).map((degree) => (
          <p key={degree.Title}><strong>{degree.Title}</strong> — {degree.Org} ({degree.Time})</p>
        ))}
        <h2 className="card-title">Experience</h2>
        {(Profile.Experience || []).map((role) => (
          <p key={role.Title}><strong>{role.Title}</strong> — {role.Org} ({role.Time})</p>
        ))}
      </article>

      {/* The complete publication list with DOIs. */}
      <article className="card">
        <h2 className="card-title">Publications ({Papers.length} journal articles, {ConferencePapers.length} conference papers, {BookChapters.length} book chapters)</h2>
        <ul>
          {Papers.map((paper) => (
            <li key={paper.Title}>
              {paper.Title} — {paper.Venue} ({YearOf(paper)}).{" "}
              {DoiOf(paper) ? <a href={DoiOf(paper)} rel="noopener noreferrer">{DoiOf(paper)}</a> : null}
            </li>
          ))}
          {ConferencePapers.map((paper) => (
            <li key={paper.Title}>
              {paper.Title} — {paper.Venue} ({YearOf(paper)}).{" "}
              {DoiOf(paper) ? <a href={DoiOf(paper)} rel="noopener noreferrer">{DoiOf(paper)}</a> : null}
            </li>
          ))}
          {BookChapters.map((chapter) => (
            <li key={chapter.Title}>
              {chapter.Title} — {chapter.Venue} ({YearOf(chapter)}).
            </li>
          ))}
        </ul>
      </article>

      {/* The authored books with publisher links. */}
      <article className="card">
        <h2 className="card-title">Authored Books</h2>
        {Books.map((book) => (
          <p key={book.Title}>
            <strong>{book.Title}</strong> — {book.Venue} ({YearOf(book)}).{" "}
            {(book.Links || []).map((link) => (
              <span key={link.Url}><a href={link.Url} rel="noopener noreferrer">{link.Label}</a> </span>
            ))}
          </p>
        ))}
      </article>

      {/* The open-source projects with repository links. */}
      <article className="card">
        <h2 className="card-title">Projects, Codes &amp; Datasets ({Projects.length})</h2>
        <ul>
          {Projects.map((project) => (
            <li key={project.Title}>
              <strong>{project.Title}</strong>
              {project.Badge && project.Badge.Text ? " — " + project.Badge.Text : ""}{" "}
              {(project.Links || []).map((link) => (
                <span key={link.Url}>[<a href={link.Url} rel="noopener noreferrer">{link.Label}</a>] </span>
              ))}
            </li>
          ))}
        </ul>
      </article>

      {/* The skills and tools categories. */}
      <article className="card">
        <h2 className="card-title">Skills &amp; Tools</h2>
        {Skills.map((category) => (
          <p key={category.Category}><strong>{category.Category}:</strong> {category.Items.join(", ")}</p>
        ))}
      </article>

      {/* The talks and certifications summaries. */}
      <article className="card">
        <h2 className="card-title">Talks &amp; Conferences</h2>
        {ConferenceTalks.map((talk) => (
          <p key={talk.Title}><strong>{talk.Title}</strong> — {talk.Venue}</p>
        ))}
        <h2 className="card-title">Certifications &amp; Examinations ({Certifications.length + CareerCertifications.length})</h2>
        <ul>
          {[...Certifications, ...CareerCertifications].map((cert) => (
            <li key={cert.Title}>{cert.Title} — {cert.Issuer} ({cert.Time})</li>
          ))}
        </ul>
      </article>

      {/* The awards and scholar rankings. */}
      <article className="card">
        <h2 className="card-title">Awards &amp; Honors</h2>
        <ul>
          {(Profile.Awards || []).map((award) => (
            <li key={award.Title}><strong>{award.Title}</strong> — {award.Org} ({award.Time})</li>
          ))}
        </ul>
        <h2 className="card-title">{ScholarRankings.Title}</h2>
        <p>{ScholarRankings.Stats.map((stat) => stat.Label + ": " + stat.Value).join(" • ")}</p>
      </article>

      {/* The editorial and peer-review service record. */}
      <article className="card">
        <h2 className="card-title">Editorial &amp; Review</h2>
        {ScholarService.EditorialRoles.map((role) => (
          <p key={role.Title}><strong>{role.Title}</strong> — {role.Org} ({role.Time}). {role.Description}</p>
        ))}
        <h2 className="card-title">Journals Served ({ScholarService.JournalsServed.length})</h2>
        <p>
          {ScholarService.JournalsServed.map((journal) => (
            <span key={journal.Name}><a href={journal.Url} rel="noopener noreferrer">{journal.Name}</a> ({journal.Publisher}) · </span>
          ))}
        </p>
      </article>

      {/* The contact details and professional profiles. */}
      <article className="card">
        <h2 className="card-title">Contact &amp; Profiles</h2>
        <ul>
          {(Profile.Contact || []).map((item) => (
            <li key={item.Text}>{item.Text}</li>
          ))}
        </ul>
        <p>
          {(Profile.Socials || []).map((social) => (
            <span key={social.Url}><a href={social.Url} rel="noopener noreferrer">{social.Label}</a> · </span>
          ))}
          <a href="https://scholar.google.com/citations?user=S_EDE0QAAAAJ&amp;hl=en" rel="noopener noreferrer">Google Scholar</a>
        </p>
        <p>
          <a href={Site.BaseUrl} rel="noopener noreferrer">{Site.BaseUrl}</a> — the online CV of
          Hossam Magdy Balaha.
        </p>
      </article>
    </div>
  );
}
