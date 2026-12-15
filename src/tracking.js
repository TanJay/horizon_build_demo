// Harbor Parcel tracking: pure functions only (no DOM), so they can be tested with node:test.

/**
 * Finds a shipment by its id in a list of shipments.
 * Lookup is case-sensitive and matches the exact id values.
 * Returns the matching shipment object, or null when no match is found.
 */
export function findShipment(shipments, id) {
  if (!Array.isArray(shipments) || typeof id !== 'string') {
    return null;
  }
  return shipments.find((shipment) => shipment.id === id) ?? null;
}

/**
 * Formats a shipment into a result object for display.
 * The result contains the current status, the eta value, and the full
 * history list, oldest first, with each step's time, status, and place.
 */
export function formatShipment(shipment) {
  if (!shipment || typeof shipment !== 'object') {
    return null;
  }

  const history = Array.isArray(shipment.history)
    ? shipment.history.map((step) => ({
        time: step.at,
        status: step.status,
        place: step.place,
      }))
    : [];

  return {
    status: shipment.status,
    eta: shipment.eta,
    history,
  };
}

/**
 * Returns the friendly not-found message shown when a tracking number
 * does not match any shipment.
 */
export function formatNotFound() {
  return 'We could not find that tracking number, please check your number and try again.';
}
