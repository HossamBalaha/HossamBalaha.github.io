#!/usr/bin/env python3
"""HTML renderers for the CV data files.

Every renderer converts one entry from data/*.json into the exact HTML
structure used by the classic CV template, so the built pages keep the
original design while the content stays fully data-driven.
"""

import html
import re
import textwrap


def NormalizeSpace(text):
    # Collapse runs of whitespace into single spaces and strip the ends.
    return re.sub(r"\s+", " ", str(text or "")).strip()


def Escape(text):
    # Escape text for safe inclusion in HTML markup.
    return html.escape(str(text), quote=False)


def WrapText(text, width, indent):
    # Wrap a single logical line of text, keeping long words unbroken.
    return textwrap.fill(
        str(text),
        width=width,
        initial_indent=indent,
        subsequent_indent=indent,
        break_long_words=False,
        break_on_hyphens=False,
        replace_whitespace=False,
    )


# Base indent of a timeline article inside the resume sections.
ArticleIndent = "                  "
InnerIndent = "                    "


def RenderAnchorBlock(url, displayText, indent, attributeIndent):
    # Render the multi-line external anchor used across the CV entries.
    lines = [
        indent + "<a",
        attributeIndent + "href=\"" + Escape(url) + "\"",
        attributeIndent + "rel=\"noopener noreferrer\" target=\"_blank\"",
        attributeIndent + ">",
    ]
    # Wrap the display text when it is a plain URL reference.
    for chunk in textwrap.wrap(
        str(displayText), width=76, break_long_words=False, break_on_hyphens=False
    ) or [str(displayText)]:
        lines.append(attributeIndent + chunk)
    lines.append(attributeIndent + "</a>")
    return "\n".join(lines)


def RenderTimelineEntry(entry):
    # Render a standard timeline entry: papers, conference papers, book
    # chapters, and authored books all share this structure.
    title = NormalizeSpace(entry.get("Title", ""))
    venue = NormalizeSpace(entry.get("Venue", ""))
    time = NormalizeSpace(entry.get("Time", ""))
    links = entry.get("Links", [])
    lines = []
    lines.append(ArticleIndent + "<article class=\"resume-timeline-item position-relative mt-2\">")
    lines.append(InnerIndent + "<div class=\"resume-timeline-item-header mb-2\">")
    lines.append(InnerIndent + "  <div class=\"d-flex flex-column flex-md-row\">")
    # Wrap the title over multiple lines like the original markup.
    titleBlock = textwrap.fill(
        title, width=76, break_long_words=False, break_on_hyphens=False
    )
    lines.append(InnerIndent + "    <h3 class=\"resume-position-title font-weight-bold mb-1\">")
    for titleLine in titleBlock.splitlines():
        lines.append(InnerIndent + "      " + titleLine)
    lines.append(InnerIndent + "    </h3>")
    if venue:
        lines.append(InnerIndent + "    <div class=\"resume-company-name ms-auto\">")
        venueBlock = textwrap.fill(
            venue, width=64, break_long_words=False, break_on_hyphens=False
        )
        for venueLine in venueBlock.splitlines():
            lines.append(InnerIndent + "      " + venueLine)
        lines.append(InnerIndent + "    </div>")
    lines.append(InnerIndent + "  </div>")
    if time:
        lines.append(InnerIndent + "  <div class=\"resume-position-time\">" + Escape(time) + "</div>")
    lines.append(InnerIndent + "</div>")
    if links:
        lines.append(InnerIndent + "<div class=\"resume-timeline-item-desc\">")
        lines.append(InnerIndent + "  <ul class=\"\">")
        for link in links:
            label = NormalizeSpace(link.get("Label", "Link")).rstrip(":")
            url = link.get("Url", "")
            displayText = link.get("DisplayText") or url
            lines.append(InnerIndent + "    <li class=\"mb-2\">")
            lines.append(InnerIndent + "      " + Escape(label) + ":")
            lines.append(RenderAnchorBlock(url, displayText, InnerIndent + "      ", InnerIndent + "        "))
            lines.append(InnerIndent + "    </li>")
        lines.append(InnerIndent + "  </ul>")
        lines.append(InnerIndent + "</div>")
    lines.append(ArticleIndent + "</article>")
    return "\n".join(lines)


def RenderTalkEntry(entry):
    # Render a conference talk entry: title, venue, description lines,
    # and a trailing link block.
    title = NormalizeSpace(entry.get("Title", ""))
    venue = NormalizeSpace(entry.get("Venue", ""))
    descriptions = entry.get("Descriptions", [])
    linkUrl = entry.get("LinkBlockUrl", "")
    linkLabel = entry.get("LinkBlockLabel", "")
    lines = []
    lines.append(ArticleIndent + "<article class=\"resume-timeline-item position-relative mt-2\">")
    lines.append(InnerIndent + "<div class=\"resume-timeline-item-header mb-2\">")
    lines.append(InnerIndent + "  <div class=\"d-flex flex-column flex-md-row\">")
    titleBlock = textwrap.fill(
        title, width=76, break_long_words=False, break_on_hyphens=False
    )
    lines.append(InnerIndent + "    <h3 class=\"resume-position-title font-weight-bold mb-1\">")
    for titleLine in titleBlock.splitlines():
        lines.append(InnerIndent + "      " + titleLine)
    lines.append(InnerIndent + "    </h3>")
    if venue:
        lines.append(InnerIndent + "    <div class=\"resume-company-name ms-auto\">")
        venueBlock = textwrap.fill(
            venue, width=64, break_long_words=False, break_on_hyphens=False
        )
        for venueLine in venueBlock.splitlines():
            lines.append(InnerIndent + "      " + venueLine)
        lines.append(InnerIndent + "    </div>")
    lines.append(InnerIndent + "  </div>")
    lines.append(InnerIndent + "</div>")
    # Emit one description paragraph per Descriptions item.
    for description in descriptions:
        lines.append(InnerIndent + "<div class=\"resume-timeline-item-desc\">")
        descBlock = textwrap.fill(
            NormalizeSpace(description), width=78, break_long_words=False, break_on_hyphens=False
        )
        for descLine in descBlock.splitlines():
            lines.append(InnerIndent + "  " + descLine)
        lines.append(InnerIndent + "</div>")
    if linkUrl:
        lines.append(InnerIndent + "<div class=\"resume-position-time\">")
        lines.append(InnerIndent + "  Link:")
        lines.append(InnerIndent + "  <a href=\"" + Escape(linkUrl) + "\"")
        lines.append(InnerIndent + "     rel=\"noopener noreferrer\" target=\"_blank\"")
        lines.append(InnerIndent + "  >" + Escape(linkLabel) + "</a>")
        lines.append(InnerIndent + "</div>")
    lines.append(ArticleIndent + "</article>")
    return "\n".join(lines)


def RenderProjectEntry(entry):
    # Render a repository/dataset project entry from the Codes & Datasets list.
    title = NormalizeSpace(entry.get("Title", ""))
    iconVariant = entry.get("IconVariant", "utility")
    icon = NormalizeSpace(entry.get("Icon", ""))
    badge = entry.get("Badge", {})
    links = entry.get("Links", [])
    description = entry.get("Description", "")
    titleClass = "repo-title"
    if entry.get("TitleHasHeaderClass"):
        titleClass += " resume-timeline-item-header"
    lines = []
    lines.append(ArticleIndent + "<article class=\"resume-timeline-item position-relative repo-item\">")
    lines.append(InnerIndent + "<div class=\"repo-icon " + Escape(iconVariant) + "\"><i class=\"" + Escape(icon) + "\"></i></div>")
    lines.append(InnerIndent + "<div class=\"repo-content\">")
    lines.append(InnerIndent + "  <div class=\"" + titleClass + "\">")
    titleBlock = textwrap.fill(
        title, width=76, break_long_words=False, break_on_hyphens=False
    )
    for titleLine in titleBlock.splitlines():
        lines.append(InnerIndent + "    " + titleLine)
    lines.append(InnerIndent + "  </div>")
    if badge or links:
        lines.append(InnerIndent + "  <div class=\"repo-meta\">")
        if badge:
            badgeText = NormalizeSpace(badge.get("Text", ""))
            badgeIcon = NormalizeSpace(badge.get("Icon", ""))
            lines.append(
                InnerIndent + "    <span class=\"repo-badge " + Escape(iconVariant)
                + "\"><i class=\"" + Escape(badgeIcon) + "\"></i> " + Escape(badgeText) + "</span>"
            )
        for link in links:
            ariaLabel = NormalizeSpace(link.get("AriaLabel", ""))
            linkIcon = NormalizeSpace(link.get("Icon", ""))
            label = NormalizeSpace(link.get("Label", ""))
            url = link.get("Url", "")
            lines.append(InnerIndent + "    <a")
            lines.append(InnerIndent + "        aria-label=\"" + Escape(ariaLabel) + "\"")
            lines.append(InnerIndent + "        class=\"repo-link\"")
            lines.append(InnerIndent + "        href=\"" + Escape(url) + "\"")
            lines.append(InnerIndent + "        rel=\"noopener noreferrer\" target=\"_blank\"")
            lines.append(InnerIndent + "    >")
            lines.append(
                InnerIndent + "      <i class=\"" + Escape(linkIcon) + "\"></i> " + Escape(label)
            )
            lines.append(InnerIndent + "    </a>")
        lines.append(InnerIndent + "  </div>")
    if description:
        lines.append(InnerIndent + "  <p class=\"repo-desc\" style=\"margin-top: 0.5rem\">")
        descBlock = textwrap.fill(
            NormalizeSpace(description), width=90, break_long_words=False, break_on_hyphens=False
        )
        for descLine in descBlock.splitlines():
            lines.append(InnerIndent + "    " + descLine)
        lines.append(InnerIndent + "  </p>")
    lines.append(InnerIndent + "</div>")
    lines.append(ArticleIndent + "</article>")
    return "\n".join(lines)


def RenderCertificationEntry(entry):
    # Render a recent-certification entry including its time blocks.
    title = NormalizeSpace(entry.get("Title", ""))
    issuer = NormalizeSpace(entry.get("Issuer", ""))
    blocks = entry.get("TimeBlocks", [])
    separated = bool(entry.get("Separated"))
    lines = []
    lines.append(ArticleIndent + "<article class=\"resume-timeline-item position-relative mt-2\">")
    lines.append(InnerIndent + "<div class=\"resume-timeline-item-header mb-2\">")
    lines.append(InnerIndent + "  <div class=\"d-flex flex-column flex-md-row\">")
    titleBlock = textwrap.fill(
        title, width=76, break_long_words=False, break_on_hyphens=False
    )
    lines.append(InnerIndent + "    <h3 class=\"resume-position-title font-weight-bold mb-1\">")
    for titleLine in titleBlock.splitlines():
        lines.append(InnerIndent + "      " + titleLine)
    lines.append(InnerIndent + "    </h3>")
    if issuer:
        lines.append(InnerIndent + "    <div class=\"resume-company-name ms-auto\">")
        issuerBlock = textwrap.fill(
            issuer, width=64, break_long_words=False, break_on_hyphens=False
        )
        for issuerLine in issuerBlock.splitlines():
            lines.append(InnerIndent + "      " + issuerLine)
        lines.append(InnerIndent + "    </div>")
    lines.append(InnerIndent + "  </div>")
    # Emit each time block; link-bearing blocks append an anchor.
    for index, block in enumerate(blocks):
        text = NormalizeSpace(block.get("Text", ""))
        url = block.get("Url", "")
        linkLabel = NormalizeSpace(block.get("LinkLabel", "Open or Download"))
        lines.append(InnerIndent + "  <div class=\"resume-position-time\">")
        if url:
            lines.append(InnerIndent + "    " + Escape(text))
            lines.append(InnerIndent + "    <a")
            lines.append(InnerIndent + "        href=\"" + Escape(url) + "\"")
            lines.append(InnerIndent + "        rel=\"noopener noreferrer\" target=\"_blank\"")
            lines.append(InnerIndent + "    >")
            lines.append(InnerIndent + "      " + Escape(linkLabel))
            lines.append(InnerIndent + "    </a>")
        else:
            lines.append(InnerIndent + "    " + Escape(text))
        lines.append(InnerIndent + "  </div>")
        if separated and index < len(blocks) - 1:
            lines.append(InnerIndent + "  <br>")
    lines.append(InnerIndent + "</div>")
    lines.append(ArticleIndent + "</article>")
    return "\n".join(lines)


def RenderCareerEntry(entry):
    # Render a career certification/examination entry.
    title = NormalizeSpace(entry.get("Title", ""))
    issuer = NormalizeSpace(entry.get("Issuer", ""))
    time = NormalizeSpace(entry.get("Time", ""))
    links = entry.get("Links", [])
    lines = []
    lines.append(ArticleIndent + "<article class=\"resume-timeline-item position-relative mt-2\">")
    lines.append(InnerIndent + "<div class=\"resume-timeline-item-header mb-2\">")
    lines.append(InnerIndent + "  <div class=\"d-flex flex-column flex-md-row\">")
    titleBlock = textwrap.fill(
        title, width=76, break_long_words=False, break_on_hyphens=False
    )
    lines.append(InnerIndent + "    <h3 class=\"resume-position-title font-weight-bold mb-1\">")
    for titleLine in titleBlock.splitlines():
        lines.append(InnerIndent + "      " + titleLine)
    lines.append(InnerIndent + "    </h3>")
    if issuer:
        lines.append(InnerIndent + "    <div class=\"resume-company-name ms-auto\">")
        issuerBlock = textwrap.fill(
            issuer, width=64, break_long_words=False, break_on_hyphens=False
        )
        for issuerLine in issuerBlock.splitlines():
            lines.append(InnerIndent + "      " + issuerLine)
        lines.append(InnerIndent + "    </div>")
    lines.append(InnerIndent + "  </div>")
    if time:
        lines.append(InnerIndent + "  <div class=\"resume-position-time\">" + Escape(time) + "</div>")
    for link in links:
        lines.append(InnerIndent + "  <div class=\"resume-position-time\">")
        lines.append(InnerIndent + "    " + Escape(NormalizeSpace(link.get("Label", "Link")).rstrip(":") + ":"))
        lines.append(RenderAnchorBlock(link.get("Url", ""), link.get("DisplayText", link.get("Url", "")), InnerIndent + "    ", InnerIndent + "      "))
        lines.append(InnerIndent + "  </div>")
    lines.append(InnerIndent + "</div>")
    lines.append(ArticleIndent + "</article>")
    return "\n".join(lines)


def RenderScholarRankings(data):
    # Render the complete scholar rankings section content.
    title = NormalizeSpace(data.get("Title", ""))
    intro = data.get("Intro", "")
    stats = data.get("Stats", [])
    rows = data.get("Rows", [])
    sectionIndent = "            "
    contentIndent = "              "
    lines = []
    lines.append(sectionIndent + "<h2 class=\"resume-section-title\">")
    lines.append(sectionIndent + "  " + Escape(title))
    lines.append(sectionIndent + "</h2>")
    lines.append("")
    lines.append(contentIndent + "<p class=\"resume-section-content\">")
    # The intro keeps its inline HTML markup (strong and anchor tags).
    lines.append(contentIndent + "  " + NormalizeSpace(intro))
    lines.append(contentIndent + "</p>")
    lines.append("")
    if stats:
        lines.append(contentIndent + "<div class=\"stats-bar mb-3\">")
        for stat in stats:
            value = NormalizeSpace(stat.get("Value", ""))
            label = NormalizeSpace(stat.get("Label", ""))
            lines.append(contentIndent + "  <div class=\"stat-item\">")
            lines.append(contentIndent + "    <span class=\"stat-value\">" + Escape(value) + "</span> " + Escape(label))
            lines.append(contentIndent + "  </div>")
        lines.append(contentIndent + "</div>")
    lines.append("")
    lines.append(contentIndent + "<div class=\"resume-section-content\">")
    lines.append(contentIndent + "  <div class=\"table-responsive\">")
    lines.append(contentIndent + "    <table class=\"table table-bordered table-hover ranking-table\">")
    lines.append(contentIndent + "      <thead>")
    lines.append(contentIndent + "      <tr>")
    for header in ["Research Topic", "Window", "World Rank", "National Rank", "Percentile", "Impact Score", "D-Index", "H-Index", "Certificate"]:
        lines.append(contentIndent + "        <th>" + header + "</th>")
    lines.append(contentIndent + "      </tr>")
    lines.append(contentIndent + "      </thead>")
    lines.append(contentIndent + "      <tbody>")
    for row in rows:
        lines.append(contentIndent + "      <tr>")
        # Each cell repeats its column header in data-label so the phone
        # stacked-card layout can render the label left of the value.
        cells = [
            ("td", "Research Topic", row.get("Topic", "")),
            ("badge", "Window", row.get("Window", "")),
            ("td", "World Rank", row.get("WorldRank", "")),
            ("td", "National Rank", row.get("NationalRank", "")),
            ("td", "Percentile", row.get("Percentile", "")),
            ("td", "Impact Score", row.get("ImpactScore", "")),
            ("td", "D-Index", row.get("DIndex", "")),
            ("td", "H-Index", row.get("HIndex", "")),
        ]
        for cellType, label, value in cells:
            if cellType == "badge":
                lines.append(contentIndent + "        <td data-label=\"" + label + "\"><span class=\"badge\">" + Escape(value) + "</span></td>")
            else:
                lines.append(contentIndent + "        <td data-label=\"" + label + "\">" + Escape(value) + "</td>")
        certificateUrl = row.get("CertificateUrl", "")
        if certificateUrl:
            lines.append(contentIndent + "        <td data-label=\"Certificate\">")
            lines.append(contentIndent + "          <a")
            lines.append(contentIndent + "              class=\"doi-link\"")
            lines.append(contentIndent + "              href=\"" + Escape(certificateUrl) + "\"")
            lines.append(contentIndent + "              rel=\"noopener noreferrer\" target=\"_blank\"")
            lines.append(contentIndent + "          >Download</a>")
            lines.append(contentIndent + "        </td>")
        else:
            lines.append(contentIndent + "        <td data-label=\"Certificate\"></td>")
        lines.append(contentIndent + "      </tr>")
    lines.append(contentIndent + "      </tbody>")
    lines.append(contentIndent + "    </table>")
    lines.append(contentIndent + "  </div>")
    lines.append(contentIndent + "</div>")
    return "\n".join(lines)


def JoinEntries(renderedEntries):
    # Join rendered article blocks with blank lines between them.
    return "\n\n".join(renderedEntries)


# Mapping from a DATA marker name to its renderer function.
MarkerRenderers = {
    "Papers": lambda items: JoinEntries([RenderTimelineEntry(entry) for entry in items]),
    "ConferencePapers": lambda items: JoinEntries([RenderTimelineEntry(entry) for entry in items]),
    "BookChapters": lambda items: JoinEntries([RenderTimelineEntry(entry) for entry in items]),
    "Books": lambda items: JoinEntries([RenderTimelineEntry(entry) for entry in items]),
    "ConferenceTalks": lambda items: JoinEntries([RenderTalkEntry(entry) for entry in items]),
    "Projects": lambda items: JoinEntries([RenderProjectEntry(entry) for entry in items]),
    "Certifications": lambda items: JoinEntries([RenderCertificationEntry(entry) for entry in items]),
    "CareerCertifications": lambda items: JoinEntries([RenderCareerEntry(entry) for entry in items]),
    "ScholarRankings": lambda data: RenderScholarRankings(data),
}

# Mapping from a DATA marker name to its data file name.
MarkerDataFiles = {
    "Papers": "Papers.json",
    "ConferencePapers": "ConferencePapers.json",
    "BookChapters": "BookChapters.json",
    "Books": "Books.json",
    "ConferenceTalks": "ConferenceTalks.json",
    "Projects": "Projects.json",
    "Certifications": "Certifications.json",
    "CareerCertifications": "CareerCertifications.json",
    "ScholarRankings": "ScholarRankings.json",
}
