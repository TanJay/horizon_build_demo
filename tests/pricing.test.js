import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ZONES,
  MAX_WEIGHT_KG,
  isValidZone,
  validateInput,
  billableWeight,
  priceFor,
  formatPrice,
} from '../src/pricing.js';

test('offers exactly the three delivery zones', () => {
  assert.deepEqual(Object.keys(ZONES), ['local', 'national', 'international']);
});

test('isValidZone accepts known zones and rejects anything else', () => {
  assert.equal(isValidZone('local'), true);
  assert.equal(isValidZone('international'), true);
  assert.equal(isValidZone('Local'), false);
  assert.equal(isValidZone('toString'), false);
  assert.equal(isValidZone(undefined), false);
});

test('billableWeight rounds up to the next half kilo', () => {
  assert.equal(billableWeight(0.1), 0.5);
  assert.equal(billableWeight(1), 1);
  assert.equal(billableWeight(1.01), 1.5);
  assert.equal(billableWeight(2.3), 2.5);
});

test('billableWeight ignores floating-point noise', () => {
  assert.equal(billableWeight(0.1 + 0.2 + 0.7), 1);
});

test('local price is the base rate plus the per-kilo rate', () => {
  assert.equal(priceFor(2, 'local'), 6.9);
});

test('national price bills the rounded-up weight', () => {
  assert.equal(priceFor(2.3, 'national'), 11.4);
});

test('international price for a very light parcel uses the minimum half kilo', () => {
  assert.equal(priceFor(0.2, 'international'), 16.25);
});

test('the maximum weight is accepted', () => {
  assert.equal(priceFor(MAX_WEIGHT_KG, 'local'), 40.5);
});

test('heavier parcels and further zones never cost less', () => {
  for (const zone of Object.keys(ZONES)) {
    assert.ok(priceFor(5, zone) > priceFor(1, zone), `${zone}: 5 kg should cost more than 1 kg`);
  }
  assert.ok(priceFor(3, 'national') > priceFor(3, 'local'));
  assert.ok(priceFor(3, 'international') > priceFor(3, 'national'));
});

test('validateInput reports no problems for good input', () => {
  assert.deepEqual(validateInput(4, 'national'), []);
});

test('validateInput explains bad weights and zones', () => {
  assert.equal(validateInput(0, 'local').length, 1);
  assert.equal(validateInput(-1, 'local').length, 1);
  assert.equal(validateInput(NaN, 'local').length, 1);
  assert.equal(validateInput('2', 'local').length, 1);
  assert.match(validateInput(MAX_WEIGHT_KG + 0.1, 'local')[0], /up to 30 kg/);
  assert.equal(validateInput(2, 'moon').length, 1);
  assert.equal(validateInput(0, 'moon').length, 2);
});

test('priceFor throws a RangeError for invalid input', () => {
  assert.throws(() => priceFor(0, 'local'), RangeError);
  assert.throws(() => priceFor(31, 'local'), RangeError);
  assert.throws(() => priceFor(1, 'express'), RangeError);
});

test('formatPrice always shows two decimals', () => {
  assert.equal(formatPrice(6.9), '$6.90');
  assert.equal(formatPrice(16.25), '$16.25');
  assert.equal(formatPrice(40), '$40.00');
});
