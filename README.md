# Harbor Parcel

A small static website for **Harbor Parcel**, a made-up parcel delivery company. It is a demo repository that Horizon agents extend with new features, live.

Plain HTML, CSS and JavaScript ES modules. No build step, no dependencies. Tests use Node's built-in test runner.

Live site: https://tanjay.github.io/horizon_build_demo/

## File layout

```
index.html              Landing page: header, hero, services, prices form, opening hours, footer
track.html              Tracking page: form to look up a parcel by tracking number
styles.css              All styles (one accent colour, system fonts, responsive)
src/pricing.js          Pure pricing logic: priceFor(weightKg, zone), validateInput, billableWeight, formatPrice
src/tracking.js         Pure tracking logic: findShipment, formatShipment, formatNotFound
src/hours.js            Pure opening-hours logic: WEEKLY_SCHEDULE, COMPANY_TIME_ZONE, isOpen(date)
src/app.js              DOM wiring: connects the prices form to src/pricing.js and the hours status to src/hours.js
src/track.js            DOM wiring: connects the tracking form to src/tracking.js
src/data/shipments.json Sample shipments used by the tracking page
tests/pricing.test.js   node:test tests for src/pricing.js
tests/tracking.test.js  node:test tests for src/tracking.js
tests/hours.test.js     node:test tests for src/hours.js
.github/workflows/      CI (ci.yml) and GitHub Pages deploy (deploy.yml)
```

## Run the tests

Requires Node.js 22 or newer. There is nothing to install.

```sh
npm test
```

## Open the site locally

The site uses ES modules, so open it through any static web server rather than as a `file://` page, for example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

or `npx serve .`.

## Pricing

Three zones: `local`, `national` and `international`. A price is a zone base rate plus a per-kilo rate. Weight is billed in 0.5 kg steps, rounded up, and parcels up to 30 kg are accepted. Invalid input makes `priceFor` throw a `RangeError`; `validateInput` returns the problems as a list of messages for the form.

## Opening hours

The landing page has an **Opening hours** section (linked from the header as "Hours") that shows the weekly schedule and whether Harbor Parcel is open right now.

### Weekly schedule

| Day | Hours |
|---|---|
| Monday | 7:00 to 20:00 |
| Tuesday | 7:00 to 20:00 |
| Wednesday | 7:00 to 20:00 |
| Thursday | 7:00 to 20:00 |
| Friday | 7:00 to 20:00 |
| Saturday | 7:00 to 20:00 |
| Sunday | Closed |

Public holidays and special closures are not handled.

### Open-now status

The section includes a status indicator that says **Open now** or **Closed now** based on the current time. It updates on page load and then every minute, without a page reload. The indicator uses `aria-live` so screen readers announce changes.

### Fixed company time zone

All open/closed decisions use a single fixed company time zone of **UTC+02:00**, defined in `src/hours.js`. The visitor's browser or system locale does not affect the result. Times shown on the page are in this time zone.

### Pure hours logic

`src/hours.js` contains the pure, DOM-free functions and constants:

- `COMPANY_UTC_OFFSET_MINUTES` — the fixed company time zone offset in minutes (120 for UTC+02:00).
- `COMPANY_TIME_ZONE` — a human-readable label for the time zone (`"UTC+02:00"`).
- `WEEKLY_SCHEDULE` — a frozen object keyed by JS day-of-week number (0 = Sunday … 6 = Saturday). Closed days have a value of `null`; operating days have `{ open: "07:00", close: "20:00" }`.
- `isOpen(date)` — returns `true` when Harbor Parcel is open at the given instant, judged in the fixed company time zone. Returns `false` for invalid or non-Date input. Opening at exactly 07:00 counts as open; closing at exactly 20:00 counts as closed.

Tests for these functions live in `tests/hours.test.js`.

## Delivery tracking

A **Track** page (`track.html`) lets customers look up a delivery by tracking number. The link appears in the header navigation on both the landing page and the tracking page.

### How it works

1. The customer enters a tracking number in the form and submits.
2. JavaScript fetches `src/data/shipments.json` (relative path) and looks up the shipment by `id`.
3. If a match is found, the page shows the current status, the estimated delivery date/time, and the full step-by-step history (oldest first). Each history step shows its time, status, and place.
4. If no match is found, the page shows a friendly message asking the customer to check their number.
5. The result area uses `aria-live` so screen readers announce updates.

Lookup is **case-sensitive** and matches the exact `id` values in `src/data/shipments.json`.

### Pure tracking logic

`src/tracking.js` contains the pure, DOM-free functions:

- `findShipment(shipments, id)` — returns the matching shipment object, or `null` when no match is found.
- `formatShipment(shipment)` — returns an object with `status`, `eta`, and a `history` array (each step has `time`, `status`, and `place`), or `null` for invalid input.
- `formatNotFound()` — returns the friendly not-found message string.

Tests for these functions live in `tests/tracking.test.js`.

## Available data: shipments

`src/data/shipments.json` holds nine sample shipments. Each one looks like this:

```json
{
  "id": "HP-48213",
  "status": "delivered",
  "origin": "Northgate Depot, Port Avon",
  "destination": "Elm Street, Port Avon",
  "updated": "2026-12-09T15:00:00Z",
  "eta": "2026-12-09T18:00:00Z",
  "history": [{ "at": "2026-12-08T09:00:00Z", "status": "label_created", "place": "Northgate Depot, Port Avon" }]
}
```

`status` is one of `label_created`, `collected`, `in_transit`, `out_for_delivery`, `delivered`, and `history` lists every step, oldest first. The tracking page reads this file at runtime.

## Conventions for contributors

- **Pure logic in `src/*.js`, with tests.** Anything that computes or decides goes in a module under `src/` with no DOM access, and gets a matching test file in `tests/` (`tests/<module>.test.js`, using `node:test` and `node:assert`). DOM code stays thin and lives in `src/app.js` or a similar wiring module.
- **No dependencies.** Do not add packages to `package.json`, runtime or dev.
- **No build step.** Files are served exactly as they are in the repository.
- **Relative paths only.** The site is served from a sub-path on GitHub Pages (`/horizon_build_demo/`), so links, scripts, styles and `fetch()` calls must use relative paths such as `src/data/shipments.json`, never `/src/...`.
- **Accessible HTML.** Use semantic elements, label every form control, keep keyboard focus visible, and announce dynamic results with `aria-live`.
- `npm test` must pass before a change is merged.

## CI and deploy

- `.github/workflows/ci.yml` runs `npm test` on every pull request and on pushes to branches other than `main`.
- `.github/workflows/deploy.yml` runs the tests and then publishes the repository root to GitHub Pages on every push to `main`.

These workflows are part of the platform and **must not be changed by feature work**.

## Note

Harbor Parcel and every place name here are fictional.
