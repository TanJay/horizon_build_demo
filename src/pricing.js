// Harbor Parcel pricing: pure functions only (no DOM), so they can be tested with node:test.

/** Delivery zones and their rates, in cents. */
export const ZONES = Object.freeze({
  local: Object.freeze({ label: 'Local (same city)', baseCents: 450, perKgCents: 120 }),
  national: Object.freeze({ label: 'National', baseCents: 690, perKgCents: 180 }),
  international: Object.freeze({ label: 'International', baseCents: 1400, perKgCents: 450 }),
});

/** Heaviest parcel we accept, in kilograms. */
export const MAX_WEIGHT_KG = 30;

/** Weight is billed in steps of this many kilograms, rounded up. */
export const WEIGHT_STEP_KG = 0.5;

/** True when `zone` is one of the known zone keys. */
export function isValidZone(zone) {
  return typeof zone === 'string' && Object.hasOwn(ZONES, zone);
}

/**
 * Checks a weight and zone. Returns a list of human-readable problems;
 * an empty list means the input is valid.
 */
export function validateInput(weightKg, zone) {
  const errors = [];
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    errors.push('Weight must be a number.');
  } else if (weightKg <= 0) {
    errors.push('Weight must be more than 0 kg.');
  } else if (weightKg > MAX_WEIGHT_KG) {
    errors.push(`We carry parcels up to ${MAX_WEIGHT_KG} kg.`);
  }
  if (!isValidZone(zone)) {
    errors.push('Choose a destination zone: local, national or international.');
  }
  return errors;
}

/** Rounds a weight up to the next billing step (0.5 kg). */
export function billableWeight(weightKg) {
  // Round to avoid floating-point noise such as 1.0000000002 being billed as 1.5.
  const steps = Math.ceil(Math.round((weightKg / WEIGHT_STEP_KG) * 1e6) / 1e6);
  return Math.max(steps, 1) * WEIGHT_STEP_KG;
}

/**
 * Price of a parcel, in the site's currency (two decimals).
 * Throws a RangeError when the input is invalid.
 */
export function priceFor(weightKg, zone) {
  const errors = validateInput(weightKg, zone);
  if (errors.length > 0) {
    throw new RangeError(errors.join(' '));
  }
  const { baseCents, perKgCents } = ZONES[zone];
  const cents = baseCents + Math.round(billableWeight(weightKg) * perKgCents);
  return cents / 100;
}

/** Formats a price for display, e.g. 7.5 -> "$7.50". */
export function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}
