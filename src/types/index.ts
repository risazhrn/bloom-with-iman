export type PrayerStatus = 'pending' | 'ontime' | 'done' | 'missed' | 'excused';

export type Entry = {
  prayers: Record<string, PrayerStatus | string>;
  habits: Record<string, boolean>;
  period: boolean;
  mood: string;
  notes: string;
  journal: Record<string, string>;
  fasting: string;
};

export type EntryPatch = Partial<Omit<Entry, 'prayers' | 'habits' | 'journal'>> & {
  prayers?: Record<string, PrayerStatus | string>;
  habits?: Record<string, boolean>;
  journal?: Record<string, string>;
};

export type Goal = {
  id: string;
  title: string;
  habit: string;
  target: number;
  manual: number;
  unit?: string;
};

export type Activity = {
  id: string;
  goal_id: string;
  month_start: string;
  activity_date: string;
  amount: number;
  note: string;
};

export type PageName = 'Home' | 'Calendar' | 'Worship' | 'Journal' | 'Goals' | 'Settings';
export type GoalFilter = 'all' | 'ongoing' | 'done';
export type GoalDialog = 'create' | 'progress' | 'history' | 'edit' | null;
