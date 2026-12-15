import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findShipment, formatShipment, formatNotFound } from '../src/tracking.js';

const shipments = [
  {
    id: 'HP-48213',
    status: 'delivered',
    origin: 'Northgate Depot, Port Avon',
    destination: 'Elm Street, Port Avon',
    updated: '2026-12-09T15:00:00Z',
    eta: '2026-12-09T18:00:00Z',
    history: [
      { at: '2026-12-08T09:00:00Z', status: 'label_created', place: 'Northgate Depot, Port Avon' },
      { at: '2026-12-08T12:00:00Z', status: 'collected', place: 'Northgate Depot, Port Avon' },
      { at: '2026-12-09T15:00:00Z', status: 'delivered', place: 'Elm Street, Port Avon' },
    ],
  },
  {
    id: 'HP-48219',
    status: 'out_for_delivery',
    origin: 'Northgate Depot, Port Avon',
    destination: 'Kestrel Road, Millbrook',
    updated: '2026-12-15T06:15:00Z',
    eta: '2026-12-15T18:00:00Z',
    history: [
      { at: '2026-12-13T08:15:00Z', status: 'label_created', place: 'Northgate Depot, Port Avon' },
      { at: '2026-12-15T06:15:00Z', status: 'out_for_delivery', place: 'Millbrook Delivery Office' },
    ],
  },
];

test('findShipment returns the matching shipment object for a known id', () => {
  const result = findShipment(shipments, 'HP-48213');
  assert.equal(result, shipments[0]);
});

test('findShipment returns null for an unknown id', () => {
  assert.equal(findShipment(shipments, 'HP-99999'), null);
});

test('findShipment lookup is case-sensitive', () => {
  assert.equal(findShipment(shipments, 'hp-48213'), null);
  assert.equal(findShipment(shipments, 'Hp-48213'), null);
  assert.equal(findShipment(shipments, 'HP-48213'), shipments[0]);
});

test('findShipment returns null for non-array shipments or non-string id', () => {
  assert.equal(findShipment(null, 'HP-48213'), null);
  assert.equal(findShipment([], 'HP-48213'), null);
  assert.equal(findShipment(shipments, 48213), null);
  assert.equal(findShipment(shipments, undefined), null);
});

test('formatShipment produces a result with status, eta, and full history oldest-first', () => {
  const result = formatShipment(shipments[0]);

  assert.equal(result.status, 'delivered');
  assert.equal(result.eta, '2026-12-09T18:00:00Z');
  assert.equal(result.history.length, 3);

  assert.deepEqual(result.history[0], {
    time: '2026-12-08T09:00:00Z',
    status: 'label_created',
    place: 'Northgate Depot, Port Avon',
  });
  assert.deepEqual(result.history[1], {
    time: '2026-12-08T12:00:00Z',
    status: 'collected',
    place: 'Northgate Depot, Port Avon',
  });
  assert.deepEqual(result.history[2], {
    time: '2026-12-09T15:00:00Z',
    status: 'delivered',
    place: 'Elm Street, Port Avon',
  });
});

test('formatShipment preserves the original oldest-first order of history', () => {
  const result = formatShipment(shipments[1]);
  assert.equal(result.history[0].time, '2026-12-13T08:15:00Z');
  assert.equal(result.history[1].time, '2026-12-15T06:15:00Z');
});

test('formatShipment returns null for invalid input', () => {
  assert.equal(formatShipment(null), null);
  assert.equal(formatShipment(undefined), null);
  assert.equal(formatShipment('HP-48213'), null);
});

test('formatShipment handles a shipment with no history array', () => {
  const result = formatShipment({ id: 'HP-1', status: 'label_created', eta: '2026-12-17T18:00:00Z' });
  assert.equal(result.status, 'label_created');
  assert.equal(result.eta, '2026-12-17T18:00:00Z');
  assert.deepEqual(result.history, []);
});

test('formatNotFound returns a friendly not-found message string', () => {
  const message = formatNotFound();
  assert.equal(typeof message, 'string');
  assert.match(message, /not found/i);
  assert.match(message, /check your number/i);
});
