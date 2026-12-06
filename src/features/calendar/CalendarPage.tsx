import { ChevronLeft, ChevronRight } from 'lucide-react';
import CalendarGrid from '../../components/CalendarGrid';
import PageIntro from '../../components/layout/PageIntro';
import type { Activity, Entry, Goal, EntryPatch } from '../../types';
import { countHabitProgress, countPrayerProgress, hasJournal } from '../../lib/entry';
import { formatDate, formatMonth, shiftMonth } from '../../lib/date';
import { goalUnit } from '../goals/model';

type CalendarPageProps = {
  month: string;
  date: string;
  today: string;
  entry: Entry;
  goals: Record<string, Goal[]>;
  activities: Activity[];
  describeDay: (date: string) => { label: string; marks: string[] };
  onMonthChange: (month: string) => void;
  onDateChange: (date: string) => void;
  onToday: () => void;
  onNavigate: (page: 'Worship' | 'Journal') => void;
  saveEntry: (patch: EntryPatch) => void;
};

export default function CalendarPage({
  month,
  date,
  today,
  entry,
  goals,
  activities,
  describeDay,
  onMonthChange,
  onDateChange,
  onToday,
  onNavigate,
  saveEntry,
}: CalendarPageProps) {
  const prayerProgress = countPrayerProgress(entry);
  const habitProgress = countHabitProgress(entry);
  const selectedMonthGoals = goals[date.slice(0, 7)] || [];
  const selectedActivities = activities.filter(
    (activity) => activity.activity_date === date && selectedMonthGoals.some((goal) => goal.id === activity.goal_id),
  );

  return (
    <>
      <PageIntro
        page="Calendar"
        title="Spiritual Calendar"
        subtitle="Lihat perjalananmu dari hari ke hari dalam satu tampilan yang manis dan teratur."
      />
      <div className="calendar-layout">
        <section className="paper card-soft calendar-panel">
          <div className="section-title">
            <button
              type="button"
              className="plain icon-only"
              aria-label="Bulan sebelumnya"
              onClick={() => onMonthChange(shiftMonth(month, -1))}
            >
              <ChevronLeft />
            </button>
            <div>
              <p className="kicker">MONTHLY VIEW</p>
              <h2>{formatMonth(month)}</h2>
            </div>
            <button
              type="button"
              className="plain icon-only"
              aria-label="Bulan berikutnya"
              onClick={() => onMonthChange(shiftMonth(month, 1))}
            >
              <ChevronRight />
            </button>
          </div>
          <CalendarGrid
            month={month}
            today={today}
            selected={date}
            describe={describeDay}
            onSelect={onDateChange}
          />
          <button type="button" className="plain calendar-today" onClick={onToday}>
            Kembali ke hari ini
          </button>
          <div className="calendar-legend" aria-label="Legenda kalender">
            <span><b data-mark="✓">✓</b> Ibadah</span>
            <span><b data-mark="♡">♡</b> Jurnal</span>
            <span><b data-mark="☾">☾</b> Puasa</span>
            <span><b data-mark="✿">✿</b> Menstruasi</span>
            <span><b data-mark="·">·</b> Catatan</span>
            <span><b data-mark="◆">◆</b> Progress target</span>
          </div>
        </section>

        <section className="paper card-soft calendar-details">
          <div className="section-title">
            <div>
              <p className="kicker">SELECTED DAY</p>
              <h2>{formatDate(date)}</h2>
            </div>
            <small className="bubble">{hasJournal(entry) ? 'Jurnal terisi' : 'Belum ada jurnal'}</small>
          </div>
          <p className="hint">Catatan untuk tanggal yang dipilih.</p>
          {!date.startsWith(`${month}-`) && (
            <p className="hint">Tanggal terpilih berada di bulan lain. Pilih tanggal pada kalender untuk melihat catatan bulan ini.</p>
          )}

          <div className="day-summary">
            <div>
              <small>Salat selesai</small>
              <strong>{prayerProgress.eligible ? `${prayerProgress.completed}/${prayerProgress.eligible}` : 'Berhalangan'}</strong>
            </div>
            <div>
              <small>Amalan tercatat</small>
              <strong>{habitProgress.completed}/{habitProgress.eligible}</strong>
            </div>
          </div>

          {selectedActivities.map((activity) => {
            const goal = selectedMonthGoals.find((item) => item.id === activity.goal_id);
            if (!goal) return null;
            return (
              <div className="calendar-activity" key={activity.id}>
                <strong>{goal.title}</strong>
                <small>+{activity.amount} {goalUnit(goal)}</small>
              </div>
            );
          })}

          <label className="note-label" htmlFor="calendar-note">Little memories</label>
          <textarea
            id="calendar-note"
            placeholder="Tuliskan catatan kecil, suasana hati, atau hal yang ingin kamu ingat dari hari ini…"
            value={entry.notes}
            onChange={(event) => saveEntry({ notes: event.target.value })}
          />
          <div className="actions">
            <button type="button" onClick={() => onNavigate('Worship')}>Lihat ibadah</button>
            <button type="button" className="plain" onClick={() => onNavigate('Journal')}>Buka jurnal</button>
          </div>
        </section>
      </div>
    </>
  );
}
