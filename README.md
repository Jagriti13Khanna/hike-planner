# Rockies Hike Planner

A small, installable web app for picking a day hike in the Alberta Rockies and answering the question every
Calgary hiker asks on a Friday night: **is tomorrow actually a good day to go?**

Pick from 16 well-known trails in Banff, Lake Louise, Canmore, Kananaskis, Waterton and Jasper, filter by
difficulty, length and area, and get a 7-day mountain forecast for each trailhead with a plain-language verdict:
**Good day to go**, **Go prepared** or **Better to wait**, plus the reasons why.

![Hike list in light mode](docs/home-light.png)

| Filtered list | "Good day to go?" | My list, dark mode |
| --- | --- | --- |
| ![Filtered hike list on a phone](docs/mobile-list.jpg) | ![Forecast and verdict on a phone](docs/mobile-forecast.jpg) | ![Saved hikes in dark mode](docs/mobile-saved-dark.jpg) |

## What it does

- **Browse and filter** 16 hikes by difficulty, area and maximum distance, with free-text search across names,
  areas and descriptions ("falls", "tea house"). Sort by name, distance or elevation gain.
- **Shareable filters.** Filters live in the URL (`/?difficulty=easy&area=Canmore`), so a filtered list can be
  bookmarked or sent to a friend.
- **Live weather** from [Open-Meteo](https://open-meteo.com/) (free, no API key). All 16 trailheads are fetched in
  **one request**, since Open-Meteo accepts lists of coordinates.
- **"Good day to go?"** For each day, simple rules check thunderstorms, rain and snow, wind and gusts (stricter on
  exposed summits), cold, heat, and whether there's enough daylight for the hike's length. If today isn't great,
  it points to the best day this week.
- **My list.** Save hikes with the bookmark button. The list is kept in `localStorage`.
- **Works offline.** It's an installable PWA. The app shell is precached, and the last forecast is kept on the
  device, so saved hikes still show their forecast at a trailhead with no signal. A banner says when you're offline
  or looking at an older forecast.
- **Light and dark themes** that follow the device by default, with a manual override.

## Running it

Needs Node 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build && npm run preview
```

`npm run build` type-checks with `vue-tsc` first. Use `preview` (not `dev`) to try the service worker and
install prompt.

## How it's built

| | |
| --- | --- |
| Framework | Vue 3 (`<script setup>`) + TypeScript, built with Vite |
| State | Pinia: `hikes` (data + filters), `saved` (my list), `weather` (forecasts + offline copy) |
| Routing | Vue Router: list, `/hike/:id` detail, `/saved`, and a not-found page. Detail and saved pages are lazy-loaded |
| PWA | `vite-plugin-pwa` (Workbox): precached shell, SPA fallback, auto-update |
| Tests | Vitest + jsdom, 33 tests |
| Styling | Plain CSS with custom properties, scoped per component. No UI library, no web fonts |

```
src/
  data/hikes.json        16 hikes, written for this project
  lib/filter.ts          pure filter + sort
  lib/filter-query.ts    filters <-> URL query
  lib/weather.ts         Open-Meteo client + the "good day to go?" rules
  stores/                Pinia stores
  components/            HikeCard, FilterPanel, VerdictBadge, ThemeToggle, ...
  views/                 Home, Hike detail, My list, Not found
  __tests__/             Vitest specs
scripts/make-icons.mjs   draws the PWA icons with no image dependencies
```

## Design decisions

- **Logic lives in plain functions.** Filtering and the weather verdict are pure TypeScript in `src/lib`, with no
  Vue or network inside. That makes them easy to test (and the tests read like a spec: "is stricter about wind on
  exposed summits", "flags a chinook-strength day as no-go anywhere"). Stores and components only wire them up.
- **Explainable verdicts over clever scores.** A single "hikeability score" would hide why a day is bad. Each rule
  adds a reason, the worst rule wins, and the reasons are shown. Thresholds are deliberately cautious, and
  exposed summits like Ha Ling or Yamnuska get stricter wind limits than valley walks.
- **One request, cached.** All forecasts come back in one call and are stored with a timestamp. A reload shows the
  saved copy instantly and only refetches after 30 minutes. If the network fails, the saved copy stays on screen with
  a note saying how old it is.
- **URL as the source of truth for filters**, so the back button, refresh and shared links all behave.
- **Mobile first.** One column by default, 44px minimum touch targets, a sticky header, and filters as large chips
  rather than tiny checkboxes.
- **Lighthouse-friendly by default.** No images except tiny generated icons, system fonts, inline SVG icons, and
  code-split routes. The main bundle is about 50 kB gzipped.

### Accessibility (aimed at WCAG 2.2 AA)

- Skip link, landmarks (`header`, `nav`, `main`, `footer`), and one `h1` per page.
- After route changes, focus moves to the new page's heading and the document title updates, so screen reader
  users hear where they landed.
- The result count is a polite live region, so filtering is announced.
- Colour is never the only signal: verdicts have a symbol and text, difficulty has dots and text.
- Text contrast is at least 5.5:1 in both themes, and form-control borders are at least 3:1 (WCAG 1.4.11).
- Save buttons use `aria-pressed`. The theme switch is a real radio group. Visible focus rings everywhere.
- Respects `prefers-reduced-motion` and `prefers-color-scheme`.

## Data and limits

- Descriptions are written for this project. Distances and elevation gain were checked in December 2026 against
  Parks Canada and Alberta Parks figures where available, and against several trail guides otherwise. Sources
  disagree by 10–20% on many trails, so the numbers are rounded, round-trip values. Plain of Six Glaciers stops at
  the tea house.
- Forecasts are for the trailhead area. Summits are usually colder and windier.
- This is a planning aid, not a safety tool. Always check official trail reports, closures, bear warnings and
  avalanche conditions before heading out.

## Ideas for later

- Hourly view for the chosen day (start-time advice before afternoon storms).
- Map view of trailheads.
- Avalanche and trail-closure links per area.
