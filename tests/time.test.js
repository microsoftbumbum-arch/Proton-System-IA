import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNextZonedHour,
  getNextZonedMidnight,
  getZonedDateKey,
  getZonedHourKey,
} from '../src/services/time.js';

test('usa o horário de São Paulo para hora e dia', () => {
  const timestamp = Date.parse('2026-08-03T21:08:00Z');
  assert.equal(getZonedDateKey(timestamp), '2026-08-03');
  assert.equal(getZonedHourKey(timestamp), '2026-08-03T18');
  assert.equal(new Date(getNextZonedHour(timestamp)).toISOString(), '2026-08-03T22:00:00.000Z');
  assert.equal(new Date(getNextZonedMidnight(timestamp)).toISOString(), '2026-08-04T03:00:00.000Z');
});
