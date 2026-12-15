// DOM wiring for the tracking form. All tracking logic lives in tracking.js.
import { findShipment, formatShipment, formatNotFound } from './tracking.js';

const form = document.querySelector('#track-form');
const trackingNumberInput = document.querySelector('#tracking-number');
const result = document.querySelector('#track-result');

/** Turns a machine status like "out_for_delivery" into "out for delivery". */
function formatStatusLabel(status) {
  return String(status).replace(/_/g, ' ');
}

/** Formats an ISO date/time string for display, falling back to the raw value. */
function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/** Renders a formatted shipment into the aria-live result area. */
function renderShipment(formatted) {
  result.classList.remove('is-error');
  result.innerHTML = '';

  const status = document.createElement('p');
  status.className = 'track-status';
  status.textContent = formatStatusLabel(formatted.status);
  result.append(status);

  const eta = document.createElement('p');
  eta.className = 'track-eta';
  eta.textContent = `Estimated delivery: ${formatDateTime(formatted.eta)}`;
  result.append(eta);

  const historyHeading = document.createElement('h2');
  historyHeading.textContent = 'Tracking history';
  result.append(historyHeading);

  const list = document.createElement('ol');
  list.className = 'track-history';

  for (const step of formatted.history) {
    const item = document.createElement('li');
    item.className = 'track-history-item';

    const marker = document.createElement('span');
    marker.className = 'track-history-marker';
    marker.setAttribute('aria-hidden', 'true');
    item.append(marker);

    const body = document.createElement('div');

    const time = document.createElement('p');
    time.className = 'track-history-time';
    time.textContent = formatDateTime(step.time);

    const statusEl = document.createElement('p');
    statusEl.className = 'track-history-status';
    statusEl.textContent = formatStatusLabel(step.status);

    const place = document.createElement('p');
    place.className = 'track-history-place';
    place.textContent = step.place;

    body.append(time, statusEl, place);
    item.append(body);
    list.append(item);
  }

  result.append(list);
}

/** Renders the friendly not-found message into the aria-live result area. */
function renderNotFound() {
  result.classList.add('is-error');
  result.textContent = formatNotFound();
}

/** Handles the tracking form submit: fetches data, looks up the number, renders. */
async function track(event) {
  event.preventDefault();
  const id = trackingNumberInput.value.trim();

  if (id === '') {
    renderNotFound();
    return;
  }

  try {
    const response = await fetch('src/data/shipments.json');
    const shipments = await response.json();
    const shipment = findShipment(shipments, id);

    if (!shipment) {
      renderNotFound();
      return;
    }

    const formatted = formatShipment(shipment);
    if (!formatted) {
      renderNotFound();
      return;
    }

    renderShipment(formatted);
  } catch {
    result.classList.add('is-error');
    result.textContent = 'Sorry, tracking is unavailable right now. Please try again later.';
  }
}

form.addEventListener('submit', track);

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());
