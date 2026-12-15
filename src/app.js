// DOM wiring for the price calculator. All pricing logic lives in pricing.js.
import { ZONES, MAX_WEIGHT_KG, validateInput, billableWeight, priceFor, formatPrice } from './pricing.js';

const form = document.querySelector('#price-form');
const weightInput = document.querySelector('#weight');
const zoneSelect = document.querySelector('#zone');
const result = document.querySelector('#price-result');

weightInput.max = String(MAX_WEIGHT_KG);

for (const [key, zone] of Object.entries(ZONES)) {
  const option = document.createElement('option');
  option.value = key;
  option.textContent = zone.label;
  zoneSelect.append(option);
}

function showPrice(event) {
  event.preventDefault();
  const weightKg = weightInput.value.trim() === '' ? NaN : Number(weightInput.value);
  const zone = zoneSelect.value;
  const errors = validateInput(weightKg, zone);

  result.classList.toggle('is-error', errors.length > 0);
  if (errors.length > 0) {
    result.textContent = errors.join(' ');
    return;
  }
  const price = priceFor(weightKg, zone);
  result.innerHTML = '';
  const amount = document.createElement('strong');
  amount.className = 'price-amount';
  amount.textContent = formatPrice(price);
  const note = document.createElement('span');
  note.className = 'price-note';
  note.textContent = `${ZONES[zone].label}, billed at ${billableWeight(weightKg)} kg`;
  result.append(amount, note);
}

form.addEventListener('submit', showPrice);

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());
