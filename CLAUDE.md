# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Static, no-build personal/institutional website ("Núcleo de Estudos em Violência") for academic
research on Brazilian criminal factions, organized crime, and public security policy. Portuguese
(pt-BR) content throughout. No package.json, build tool, or test suite — plain HTML/CSS/JS served
as static files.

## Development

There is no build step. Open the HTML files directly in a browser, or serve the directory with
any static file server, e.g.:

```
python -m http.server 8000
```

There are no linters, formatters, or automated tests configured in this repo.

## Architecture

- Four static pages share the same header/nav/footer markup, duplicated in each file (no
  templating engine): `index.html`, `artigos.html`, `livros.html`, `graficos.html`.
- `style.css` is the single shared stylesheet for all pages. It defines the design system as CSS
  custom properties on `:root` (surfaces, ink/text colors, borders, four accent colors —
  blue/crimson/gold/navy — fonts, radius, shadow). Content-area colors adapt via a
  `@media (prefers-color-scheme: dark)` override block, but `.site-header`, `.hero`, and
  `.site-footer` use a separate set of fixed dark tokens (`--surface-dark`, `--surface-dark-2`,
  `--ink-on-dark-*`, `--border-on-dark`) that stay dark regardless of OS theme — that's
  intentional, not a bug: the header/footer/hero are meant to look the same in light and dark
  mode. When adding UI, reuse these variables rather than hardcoding colors, and pick the
  content tokens vs. the `-on-dark` tokens depending on which surface it sits on.
- Fonts are Google Fonts (Newsreader for serif headings, IBM Plex Sans for body/sans), loaded via
  `<link>` tags (preconnect + stylesheet) duplicated in every page's `<head>` — no self-hosting or
  bundler. If you change the font stack, update the same `<link>` in all four HTML files.
- `script.js` is the single shared script, loaded on every page, structured as independent
  init functions called from one `DOMContentLoaded` listener:
  - `initNavToggle` — mobile hamburger menu (`#navToggle` / `#siteNav`).
  - `initChartTableToggles` — generic show/hide toggle for any element with
    `data-toggle-table="<id>"`, used to reveal an accessible data-table alternative to a chart.
  - `initArticleGrid` — client-side filter (`.filter-pill[data-filter]`) + search (`#searchInput`)
    over `.article-card[data-category]` elements on `artigos.html`; reads an initial `?q=` query
    param from the URL.
  - `initCharts` / `getChartColors` — builds Chart.js charts on `graficos.html`
    (`#chart-trend` line chart, `#chart-compare` bar chart) if `Chart` is defined. Chart colors
    are pulled from a hand-maintained `getChartColors()` map that mirrors the CSS custom
    properties (kept in sync manually since Chart.js can't read CSS variables directly) and
    switches on `prefers-color-scheme`.
  - Each `init*` function no-ops (early `return`) if its expected DOM elements aren't present, so
    the same script is safe to include unconditionally on every page.
- Chart.js is loaded via CDN (`<script src="https://cdn.jsdelivr.net/npm/chart.js@...">`) only on
  `graficos.html`, before `script.js`.
- All chart/statistical data on `graficos.html` is explicitly placeholder ("dados de demonstração")
  per the on-page methodological note — do not treat it as real when editing.
- Adding a new page means: copy the header/nav/footer block from an existing page verbatim, set
  `aria-current="page"` on the matching nav link, and add the same link to the footer nav list on
  *every* page (there's no shared partial, so new nav items must be added to all HTML files).
- `.article-card--featured` is a modifier on the standard `.article-card` used for the first card
  in `artigos.html`'s grid: it spans 2 grid columns and switches to a row layout (image beside
  text) via CSS `order`, while keeping the same inner markup (`.article-media` then
  `.article-body`) as every other card — don't reorder the HTML itself.
- The pagination widget and "Área do Assinante"-style elements on `artigos.html` are decorative
  placeholders (no real pagination backend exists); treat links there as visual only unless
  backend/routing work is explicitly requested.
