# Changelog

## [Unreleased] - 2026-12-15

### Added

- Delivery tracking page (`track.html`) where customers enter a tracking number and see the shipment's current status, estimated delivery, and full step-by-step history.
- "Track" link in the header navigation on the landing page and the tracking page.
- `src/tracking.js` pure logic module with `findShipment`, `formatShipment`, and `formatNotFound` functions.
- `src/track.js` DOM wiring that connects the tracking form to the pure tracking logic.
- `tests/tracking.test.js` tests for the pure tracking module.
- Tracking styles in `styles.css`.
- Friendly not-found message shown when a tracking number does not match any shipment.
- `aria-live` result area so screen readers announce tracking updates.
