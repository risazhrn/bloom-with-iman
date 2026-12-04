import type { Entry, Goal } from '../types';
import { HABITS, PRAYERS } from './constants.ts';

export function createEmptyEntry(): Entry {
  return {
    prayers: {},
    habits: {},
    period: false,
    mood: '',
    notes: '',
    journal: {},
    fasting: '',
  };
}

export function isPrayerComplete(entry: Entry, prayer: string): boolean {
  return ['done', 'ontime'].includes(entry.prayers[prayer]);
}

export function isPrayerExcused(entry: Entry, prayer: string): boolean {
  return (
    entry.prayers[prayer] === 'excused' ||
    (entry.period && !isPrayerComplete(entry, prayer) && entry.prayers[prayer] !== 'missed')
  );
}

export function countPrayerProgress(entry: Entry) {
  return {
    completed: PRAYERS.filter((prayer) => isPrayerComplete(entry, prayer)).length,
    eligible: PRAYERS.filter((prayer) => !isPrayerExcused(entry, prayer)).length,
  };
}

export function isHabitComplete(entry: Entry, habit: string): boolean {
  return Boolean(entry.habits[habit]);
}

export function countHabitProgress(entry: Entry) {
  const completed = HABITS.filter((habit) => isHabitComplete(entry, habit)).length;
  const eligible = HABITS.filter((habit, index) => !entry.period || index >= 3 || isHabitComplete(entry, habit)).length;
  return { completed, eligible };
}

export function hasJournal(entry: Entry): boolean {
  return Object.values(entry.journal).some((value) => value.trim().length > 0);
}

export function hasWorshipActivity(entry: Entry): boolean {
  return (
    Object.values(entry.prayers).some((value) => ['done', 'ontime'].includes(value)) ||
    Object.values(entry.habits).some(Boolean)
  );
}

export function isGoalCompleted(goal: Goal, progress: number): boolean {
  return progress >= goal.target;
}
