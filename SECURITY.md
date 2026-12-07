# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

This is a static CV website (no server, no database, no user accounts), so
the attack surface is small — but reports are still welcome.

## Reporting a vulnerability

If you discover a security issue, please report it privately:

1. Open a GitHub Security Advisory
   (**Security → Advisories → Report a vulnerability** in this repository),
   or
2. Email **hmbala01@louisville.edu** with the details.

Please do **not** open a public issue for anything security-sensitive.

We aim to respond within 7 days. Please include:

- The URL and the view (classic or modern app) affected.
- Steps to reproduce (a URL, a piece of input, a browser and version).
- The impact you see and, if known, a suggested fix.

## Scope notes for this repository

- The site is fully static: there is no backend, no cookie-based session,
  and no user-uploaded content. The service worker caches public pages
  only.
- Third-party client-side assets (icons, fonts) are pinned by version in
  the built pages; Dependabot watches the npm dependency tree
  (`modern/package.json`) and the GitHub Actions pins.
- Report **content** problems (a wrong fact on the CV) through the content
  issue template instead — they are not security issues.

## Disclosure timeline

- **Day 0**: you report privately.
- **Day ≤ 7**: acknowledgement and triage.
- **Day ≤ 30**: a fix or a documented mitigation, then public credit in the
  changelog if you wish to be credited.
