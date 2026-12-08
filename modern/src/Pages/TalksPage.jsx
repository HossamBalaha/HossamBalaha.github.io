// The Talks & Conferences page: conference contributions and invited
// talks, with lazy click-to-load YouTube playlist embeds.
import { useState } from "react";
import { FaPlay, FaYoutube } from "react-icons/fa";

import { UseAnchorFlash } from "@/Hooks/UseAnchorFlash";
import { PublicationSlug } from "@/Utils/Exports";

import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { ConferenceTalks } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Resolve a YouTube playlist (or video) URL into an embeddable URL.
function ToEmbedUrl(url) {
  const match = String(url || "").match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (match) {
    return "https://www.youtube-nocookie.com/embed/videoseries?list=" + match[1];
  }
  const video = String(url || "").match(/(?:youtu\.be\/|v=)([A-Za-z0-9_-]{6,})/);
  return video ? "https://www.youtube-nocookie.com/embed/" + video[1] : "";
}

// One talk card with its lazy embed: a poster-like button swaps in the
// privacy-friendly iframe only on click, so the page stays light.
function TalkCard({ Talk }) {
  const { t } = useLang();
  // Hold whether the embed has been activated.
  const [playing, setPlaying] = useState(false);
  const embed = ToEmbedUrl(Talk.LinkBlockUrl);

  // Render the talk card.
  return (
    <article className="card talk-card">
      <div className="talk-info">
        <h3 className="xp-title">{Talk.Title}</h3>
        <span className="xp-org">{Talk.Venue}</span>
        {(Talk.Descriptions || []).map((line) => (
          <p className="xp-desc" key={line.slice(0, 40)}>{line}</p>
        ))}
      </div>
      {/* The conference or recording link, always visible. */}
      {Talk.LinkBlockUrl ? (
        <div className="link-row">
          <a href={Talk.LinkBlockUrl} rel="noopener noreferrer" target="_blank">
            <span className="link-chip">{(Talk.LinkBlockLabel || "Open").replace(" (Click to Open)", "")}</span>
          </a>
        </div>
      ) : null}
      {embed ? (
        playing ? (
          <div className="talk-embed">
            <iframe
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                frameBorder="0"
                src={embed}
                title={Talk.Title + " — playlist"}
            />
          </div>
        ) : (
          <button
              className="talk-poster"
              onClick={() => setPlaying(true)}
              type="button"
          >
            <FaYoutube aria-hidden="true"/>
            <span className="talk-poster-play"><FaPlay aria-hidden="true"/></span>
            <span>{t("Watch the playlist — loads on click")}</span>
          </button>
        )
      ) : null}
    </article>
  );
}

// Export the Talks page component.
export default function TalksPage() {
  const { t } = useLang();
  // Deep-link flash: a picked search result (#talk-<slug>) centers and
  // flashes its talk card.
  UseAnchorFlash(["talk"], null);
  // Render the summary strip and one embed card per talk.
  return (
    <div>
      <Seo
          Description="Conference talks by Hossam Magdy Balaha, including the 36th IAP-AD Annual Congress and the 1st African Congress on Digital Pathology on AI-based liver fibrosis assessment."
          Title="Talks & Conferences"
      />
      <PageHeader
          Subtitle="Conference contributions and invited talks, newest first."
          Title="Talks & Conferences"
      />

      {/* The speaking summary strip. */}
      <h2 className="result-group-label" id="speaking-summary">{t("Speaking Summary")}</h2>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{ConferenceTalks.length}</span>
          <span className="stat-label">{t("Invited & Contributed Talks")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{new Set(ConferenceTalks.map((talk) => talk.Venue)).size}</span>
          <span className="stat-label">{t("Distinct Venues")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{t("Int'l")}</span>
          <span className="stat-label">{t("Congress Presentations")}</span>
        </div>
      </div>

      {/* The talks list with lazy embeds. */}
      <h2 className="result-group-label" id="conference-talks">{t("All Talks")}</h2>
      {ConferenceTalks.map((talk, index) => (
        <Reveal delay={index * 60} key={talk.Title}>
          <div className="entry-anchor" id={"talk-" + PublicationSlug(talk.Title)}>
            <TalkCard Talk={talk}/>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
