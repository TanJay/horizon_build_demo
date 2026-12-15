// Harbor Parcel opening hours: pure functions only (no DOM), so they can be tested with node:test.

/**
 * The fixed company time zone, expressed as a UTC offset in minutes.
 * Harbor Parcel's open/closed status is always judged in this time zone,
 * regardless of the visitor's browser or host system locale.
 */
export const COMPANY_UTC_OFFSET_MINUTES = 120; // UTC+02:00

/** Human-readable label for the fixed company time zone. */
export const COMPANY_TIME_ZONE = 'UTC+02:00';

/**
 * The weekly opening schedule, keyed by JS day-of-week number
 * (0 = Sunday, 1 = Monday, … 6 = Saturday).
 * A day that is closed has a value of null.
 * Operating days use 24-hour "HH:MM" strings for open and close.
 */
export const WEEKLY_SCHEDULE = Object.freeze({
  0: null, // Sunday — closed
  1: Object.freeze({ open: '07:00', close: '20:00' }), // Monday
  2: Object.freeze({ open: '07:00', close: '20:00' }), // Tuesday
  3: Object.freeze({ open: '07:00', close: '20:00' }), // Wednesday
  4: Object.freeze({ open: '07:00', close: '20:00' }), // Thursday
  5: Object.freeze({ open: '07:00', close: '20:00' }), // Friday
  6: Object.freeze({ open: '07:00', close: '20:00' }), // Saturday
});

/** Opening time in minutes from midnight (07:00). */
const OPEN_MINUTES = 7 * 60;

/** Closing time in minutes from midnight (20:00). */
const CLOSE_MINUTES = 20 * 60;

/**
 * Returns true when Harbor Parcel is open at the given instant.
 * The decision is made in the fixed company time zone, not the
 * host or browser local time zone.
 *
 * @param {Date} date — the instant to check
 * @returns {boolean}
 */
export function isOpen(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return false;
  }

  // Shift the instant into company local time, then read it back as UTC
  // so getUTCDay / getUTCHours reflect company-local wall-clock time.
  const companyMs = date.getTime() + COMPANY_UTC_OFFSET_MINUTES * 60 * 1000;
  const companyDate = new Date(companyMs);

  const day = companyDate.getUTCDay();
  const schedule = WEEKLY_SCHEDULE[day];
  if (!schedule) {
    return false;
  }

  const minutes = companyDate.getUTCHours() * 60 + companyDate.getUTCMinutes();
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}
