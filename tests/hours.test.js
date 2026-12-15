import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  COMPANY_UTC_OFFSET_MINUTES,
  COMPANY_TIME_ZONE,
  WEEKLY_SCHEDULE,
  isOpen,
} from '../src/hours.js';

// Helper: build a Date from a UTC instant string.
function utc(iso) {
  return new Date(iso);
}

// Helper: build a Date that represents a given company-local wall-clock time.
// companyLocalISO like "2026-12-14T12:00" → subtracts the offset to get UTC.
function companyLocal(companyLocalISO) {
  const utcIso = `${companyLocalISO}:00Z`;
  const d = new Date(utcIso);
  return new Date(d.getTime() - COMPANY_UTC_OFFSET_MINUTES * 60 * 1000);
}

test('the company time zone is a fixed, explicit offset', () => {
  assert.equal(typeof COMPANY_TIME_ZONE, 'string');
  assert.equal(COMPANY_UTC_OFFSET_MINUTES, 120);
  assert.match(COMPANY_TIME_ZONE, /UTC/);
});

test('the weekly schedule is Monday–Saturday 07:00–20:00, Sunday closed', () => {
  assert.equal(WEEKLY_SCHEDULE[0], null);
  for (let day = 1; day <= 6; day++) {
    assert.deepEqual(WEEKLY_SCHEDULE[day], { open: '07:00', close: '20:00' });
  }
});

test('isOpen returns true for a Monday at noon in the fixed company time zone', () => {
  // Monday 12:00 company-local = 10:00 UTC
  assert.equal(isOpen(companyLocal('2026-12-14T12:00')), true);
});

test('isOpen returns true on a Saturday within operating hours', () => {
  // Saturday 12:00 company-local
  assert.equal(isOpen(companyLocal('2026-12-12T12:00')), true);
});

test('isOpen returns false on Sunday', () => {
  // Sunday 12:00 company-local
  assert.equal(isOpen(companyLocal('2026-12-13T12:00')), false);
});

test('isOpen returns false before 07:00 on a weekday', () => {
  // Monday 06:59 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T06:59')), false);
});

test('isOpen returns false after 20:00 on a weekday', () => {
  // Monday 20:01 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T20:01')), false);
});

test('isOpen treats exactly 07:00 as open', () => {
  // Monday 07:00 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T07:00')), true);
});

test('isOpen treats exactly 20:00 as closed', () => {
  // Monday 20:00 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T20:00')), false);
});

test('isOpen returns false just before midnight on a weekday', () => {
  // Monday 23:59 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T23:59')), false);
});

test('isOpen returns false at midnight on a weekday', () => {
  // Monday 00:00 company-local
  assert.equal(isOpen(companyLocal('2026-12-14T00:00')), false);
});

test('isOpen evaluates the given Date in the fixed company time zone, not the host local time', () => {
  // 2026-12-14T05:30:00Z is Monday 05:30 in UTC (closed),
  // but Monday 07:30 in company time UTC+02:00 (open).
  // If the function used host/UTC time it would return false.
  assert.equal(isOpen(utc('2026-12-14T05:30:00Z')), true);

  // 2026-12-14T18:30:00Z is Monday 18:30 in UTC (open),
  // but Monday 20:30 in company time UTC+02:00 (closed).
  assert.equal(isOpen(utc('2026-12-14T18:30:00Z')), false);
});

test('isOpen returns false for invalid or non-Date input', () => {
  assert.equal(isOpen(new Date('not-a-date')), false);
  assert.equal(isOpen(null), false);
  assert.equal(isOpen(undefined), false);
  assert.equal(isOpen('2026-12-14T12:00:00Z'), false);
});
