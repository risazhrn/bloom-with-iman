import test from 'node:test';
import assert from 'node:assert/strict';
import { daysInMonth, shiftMonth } from '../src/lib/date.ts';

test('month navigation crosses year boundaries', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
});

test('month length accounts for leap years', () => {
  assert.equal(daysInMonth('2024-02'), 29);
  assert.equal(daysInMonth('2025-02'), 28);
});
