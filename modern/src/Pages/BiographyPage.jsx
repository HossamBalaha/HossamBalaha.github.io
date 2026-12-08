// The Biography page: professional summary, short biography, the long
// biography, the ordered scientific interests, and the avatar, poster,
// and photo galleries — all carried over from the classic view.
import { useState } from "react";
import { FaCamera, FaImage, FaImages, FaUserCircle } from "react-icons/fa";

import Lightbox from "@/Components/Lightbox";
import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Galleries, Profile, SciInterests } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// The classic's domain categories for the interest pills (their color
// coding carries the four interest domains).
const InterestCategoryClass = {
  ai: "interest-ai",
  opt: "interest-opt",
  dev: "interest-dev",
  infra: "interest-infra",
};

// Export the Biography page component.
export default function BiographyPage() {
  const { t } = useLang();
  // The avatar lightbox: which avatar is open (the classic's in-page
  // viewer with prev/next navigation, not a raw new-tab image).
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  // The avatar gallery entries with the classic's alt texts as captions.
  const avatars = (Galleries.Avatars || []).map((src, index) => ({
    Alt: (Galleries.AvatarAlts || [])[index] || "Profile avatar",
    Src: src.replace("%20", " "),
  }));
  // Render the summary, both biography forms, the interests, and the
  // galleries; every heading carries an id for the On-this-page rail.
  return (
    <div>
      <Seo
          Description="The research biography of Hossam Magdy Balaha: AI engineer and Bioengineering Ph.D. candidate with 7+ years in computer vision, deep learning, and medical image analysis."
          Title="Biography"
      />
      <PageHeader
          Subtitle="Professional summary, biography, research interests, and galleries."
          Title="Biography"
      />

      {/* The professional summary paragraph. */}
      <Reveal>
        <article className="card" id="professional-summary">
          <h3 className="card-title">{t("Professional Summary")}</h3>
          <p style={{ marginBottom: 0 }}>{Profile.Summary}</p>
        </article>
      </Reveal>

      {/* The short biography paragraph. */}
      <Reveal>
        <article className="card" id="short-biography">
          <h3 className="card-title">{t("Short Biography")}</h3>
          <p style={{ marginBottom: 0 }}>{Profile.Biography}</p>
        </article>
      </Reveal>

      {/* The long biography paragraphs (the shared data layer joins the
          JSON paragraph array into one text block with real double
          newlines — split it back into paragraphs for rendering). */}
      <Reveal>
        <article className="card" id="long-biography">
          <h3 className="card-title">{t("Long Biography")}</h3>
          {String(Profile.LongBiography || "")
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
        </article>
      </Reveal>

      {/* The ordered scientific interests from the classic view. */}
      <h2 className="result-group-label" id="scientific-interests">{t("Scientific Interests (Ordered By Priority)")}</h2>
      <Reveal>
        <div className="card interest-wrap">
          {SciInterests.map((interest, index) => (
            <span
                className={"interest-pill" + (InterestCategoryClass[interest.Category] ? " " + InterestCategoryClass[interest.Category] : "")}
                key={interest.Name}
                title={interest.Category ? t("Priority") + " " + (index + 1) + " — " + interest.Category.toUpperCase() : undefined}
            >
              <span className="interest-rank">{index + 1}</span>
              {interest.Name}
            </span>
          ))}
        </div>
      </Reveal>

      {/* The avatar gallery from the classic view: the thumbnails open the
          in-page lightbox (with prev/next navigation), like the classic. */}
      <h2 className="result-group-label" id="more-avatars">{t("More Avatars")}</h2>
      <Reveal>
        <div className="card avatar-gallery">
          {avatars.map((avatar, index) => (
            <button
                aria-label={(avatar.Alt || "Profile avatar") + " — " + t("click to open")}
                className="avatar-thumb"
                key={avatar.Src}
                onClick={() => setLightboxIndex(index)}
                type="button"
            >
              <img alt={avatar.Alt} loading="lazy" src={avatar.Src}/>
            </button>
          ))}
          <p className="avatar-hint">{t("Click on an avatar to open it")}</p>
        </div>
      </Reveal>

      {/* The poster and photo albums on Flickr. */}
      <h2 className="result-group-label" id="posters-photos">{t("Posters & Photos")}</h2>
      <div className="xp-grid xp-grid-two">
        <Reveal>
          <a className="card album-card" href={Galleries.PostersAlbumUrl} rel="noopener noreferrer" target="_blank">
            <span aria-hidden="true" className="xp-icon"><FaImages/></span>
            <div>
              <h3 className="xp-title">{t("CV Posters")}</h3>
              <p className="xp-desc">{t("The research poster collection on Flickr — conference posters and presentation materials.")}</p>
            </div>
            <img
                alt="CV posters album preview"
                loading="lazy"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
                src={Galleries.PosterImage}
            />
          </a>
        </Reveal>
        <Reveal>
          <a className="card album-card" href={Galleries.PhotosAlbumUrl} rel="noopener noreferrer" target="_blank">
            <span aria-hidden="true" className="xp-icon"><FaCamera/></span>
            <div>
              <h3 className="xp-title">{Galleries.AlbumTitle}</h3>
              <p className="xp-desc">{t("The achievements photo album on Flickr — awards, ceremonies, and event moments.")}</p>
            </div>
            {Galleries.PhotosImage ? (
              <img
                  alt={Galleries.AlbumTitle + " album preview"}
                  loading="lazy"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                  src={Galleries.PhotosImage}
              />
            ) : (
              <FaImage aria-hidden="true" className="album-fallback-icon"/>
            )}
          </a>
        </Reveal>
      </div>
      <Reveal>
        <p className="page-footnote">
          <FaUserCircle aria-hidden="true"/> {t("The classic view also carries the full Flickr galleries; these cards open the same albums.")}
        </p>
      </Reveal>

      {/* The avatar lightbox (the classic's in-page viewer). */}
      <Lightbox
          Images={avatars}
          OnClose={() => setLightboxIndex(-1)}
          Open={lightboxIndex >= 0}
          StartIndex={Math.max(lightboxIndex, 0)}
      />
    </div>
  );
}
