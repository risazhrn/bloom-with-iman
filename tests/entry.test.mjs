import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countHabitProgress,
  countPrayerProgress,
  createEmptyEntry,
  hasJournal,
  isPrayerExcused,
} from '../src/lib/entry.ts';

test('completed prayers remain counted during menstrual mode', () => {
  const entry = {
    ...createEmptyEntry(),
    period: true,
    prayers: { Subuh: 'done', Zuhur: 'ontime', Asar: 'pending' },
  };
  assert.deepEqual(countPrayerProgress(entry), { completed: 2, eligible: 2 });
  assert.equal(isPrayerExcused(entry, 'Asar'), true);
});

test('a prayer marked missed is not silently treated as excused', () => {
  const entry = { ...createEmptyEntry(), period: true, prayers: { Asar: 'missed' } };
  assert.equal(isPrayerExcused(entry, 'Asar'), false);
});

test('menstrual mode excludes the first three optional habits from the target', () => {
  const entry = { ...createEmptyEntry(), period: true, habits: { 'Zikir pagi': true } };
  assert.deepEqual(countHabitProgress(entry), { completed: 1, eligible: 5 });
});

test('journal is considered filled only when at least one field has text', () => {
  const entry = { ...createEmptyEntry(), journal: { gratitude: '   ', prayer: 'Doakan keluarga' } };
  assert.equal(hasJournal(entry), true);
  assert.equal(hasJournal({ ...entry, journal: { gratitude: ' ' } }), false);
});
