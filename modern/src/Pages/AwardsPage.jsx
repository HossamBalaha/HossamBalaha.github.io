// The Awards page: scientific awards and recognitions, plus the classic
// view's neighboring sections — communities and memberships, activities
// and volunteering, competitions, judging, and scientific academies.
import { useMemo } from "react";
import {
  FaBuilding,
  FaHandHoldingHeart,
  FaLandmark,
  FaTrophy,
} from "react-icons/fa";

import { EntryCard, PageHeader } from "@/Components/Ui";
import PageAnalytics from "@/Components/PageAnalytics";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Academies, Communities, Competitions, Galleries, Judgments, Profile, Volunteering } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Export the Awards page component.
export default function AwardsPage() {
  const { t } = useLang();
  // Derive the awards analytics datasets once from the shared data.
  const analytics = useMemo(() => {
    // The award years: titles carry the year in parentheses; the Time
    // field falls back when the title has none.
    const AwardYear = (award) => {
      const match = String(award.Title || "").match(/\((\d{4})/);
      if (match) {
        return match[1];
      }
      return String(award.Time || "").match(/(19|20)\d{2}/)?.[0] || "";
    };
    const yearMap = new Map();
    for (const award of Profile.Awards || []) {
      const year = AwardYear(award);
      if (year) {
        yearMap.set(year, (yearMap.get(year) || 0) + 1);
      }
    }
    const awardsByYear = Array.from(yearMap.entries())
      .map(([year, count]) => ({ Label: year, Awards: count }))
      .sort((a, b) => Number(a.Label) - Number(b.Label));
    // The awarding organizations (top eight by count).
    const orgMap = new Map();
    for (const award of Profile.Awards || []) {
      const org = String(award.Org || "").split(" (")[0];
      if (org) {
        orgMap.set(org, (orgMap.get(org) || 0) + 1);
      }
    }
    const awardsByOrg = Array.from(orgMap.entries())
      .map(([org, count]) => ({ Label: org.length > 26 ? org.slice(0, 24) + "…" : org, Value: count }))
      .sort((a, b) => b.Value - a.Value)
      .slice(0, 8);
    // The recognition timeline: awards, competitions, and judging by year.
    const timelineMap = new Map();
    const AddToTimeline = (year, field) => {
      if (!year) {
        return;
      }
      const row = timelineMap.get(year) || { Label: year, Awards: 0, Competitions: 0, Judging: 0 };
      row[field] += 1;
      timelineMap.set(year, row);
    };
    for (const award of Profile.Awards || []) {
      AddToTimeline(AwardYear(award), "Awards");
    }
    for (const competition of Competitions) {
      AddToTimeline(String(competition.Date || "").match(/(19|20)\d{2}/)?.[0] || "", "Competitions");
    }
    for (const judgment of Judgments) {
      AddToTimeline(String(judgment.Date || "").match(/(19|20)\d{2}/)?.[0] || "", "Judging");
    }
    const timeline = Array.from(timelineMap.values()).sort((a, b) => Number(a.Label) - Number(b.Label));
    // The stat strip totals.
    const statsRow = [
      { Value: (Profile.Awards || []).length, Label: "Awards & Honors" },
      { Value: Communities.length, Label: "Communities" },
      { Value: Volunteering.length, Label: "Volunteering Roles" },
      { Value: Academies.length, Label: "Academies & Workshops" },
      { Value: Competitions.length + Judgments.length, Label: "Competitions & Judging" },
    ];
    return { statsRow, awardsByYear, awardsByOrg, timeline };
  }, []);

  // The chart cards for the awards analytics section.
  const analyticsCharts = [
    {
      Id: "awards-by-year",
      Type: "bar",
      Title: "Awards by Year",
      Note: "Official scientific awards and honors by the year they were received.",
      Data: analytics.awardsByYear,
      XKey: "Label",
      Series: [{ Key: "Awards", Name: "Awards" }],
    },
    {
      Id: "awards-by-organization",
      Type: "hbar",
      Title: "Awards by Organization",
      Note: "The institutions and societies behind the honors.",
      Data: analytics.awardsByOrg,
      XKey: "Label",
      LabelWidth: 170,
      Series: [{ Key: "Value", Name: "Awards" }],
    },
    {
      Id: "recognition-timeline",
      Type: "bar",
      Title: "Recognition Timeline",
      Note: "Awards, competitions, and judging roles stacked by year.",
      Data: analytics.timeline,
      XKey: "Label",
      Series: [
        { Key: "Awards", Name: "Awards" },
        { Key: "Competitions", Name: "Competitions" },
        { Key: "Judging", Name: "Judging" },
      ],
      Stacked: true,
    },
  ];
  // Render one section per recognition group; every heading carries an id
  // for the On-this-page rail.
  return (
    <div>
      <Seo
          Description="Awards and honors of Hossam Magdy Balaha: University of Louisville Student Champion, Top 2% scientist globally (Stanford/Elsevier), Omicron Delta Kappa membership, volunteering, and IAPR best-track recognition."
          Title="Awards & Honors"
      />
      <PageHeader
          Subtitle="Scientific awards, honors, memberships, and activities."
          Title="Awards & Honors"
      />

      {/* 1. Official scientific awards. */}
      <h2 className="result-group-label" id="scientific-awards">{t("Official Scientific Awards")}</h2>
      <div className="timeline">
        {Profile.Awards.map((award, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={award.Title}>
            <div className="timeline-item">
              <EntryCard
                  Bullets={award.Bullets}
                  Meta={award.Time}
                  Title={award.Title}
                  Venue={award.Org}
              />
            </div>
          </Reveal>
        ))}
      </div>

      {/* 2. Communities and memberships. */}
      <h2 className="result-group-label" id="communities">{t("Communities")}</h2>
      <div className="xp-grid">
        {Communities.map((community, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={community.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaBuilding/></span>
                <div>
                  <h3 className="xp-title">{community.Title}</h3>
                  <span className="xp-org">{community.Org}</span>
                </div>
              </div>
              <div className="xp-time">{community.Time}</div>
              {community.Description ? <p className="xp-desc">{community.Description}</p> : null}
              {(community.Links || []).length ? (
                <div className="link-row">
                  {community.Links.slice(0, 4).map((link) => (
                    <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                      <span className="link-chip">{link.Label}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 3. Activities and volunteering. */}
      <h2 className="result-group-label" id="volunteering">{t("Activities & Volunteering")}</h2>
      <div className="xp-grid">
        {Volunteering.map((activity, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={activity.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaHandHoldingHeart/></span>
                <div>
                  <h3 className="xp-title">{activity.Title}</h3>
                  <span className="xp-org">{activity.Org}</span>
                </div>
              </div>
              <div className="xp-time">{activity.Time}</div>
              {activity.Description ? <p className="xp-desc">{activity.Description}</p> : null}
              {(activity.Links || []).length ? (
                <div className="link-row">
                  {activity.Links.slice(0, 4).map((link) => (
                    <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                      <span className="link-chip">{link.Label}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 4. Competitions and judging. */}
      <h2 className="result-group-label" id="competitions">{t("Competitions & Judging")}</h2>
      <Reveal>
        <div className="card">
          <ul className="mini-list">
            {Competitions.map((competition) => (
              <li key={competition.Name}>
                <FaTrophy aria-hidden="true"/>
                <span>
                  <strong>{competition.Name}</strong>
                  {competition.Date ? <span className="mini-meta"> — {competition.Date}</span> : null}
                </span>
              </li>
            ))}
            {Judgments.map((judgment) => (
              <li key={judgment.Title}>
                <FaLandmark aria-hidden="true"/>
                <span>
                  <strong>{judgment.Title}</strong>
                  {judgment.Date ? <span className="mini-meta"> — {judgment.Date}</span> : null}
                  {judgment.Location ? <span className="mini-meta"> · {judgment.Location}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      {/* 5. Scientific academies and workshops. */}
      <h2 className="result-group-label" id="academies">{t("Scientific Academies & Workshops")}</h2>
      <div className="xp-grid">
        {Academies.map((academy, index) => (
          <Reveal delay={Math.min(index, 5) * 50} key={academy.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaLandmark/></span>
                <div>
                  <h3 className="xp-title">{academy.Title}</h3>
                  <span className="xp-org">{academy.Org}</span>
                </div>
              </div>
              <div className="xp-time">{academy.Time}</div>
              {academy.Description ? <p className="xp-desc">{academy.Description}</p> : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* 6. The achievements gallery: the shared CV Achievements photo
          album preview (the classic view's "All Photos" section). */}
      {Galleries.PhotosAlbumUrl ? (
        <Reveal>
          <h2 className="result-group-label" id="achievements-gallery">{t("Achievements Gallery")}</h2>
          <article className="card gallery-preview">
            <a
                href={Galleries.PhotosAlbumUrl}
                rel="noopener noreferrer"
                target="_blank"
                title={t("Open the ") + Galleries.AlbumTitle + t(" album")}
            >
              <img
                  alt={Galleries.AlbumTitle + " photo album preview"}
                  loading="lazy"
                  onError={(event) => {
                    // The remote poster can be slow or unavailable — fall
                    // back to a text card instead of a broken image.
                    const frame = event.currentTarget.closest(".gallery-preview");
                    if (frame) {
                      frame.classList.add("gallery-poster-off");
                    }
                  }}
                  src={Galleries.PosterImage}
              />
            </a>
            <div className="gallery-preview-body">
              <h3 className="card-title">{Galleries.AlbumTitle}</h3>
              <p className="xp-desc">
                {t("Photos and posters from conferences, ceremonies, and award moments — hosted on Flickr.")}
              </p>
              <div className="link-row">
                <a href={Galleries.PhotosAlbumUrl} rel="noopener noreferrer" target="_blank">
                  <span className="link-chip">{t("Photo album")}</span>
                </a>
                {Galleries.PostersAlbumUrl ? (
                  <a href={Galleries.PostersAlbumUrl} rel="noopener noreferrer" target="_blank">
                    <span className="link-chip">{t("Conference posters")}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        </Reveal>
      ) : null}

      {/* 7. The page analytics: the recognition record at a glance. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="awards-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Awards & Honors Analytics"
      />
    </div>
  );
}
