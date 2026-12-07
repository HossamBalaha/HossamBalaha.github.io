// The Skills & Tools page: the full engineering and research toolbox,
// grouped by category with live search and category quick-filters, plus
// usage-derived meters that count where each skill appears across the
// CV's own projects, publications, applications, and courses.
import { useMemo, useState } from "react";
import { FaBrain, FaBook, FaChartBar, FaCode, FaCogs, FaGraduationCap, FaMicroscope, FaMobileAlt, FaPalette, FaServer } from "react-icons/fa";

import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Applications, BookChapters, ConferencePapers, Papers, Projects, Skills, Teaching } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Map the data-file icon keys to react-icons.
const IconMap = {
  book: FaBook,
  brain: FaBrain,
  chart: FaChartBar,
  code: FaCode,
  gear: FaCogs,
  microscope: FaMicroscope,
  mobile: FaMobileAlt,
  palette: FaPalette,
  server: FaServer,
  teacher: FaGraduationCap,
};

// Build the corpus the usage meters count against: every project,
// publication, application, and taught course in the shared data.
const Corpus = [
  ...Projects.map((item) => [item.Title, item.Badge ? item.Badge.Text : ""].join(" ")),
  ...Applications.map((item) => [item.Title, ...(item.Details || [])].join(" ")),
  ...[...Papers, ...ConferencePapers, ...BookChapters].map((item) => item.Title),
  ...Teaching.map((item) => [item.Title, ...(item.Details || [])].join(" ")),
].join(" \u2022 ").toLowerCase();

// Count how many CV outputs mention a skill (the first segment before a
// slash, so "C / C++" matches "C++", not the letter c alone).
function CountUsage(skill) {
  const needle = String(skill).toLowerCase().split("/")[0].trim();
  if (!needle || needle.length < 2) {
    return 0;
  }
  return Corpus.split("\u2022").filter((entry) => entry.includes(needle)).length;
}

// Export the Skills page component.
export default function SkillsPage() {
  const { t } = useLang();
  // Hold the keyword filter and the active category filter.
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");

  // Derive the category list and the filtered groups from the data, with
  // a usage count per skill.
  const { categories, totalItems } = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = Skills.map((category) => ({
      ...category,
      Items: category.Items
        .filter((item) => !needle || item.toLowerCase().includes(needle))
        .map((item) => ({ Name: item, Usage: CountUsage(item) })),
    })).filter((category) => category.Items.length > 0);
    return { categories: list, totalItems: Skills.reduce((sum, category) => sum + category.Items.length, 0) };
  }, [query]);

  // Show the group matching the active filter (or every group on "All").
  const visible = active === "All" ? categories : categories.filter((category) => category.Category === active);

  // Render the page with its filter bar and the category groups.
  return (
    <div>
      <Seo
          Description="The complete skills and tools toolbox of Hossam Magdy Balaha: Python, PyTorch, TensorFlow, React, medical imaging, digital pathology, LaTeX, GitHub Actions, and more."
          Title="Skills & Tools"
      />
      <PageHeader
          Subtitle={Skills.length + " categories · " + totalItems + " tools across research, engineering, and teaching."}
          Title="Skills & Tools"
      />

      {/* Keyword filter and category quick-filters. */}
      <div className="filter-bar">
        <input
            aria-label={t("Filter by keyword…")}
            className="filter-input"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Filter skills…")}
            type="search"
            value={query}
        />
        <span className="filter-count">{visible.reduce((sum, group) => sum + group.Items.length, 0)} tools</span>
      </div>
      <div className="chip-row" role="group" aria-label="Filter by category">
        {["All", ...Skills.map((category) => category.Category)].map((name) => (
          <button
              aria-pressed={active === name}
              className={"chip" + (active === name ? " active" : "")}
              key={name}
              onClick={() => setActive(name)}
              type="button"
          >
            {name}
          </button>
        ))}
      </div>

      {/* The usage-meter legend. */}
      <p className="page-footnote">
        The meter under each tool counts how many of the CV's own projects, publications,
        applications, and taught courses mention it — a usage-derived indicator, not a
        self-rated proficiency.
      </p>

      {/* The category groups with their usage-metered tool tags. */}
      {visible.map((category, index) => {
        const Icon = IconMap[category.Icon] || FaCogs;
        const maxUsage = Math.max(1, ...category.Items.map((item) => item.Usage));
        return (
          <Reveal delay={index * 45} key={category.Category}>
            <section className="card skill-category" id={"skills-" + category.Category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
              <h3 className="card-title skill-category-title" id={"skills-cat-" + category.Category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
                <span className="skill-category-icon"><Icon aria-hidden="true"/></span>
                {category.Category}
                <span aria-hidden="true" className="skill-category-count" data-toc-skip="true">{category.Items.length}</span>
              </h3>
              <div className="skills-tags">
                {category.Items.map((item) => (
                  <span
                      className="skill-usage"
                      key={item.Name}
                      title={item.Usage + " of the CV's outputs mention " + item.Name}
                  >
                    <span className="skill-tag">{item.Name}</span>
                    <span aria-hidden="true" className="skill-usage-meter">
                      <span className="skill-usage-fill" style={{ width: Math.round((item.Usage / maxUsage) * 100) + "%" }}/>
                    </span>
                    <span aria-hidden="true" className="skill-usage-count">{item.Usage || ""}</span>
                  </span>
                ))}
              </div>
            </section>
          </Reveal>
        );
      })}

      {/* Empty state. */}
      {visible.length === 0 ? (
        <div className="search-empty">
          No tools match “{query}”. Try “PyTorch”, “React”, or “LaTeX”.
        </div>
      ) : null}
    </div>
  );
}
