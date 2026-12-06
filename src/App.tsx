import { useEffect, useState } from 'react';
import { Flower2, Sparkles } from 'lucide-react';
import AppShell from './components/layout/AppShell';
import FeedbackToast from './components/FeedbackToast';
import type { Entry, EntryPatch, Goal, PageName } from './types';
import { useAuth } from './features/auth/useAuth';
import LoginPage from './features/auth/LoginPage';
import HomePage from './features/home/HomePage';
import WorshipPage from './features/worship/WorshipPage';
import JournalPage from './features/journal/JournalPage';
import CalendarPage from './features/calendar/CalendarPage';
import GoalsPage from './features/goals/GoalsPage';
import SettingsPage from './features/settings/SettingsPage';
import { useBloomData } from './hooks/useBloomData';
import { isCloudEnabled } from './lib/supabase';
import { PRAYERS, REMINDERS } from './lib/constants';
import { formatDate, localDate } from './lib/date';
import {
  countHabitProgress,
  countPrayerProgress,
  createEmptyEntry,
  hasJournal,
  hasWorshipActivity,
  isHabitComplete,
  isPrayerComplete,
} from './lib/entry';
import { manualTotal } from './features/goals/model';

export default function App() {
  const auth = useAuth();
  const userId = auth.session?.user.id;
  const store = useBloomData(userId);

  const [page, setPage] = useState<PageName>('Home');
  const [today, setToday] = useState(localDate());
  const [date, setDate] = useState(localDate());
  const [calendarMonth, setCalendarMonth] = useState(localDate().slice(0, 7));
  const [homeMonth, setHomeMonth] = useState(localDate().slice(0, 7));
  const [goalMonth, setGoalMonth] = useState(localDate().slice(0, 7));

  useEffect(() => {
    const updateToday = () => setToday(localDate());
    window.addEventListener('focus', updateToday);
    const interval = window.setInterval(updateToday, 60_000);
    return () => {
      window.removeEventListener('focus', updateToday);
      window.clearInterval(interval);
    };
  }, []);

  const activeDate = page === 'Home' ? today : date;
  const entry: Entry = store.entries[activeDate] || createEmptyEntry();
  const currentMonth = today.slice(0, 7);
  const currentMonthGoals = store.goals[currentMonth] || [];
  const selectedMonthGoals = store.goals[goalMonth] || [];
  const prayerProgress = countPrayerProgress(entry);
  const habitProgress = countHabitProgress(entry);

  const chooseDate = (nextDate: string) => {
    setDate(nextDate);
    setCalendarMonth(nextDate.slice(0, 7));
  };

  const navigate = (nextPage: PageName) => {
    if (nextPage === 'Home') chooseDate(today);
    if (page === 'Home' && ['Calendar', 'Worship', 'Journal'].includes(nextPage)) chooseDate(today);
    if (nextPage === 'Calendar') setCalendarMonth((page === 'Home' ? today : date).slice(0, 7));
    if (nextPage === 'Goals' && page === 'Home') setGoalMonth(currentMonth);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveActiveEntry = (patch: EntryPatch) => store.saveEntry(activeDate, patch);

  const getGoalProgress = (goal: Goal, month = goalMonth): number => {
    if (goal.habit === 'manual') return manualTotal(goal, store.activities, month);

    return Object.entries(store.entries)
      .filter(([dateKey]) => dateKey.startsWith(`${month}-`))
      .reduce((total, [, dayEntry]) => {
        if (goal.habit === 'salah') {
          return total + PRAYERS.filter((prayer) => isPrayerComplete(dayEntry, prayer)).length;
        }
        if (goal.habit === 'ontime') {
          return total + PRAYERS.filter((prayer) => dayEntry.prayers[prayer] === 'ontime').length;
        }
        if (goal.habit === 'fasting') {
          return total + Number(Boolean(dayEntry.fasting) && !['Tidak puasa', 'Berhalangan'].includes(dayEntry.fasting));
        }
        if (goal.habit === 'fasting-sunnah') {
          return total + Number(['Senin-Kamis', 'Ayyamul Bidh'].includes(dayEntry.fasting));
        }
        if (goal.habit === 'fasting-mon-thu') {
          return total + Number(dayEntry.fasting === 'Senin-Kamis');
        }
        if (goal.habit === 'journal') return total + Number(hasJournal(dayEntry));
        return total + Number(isHabitComplete(dayEntry, goal.habit));
      }, 0);
  };

  const describeDay = (day: string) => {
    const dayEntry = store.entries[day];
    const marks: string[] = [];
    const labels: string[] = [];
    const addMark = (condition: unknown, symbol: string, label: string) => {
      if (!condition) return;
      marks.push(symbol);
      labels.push(label);
    };

    if (dayEntry) {
      addMark(hasWorshipActivity(dayEntry), '✓', 'ibadah');
      addMark(hasJournal(dayEntry), '♡', 'jurnal');
      addMark(
        dayEntry.fasting && !['Tidak puasa', 'Berhalangan'].includes(dayEntry.fasting),
        '☾',
        'puasa',
      );
      addMark(dayEntry.period, '✿', 'menstruasi');
      addMark(dayEntry.notes.trim(), '·', 'catatan');
    }

    const hasGoalActivity = store.activities.some((activity) => {
      if (activity.activity_date !== day) return false;
      return (store.goals[day.slice(0, 7)] || []).some((goal) => goal.id === activity.goal_id);
    });
    addMark(hasGoalActivity, '◆', 'progress target');

    return { label: [formatDate(day), ...labels].join(', '), marks };
  };

  const todayGoalProgress = (goal: Goal) => getGoalProgress(goal, currentMonth);
  const doneGoals = currentMonthGoals.filter((goal) => todayGoalProgress(goal) >= goal.target).length;
  const reminder = REMINDERS[new Date(`${today}T12:00:00`).getDate() % REMINDERS.length];
  const firstName = auth.session?.user.user_metadata?.full_name?.split(' ')[0] || 'lovely';

  const renderPage = () => {
    if (page === 'Home') {
      return (
        <HomePage
          firstName={firstName}
          today={today}
          entry={store.entries[today] || createEmptyEntry()}
          month={homeMonth}
          goals={currentMonthGoals}
          goalProgress={todayGoalProgress}
          doneGoals={doneGoals}
          prayerCount={prayerProgress.completed}
          prayerEligible={prayerProgress.eligible}
          habitCount={habitProgress.completed}
          habitEligible={habitProgress.eligible}
          reminder={reminder}
          saveEntry={(patch) => store.saveEntry(today, patch)}
          onNavigate={navigate}
          onChooseDate={chooseDate}
          onMonthChange={setHomeMonth}
          describeDay={describeDay}
        />
      );
    }

    if (page === 'Worship') {
      return (
        <WorshipPage
          date={date}
          entry={entry}
          prayerCount={prayerProgress.completed}
          prayerEligible={prayerProgress.eligible}
          habitCount={habitProgress.completed}
          habitEligible={habitProgress.eligible}
          onDateChange={chooseDate}
          onToday={() => chooseDate(today)}
          saveEntry={saveActiveEntry}
        />
      );
    }

    if (page === 'Journal') {
      return (
        <JournalPage
          date={date}
          entry={entry}
          onDateChange={chooseDate}
          onToday={() => chooseDate(today)}
          saveEntry={saveActiveEntry}
        />
      );
    }

    if (page === 'Calendar') {
      return (
        <CalendarPage
          month={calendarMonth}
          date={date}
          today={today}
          entry={entry}
          goals={store.goals}
          activities={store.activities}
          describeDay={describeDay}
          onMonthChange={setCalendarMonth}
          onDateChange={chooseDate}
          onToday={() => chooseDate(today)}
          onNavigate={(target) => navigate(target)}
          saveEntry={saveActiveEntry}
        />
      );
    }

    if (page === 'Goals') {
      return (
        <GoalsPage
          month={goalMonth}
          today={today}
          goals={selectedMonthGoals}
          activities={store.activities}
          progress={(goal) => getGoalProgress(goal, goalMonth)}
          onMonthChange={setGoalMonth}
          onThisMonth={() => setGoalMonth(currentMonth)}
          onSaveGoals={(nextGoals) => store.saveGoals(goalMonth, nextGoals)}
          onSaveActivity={store.saveActivity}
          onNavigate={navigate}
          onChooseDate={chooseDate}
        />
      );
    }

    return (
      <SettingsPage
        session={auth.session}
        cloudEnabled={isCloudEnabled}
        status={store.status}
        lastSync={store.lastSync}
        onRetry={store.retry}
        onSignOut={() => {
          if (store.pendingCount > 0) {
            store.notify({kind:'warning', title:'Perubahan belum tersinkron', message:'Sinkronkan catatan sebelum keluar agar perubahan tidak hilang.', retry:true});
            store.retry();
            return;
          }
          void auth.signOut();
        }}
      />
    );
  };
  const pageContent = renderPage();

  if (auth.loading) {
    return <main className="login login-loading"><Flower2 size={24} /> Memuat Bloom with Iman…</main>;
  }

  if (isCloudEnabled && !auth.session) {
    return <LoginPage error={auth.error} onSignIn={() => void auth.signIn()} />;
  }

  if (!store.ready) {
    return (
      <main className="login login-loading">
        <Sparkles size={22} />
        <div>
          <strong>Preparing your little space…</strong>
          <p className="hint">Sedang memuat catatan dan targetmu dengan lembut.</p>
          <button type="button" className="plain" onClick={store.retry}>Muat ulang</button>
        </div>
      </main>
    );
  }

  return (
    <AppShell
      page={page}
      today={today}
      status={store.status}
      isDemo={!isCloudEnabled}
      onNavigate={navigate}
      onRetry={store.retry}
      notice={
        store.activityMigrationMissing
          ? 'Riwayat progress goal belum tersedia. Jalankan supabase/003_goal_activity.sql satu kali di Supabase SQL Editor.'
          : undefined
      }
    >
      {pageContent}
      <FeedbackToast feedback={store.feedback} onDismiss={store.dismissFeedback} onRetry={store.retry} />
    </AppShell>
  );
}
