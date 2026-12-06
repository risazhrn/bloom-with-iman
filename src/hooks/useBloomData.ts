import { useCallback, useEffect, useRef, useState } from 'react';
import type { Activity, Entry, EntryPatch, Goal } from '../types';
import { createEmptyEntry } from '../lib/entry';
import { supabase } from '../lib/supabase';
import { mutationFeedback, type Feedback } from '../lib/feedback';

type SyncOperation =
  | { kind: 'entry'; date: string; patch: Record<string, unknown> }
  | { kind: 'goals'; month: string; changed: Goal[]; removed: string[] }
  | { kind: 'activity'; activity: Activity; remove: boolean };

type StoreState = {
  entries: Record<string, Entry>;
  goals: Record<string, Goal[]>;
  activities: Activity[];
};

const EMPTY_STORE: StoreState = { entries: {}, goals: {}, activities: [] };
const DEMO_KEYS = {
  entries: 'bloom-demo:v1:entries',
  goals: 'bloom-demo:v1:goals',
  activities: 'bloom-demo:v1:activities',
};
const LEGACY_DEMO_KEYS = {
  entries: 'bloom-demo-entries',
  goals: 'bloom-demo-goals',
  activities: 'bloom-demo-activity',
};

function mergeEntry(current: Entry, patch: EntryPatch): Entry {
  return {
    ...current,
    ...patch,
    prayers: { ...current.prayers, ...patch.prayers },
    habits: { ...current.habits, ...patch.habits },
    journal: { ...current.journal, ...patch.journal },
  };
}

function normalizeEntry(value: Partial<Entry> | null | undefined): Entry {
  return {
    ...createEmptyEntry(),
    ...value,
    prayers: value?.prayers || {},
    habits: value?.habits || {},
    journal: value?.journal || {},
    period: Boolean(value?.period),
    mood: value?.mood || '',
    notes: value?.notes || '',
    fasting: value?.fasting || '',
  };
}

function normalizeGoalList(value: unknown): Goal[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((goal): goal is Goal => Boolean(goal && typeof goal === 'object' && goal.id && goal.title))
    .map((goal) => ({
      ...goal,
      target: Number.isSafeInteger(Number(goal.target)) && Number(goal.target) > 0 ? Number(goal.target) : 1,
      manual: Number.isFinite(Number(goal.manual)) ? Number(goal.manual) : 0,
    }));
}

function normalizeStore(value: Partial<StoreState> | null | undefined): StoreState {
  const rawEntries = value?.entries && typeof value.entries === 'object' ? value.entries : {};
  const rawGoals = value?.goals && typeof value.goals === 'object' ? value.goals : {};
  return {
    entries: Object.fromEntries(
      Object.entries(rawEntries).map(([date, entry]) => [date, normalizeEntry(entry)]),
    ),
    goals: Object.fromEntries(
      Object.entries(rawGoals).map(([month, goalList]) => [month, normalizeGoalList(goalList)]),
    ),
    activities: Array.isArray(value?.activities) ? value.activities : [],
  };
}

function readVersionedValue(key: keyof typeof DEMO_KEYS, fallback: string): string {
  const current = localStorage.getItem(DEMO_KEYS[key]);
  if (current !== null) return current;

  const legacy = localStorage.getItem(LEGACY_DEMO_KEYS[key]);
  if (legacy === null) return fallback;

  try {
    localStorage.setItem(DEMO_KEYS[key], legacy);
    localStorage.removeItem(LEGACY_DEMO_KEYS[key]);
  } catch {
    // Keep reading the legacy value if storage is temporarily read-only.
  }
  return legacy;
}

function readLocalStore(): StoreState {
  try {
    return normalizeStore({
      entries: JSON.parse(readVersionedValue('entries', '{}')),
      goals: JSON.parse(readVersionedValue('goals', '{}')),
      activities: JSON.parse(readVersionedValue('activities', '[]')),
    });
  } catch (error) {
    console.error('Could not read local Bloom data', error);
    return EMPTY_STORE;
  }
}

export function useBloomData(userId?: string) {
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [goals, setGoals] = useState<Record<string, Goal[]>>({});
  const [activities, setActivities] = useState<Activity[]>([]);
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [activityMigrationMissing, setActivityMigrationMissing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const feedbackSequence = useRef(0);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notify = useCallback((message: Omit<Feedback, 'id'>, delay = 0) => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    const publish = () => setFeedback({ ...message, id: ++feedbackSequence.current });
    if (delay) feedbackTimer.current = setTimeout(publish, delay);
    else publish();
  }, []);
  const dismissFeedback = useCallback((id: number) => setFeedback(current => current?.id === id ? null : current), []);
  const localFailure = useCallback(() => {
    setStatus('Penyimpanan lokal belum berhasil');
    notify({ kind: 'error', title: 'Belum berhasil disimpan', message: 'Perubahan masih ada di tampilan, tetapi belum tersimpan di browser. Periksa ruang penyimpanan dan coba ubah kembali.' });
  }, [notify]);

  const entriesRef = useRef<Record<string, Entry>>({});
  const goalsRef = useRef<Record<string, Goal[]>>({});
  const activitiesRef = useRef<Activity[]>([]);
  const pendingRef = useRef(new Map<string, SyncOperation>());
  const activeUserRef = useRef<string | undefined>(userId);
  const generationRef = useRef(0);
  const loadSequenceRef = useRef(0);
  const mutationSequenceRef = useRef(0);
  const busyRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const queueStorageKey = (id: string) => `bloom-pending-v19:${id}`;

  const persistQueue = useCallback(() => {
    if (!userId) return;
    try {
      if (pendingRef.current.size > 0) {
        localStorage.setItem(queueStorageKey(userId), JSON.stringify([...pendingRef.current]));
      } else {
        localStorage.removeItem(queueStorageKey(userId));
      }
    } catch (error) {
      console.error('Could not persist the sync queue', error);
    }
  }, [userId]);

  const load = useCallback(async () => {
    const client = supabase;

    if (client && !userId) return;
    if (pendingRef.current.size > 0 || busyRef.current) return;

    const generation = generationRef.current;
    const sequence = ++loadSequenceRef.current;
    const mutationSequence = mutationSequenceRef.current;

    try {
      let nextEntries: Record<string, Entry>;
      let nextGoals: Record<string, Goal[]>;
      let nextActivities: Activity[] = [];
      let missingActivityMigration = false;

      if (client && userId) {
        const readAll = async (table: string, columns: string, orderBy: string) => {
          const rows: any[] = [];
          for (let offset = 0; ; offset += 500) {
            const { data, error } = await client
              .from(table)
              .select(columns)
              .eq('user_id', userId)
              .order(orderBy)
              .range(offset, offset + 499);
            if (error) throw error;
            rows.push(...(data || []));
            if (!data || data.length < 500) return rows;
          }
        };

        const [entryRows, goalRows] = await Promise.all([
          readAll('daily_entries', 'entry_date,data', 'entry_date'),
          readAll('monthly_goals', 'month_start,data', 'month_start'),
        ]);

        try {
          nextActivities = await readAll(
            'goal_activity',
            'id,goal_id,month_start,activity_date,amount,note',
            'id',
          );
        } catch (error) {
          const databaseError = error as { code?: string; message?: string };
          const migrationIsMissing =
            databaseError.code === '42P01' || databaseError.code === 'PGRST205';
          if (!migrationIsMissing) throw error;
          // Keep worship and journal pages usable when the optional progress migration is absent.
          console.warn('Goal activity table is unavailable. Run migration 003_goal_activity.sql.', error);
          missingActivityMigration = true;
        }

        nextEntries = Object.fromEntries(
          entryRows.map((row) => [row.entry_date, normalizeEntry(row.data)]),
        );
        nextGoals = Object.fromEntries(
          goalRows.map((row) => [String(row.month_start).slice(0, 7), normalizeGoalList(row.data)]),
        );
      } else {
        const local = readLocalStore();
        nextEntries = local.entries;
        nextGoals = local.goals;
        nextActivities = local.activities;
      }

      if (
        generation !== generationRef.current ||
        sequence !== loadSequenceRef.current ||
        mutationSequence !== mutationSequenceRef.current ||
        pendingRef.current.size > 0 ||
        busyRef.current
      ) {
        return;
      }

      entriesRef.current = nextEntries;
      goalsRef.current = nextGoals;
      activitiesRef.current = nextActivities;
      setEntries(nextEntries);
      setGoals(nextGoals);
      setActivities(nextActivities);
      setActivityMigrationMissing(missingActivityMigration);
      setReady(true);
      if (client) {
        setLastSync(new Date());
        setStatus(
          missingActivityMigration
            ? 'Tersinkronisasi · Riwayat progress perlu migrasi'
            : 'Tersinkronisasi ♡',
        );
      } else {
        setStatus('Mode demo lokal ♡');
      }
    } catch (error) {
      console.error('Could not load Bloom data', error);
      if (generation === generationRef.current && sequence === loadSequenceRef.current) {
        setStatus('Belum berhasil memuat data — coba lagi ya ♡');
        setReady(true);
      }
    }
  }, [userId]);

  const executeOperation = useCallback(
    async (operation: SyncOperation) => {
      if (!supabase || !userId || activeUserRef.current !== userId) {
        throw new Error('The active account changed before the save completed.');
      }

      const result =
        operation.kind === 'entry'
          ? await supabase.rpc('bloom_patch_entry', {
              p_date: operation.date,
              p_patch: operation.patch,
            })
          : operation.kind === 'goals'
            ? await supabase.rpc('bloom_patch_goals', {
                p_month: operation.month,
                p_changed: operation.changed,
                p_removed: operation.removed,
              })
            : operation.remove
              ? await supabase
                  .from('goal_activity')
                  .delete()
                  .eq('user_id', userId)
                  .eq('id', operation.activity.id)
              : await supabase
                  .from('goal_activity')
                  .upsert({ ...operation.activity, user_id: userId }, { onConflict: 'user_id,id' });

      if (result.error) throw result.error;
    },
    [userId],
  );

  const flush = useCallback(async () => {
    if (!supabase || !userId || busyRef.current) return;
    busyRef.current = true;
    const generation = generationRef.current;
    let completed = false;
    const acknowledged: SyncOperation[] = [];

    try {
      while (pendingRef.current.size > 0 && generation === generationRef.current) {
        const first = pendingRef.current.entries().next().value as
          | [string, SyncOperation]
          | undefined;
        if (!first) break;

        const [key, operation] = first;
        await executeOperation(operation);
        if (generation !== generationRef.current) return;

        acknowledged.push(operation);
        if (pendingRef.current.get(key) === operation) {
          pendingRef.current.delete(key);
        }
        setPendingCount(pendingRef.current.size);
        persistQueue();
      }

      if (generation === generationRef.current) {
        setStatus('Tersinkronisasi ♡');
        setLastSync(new Date());
        if (acknowledged.length) notify(mutationFeedback(acknowledged, true));
        completed = true;
      }
    } catch (error) {
      console.error('Could not sync Bloom data', error);
      if (generation === generationRef.current) {
        setStatus('Belum berhasil menyimpan — klik Coba lagi ♡');
        notify({ kind: 'error', title: 'Belum berhasil menyimpan', message: 'Sebagian perubahan mungkin sudah tersimpan. Perubahan yang masih tertunda akan dicoba lagi.', retry: true });
      }
    } finally {
      busyRef.current = false;
      if (completed && generation === generationRef.current) void load();
    }
  }, [executeOperation, load, persistQueue, userId, notify]);

  const enqueue = useCallback(
    (key: string, operation: SyncOperation, delay = 0) => {
      pendingRef.current.set(key, operation);
      setPendingCount(pendingRef.current.size);
      persistQueue();
      setStatus('Menyimpan little moments…');

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (delay > 0) {
        saveTimerRef.current = setTimeout(() => void flush(), delay);
      } else {
        void flush();
      }
    },
    [flush, persistQueue],
  );

  const saveEntry = useCallback(
    (date: string, patch: EntryPatch) => {
      const current = entriesRef.current[date] || createEmptyEntry();
      const next = mergeEntry(current, patch);
      const nextEntries = { ...entriesRef.current, [date]: next };
      mutationSequenceRef.current += 1;
      entriesRef.current = nextEntries;
      setEntries(nextEntries);

      if (!supabase) {
        try {
          localStorage.setItem(DEMO_KEYS.entries, JSON.stringify(nextEntries));
          setStatus('Tersimpan di browser ♡');
          notify(mutationFeedback([{ kind: 'entry' }], false), patch.journal || 'notes' in patch ? 700 : 0);
        } catch {
          localFailure();
        }
        return;
      }

      for (const [field, value] of Object.entries(patch)) {
        if (['prayers', 'habits', 'journal'].includes(field)) {
          for (const [subKey, subValue] of Object.entries(value as Record<string, unknown>)) {
            const nestedPatch = { [field]: { [subKey]: subValue } };
            const key = `entry:${date}:${field}:${subKey}`;
            enqueue(key, { kind: 'entry', date, patch: nestedPatch }, field === 'journal' ? 700 : 0);
          }
        } else {
          const key = `entry:${date}:${field}`;
          enqueue(key, { kind: 'entry', date, patch: { [field]: value } }, field === 'notes' ? 700 : 0);
        }
      }
    },
    [enqueue, notify, localFailure],
  );

  const saveGoals = useCallback(
    (month: string, nextGoals: Goal[]) => {
      const previousGoals = goalsRef.current[month] || [];
      const changed = nextGoals.filter(
        (goal) => JSON.stringify(goal) !== JSON.stringify(previousGoals.find((item) => item.id === goal.id)),
      );
      const removed = previousGoals
        .filter((goal) => !nextGoals.some((item) => item.id === goal.id))
        .map((goal) => goal.id);
      let localCleanupFailed = false;
      if (changed.length === 0 && removed.length === 0) return;
      if (removed.length > 0) {
        const removedIds = new Set(removed);
        const remainingActivities = activitiesRef.current.filter((activity) => !removedIds.has(activity.goal_id));
        activitiesRef.current = remainingActivities;
        setActivities(remainingActivities);
        if (!supabase) {
          try {
            localStorage.setItem(DEMO_KEYS.activities, JSON.stringify(remainingActivities));
          } catch {
            localCleanupFailed = true;
          }
        }
      }
      const next = { ...goalsRef.current, [month]: nextGoals };
      mutationSequenceRef.current += 1;
      goalsRef.current = next;
      setGoals(next);

      if (!supabase) {
        try {
          localStorage.setItem(DEMO_KEYS.goals, JSON.stringify(next));
          if (localCleanupFailed) throw new Error('Activity cleanup failed');
          setStatus('Tersimpan di browser ♡');
          notify(mutationFeedback([{ kind: 'goals', removed }], false));
        } catch {
          localFailure();
        }
        return;
      }

      enqueue(`goals:${month}:${crypto.randomUUID()}`, {
        kind: 'goals',
        month: `${month}-01`,
        changed,
        removed,
      });
    },
    [enqueue, notify, localFailure],
  );

  const saveActivity = useCallback(
    (activity: Activity, remove = false) => {
      const next = remove
        ? activitiesRef.current.filter((item) => item.id !== activity.id)
        : [...activitiesRef.current.filter((item) => item.id !== activity.id), activity];
      mutationSequenceRef.current += 1;
      activitiesRef.current = next;
      setActivities(next);

      if (!supabase) {
        try {
          localStorage.setItem(DEMO_KEYS.activities, JSON.stringify(next));
          setStatus('Tersimpan di browser ♡');
          notify(mutationFeedback([{ kind: 'activity', remove }], false));
        } catch {
          localFailure();
        }
        return;
      }

      enqueue(`activity:${activity.id}`, { kind: 'activity', activity, remove });
    },
    [enqueue, notify, localFailure],
  );

  const retry = useCallback(() => {
    if (pendingRef.current.size > 0) void flush();
    else void load();
  }, [flush, load]);

  useEffect(() => {
    generationRef.current += 1;
    setFeedback(null);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    activeUserRef.current = userId;
    setLastSync(null);
    setActivityMigrationMissing(false);
    pendingRef.current.clear();
    setPendingCount(0);
    entriesRef.current = {};
    goalsRef.current = {};
    activitiesRef.current = [];
    setEntries({});
    setGoals({});
    setActivities([]);
    setReady(false);

    if (supabase && userId) {
      try {
        const savedQueue = JSON.parse(localStorage.getItem(queueStorageKey(userId)) || '[]');
        if (Array.isArray(savedQueue)) pendingRef.current = new Map(savedQueue);
      } catch (error) {
        console.error('Could not restore pending changes', error);
      }
    }

    const refreshWhenAvailable = () => {
      if (pendingRef.current.size > 0) void flush();
      else if (!busyRef.current) void load();
    };

    if (!supabase || userId) refreshWhenAvailable();
    window.addEventListener('focus', refreshWhenAvailable);
    window.addEventListener('online', refreshWhenAvailable);
    const interval = window.setInterval(refreshWhenAvailable, 60_000);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
      window.removeEventListener('focus', refreshWhenAvailable);
      window.removeEventListener('online', refreshWhenAvailable);
      window.clearInterval(interval);
    };
  }, [flush, load, userId]);

  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (pendingRef.current.size > 0 || busyRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, []);

  return {
    entries,
    goals,
    activities,
    status,
    ready,
    lastSync,
    activityMigrationMissing,
    pendingCount,
    feedback, notify, dismissFeedback,
    saveEntry,
    saveGoals,
    saveActivity,
    retry,
    refresh: load,
  };
}
