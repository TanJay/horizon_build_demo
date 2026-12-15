# Changelog

## [Unreleased] - 2026-12-15

### Added

- Opening hours section on the landing page showing the weekly schedule (Monday to Saturday, 7:00 to 20:00; Sunday closed) and a live "Open now" / "Closed now" status indicator that updates every minute.
- "Hours" link in the header navigation on the landing page.
- `src/hours.js` pure logic module exporting the weekly schedule, fixed company time zone (UTC+02:00), and an `isOpen(date)` function that decides open/closed for a given instant.
- `tests/hours.test.js` tests for the pure hours module, covering open times, closed times, and day boundaries in the fixed company time zone.
- Hours section styles in `styles.css`.
- `aria-live` status indicator so screen readers announce open/closed updates.
- Delivery tracking page (`track.html`) where customers enter a tracking number and see the shipment's current status, estimated delivery, and full step-by-step history.
- "Track" link in the header navigation on the landing page and the tracking page.
- `src/tracking.js` pure logic module with `findShipment`, `formatShipment`, and `formatNotFound` functions.
- `src/track.js` DOM wiring that connects the tracking form to the pure tracking logic.
- `tests/tracking.test.js` tests for the pure tracking module.
- Tracking styles in `styles.css`.
- Friendly not-found message shown when a tracking number does not match any shipment.
- `aria-live` result area so screen readers announce tracking updates.
