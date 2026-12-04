import type { Activity, Goal } from '../../types';

export type { Activity, Goal };

export function goalUnit(goal: Goal): string {
  if (goal.habit === 'manual') return goal.unit || 'kali';
  if (['salah', 'ontime'].includes(goal.habit)) return 'salat';
  return 'hari';
}

export function maxTarget(habit: string, month: string): number {
  const [year, monthNumber] = month.split('-').map(Number);
  const days = new Date(year, monthNumber, 0).getDate();
  return habit === 'manual' ? 2_147_483_647 : days * (['salah', 'ontime'].includes(habit) ? 5 : 1);
}

export function validTarget(value: number, habit: string, month: string): boolean {
  return Number.isSafeInteger(value) && value >= 1 && value <= maxTarget(habit, month);
}

export function manualTotal(goal: Goal, activities: Activity[], month: string): number {
  return (
    goal.manual +
    activities
      .filter((activity) => activity.goal_id === goal.id && activity.month_start === `${month}-01`)
      .reduce((total, activity) => total + activity.amount, 0)
  );
}
