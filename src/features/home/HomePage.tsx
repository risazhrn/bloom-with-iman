import { CalendarDays, ChevronLeft, ChevronRight, Target } from 'lucide-react';
import CalendarGrid from '../../components/CalendarGrid';
import PageIntro from '../../components/layout/PageIntro';
import PixelAsset from '../../components/ui/PixelAsset';
import type { Entry, EntryPatch, Goal, PageName } from '../../types';
import { PRAYERS, PRAYER_ASSETS } from '../../lib/constants';
import { formatMonth, shiftMonth } from '../../lib/date';
import { isPrayerComplete, isPrayerExcused } from '../../lib/entry';

type HomePageProps = {
  firstName: string;
  today: string;
  entry: Entry;
  month: string;
  goals: Goal[];
  goalProgress: (goal: Goal) => number;
  doneGoals: number;
  prayerCount: number;
  prayerEligible: number;
  habitCount: number;
  habitEligible: number;
  reminder: { title: string; body: string };
  saveEntry: (patch: EntryPatch) => void;
  onNavigate: (page: PageName) => void;
  onChooseDate: (date: string) => void;
  onMonthChange: (month: string) => void;
  describeDay: (date: string) => { label: string; marks: string[] };
};

export default function HomePage({
  firstName,
  today,
  entry,
  month,
  goals,
  goalProgress,
  doneGoals,
  prayerCount,
  prayerEligible,
  habitCount,
  habitEligible,
  reminder,
  saveEntry,
  onNavigate,
  onChooseDate,
  onMonthChange,
  describeDay,
}: HomePageProps) {
  return (
    <div className="pixel-dashboard">
      <PageIntro
        page="Home"
        title={`Assalamu’alaikum, ${firstName}`}
        subtitle="Semoga hari ini penuh ketenangan dan keberkahan."
      />

      <div className="stats pixel-stats">
        <button type="button" className="paper pixel-stat" onClick={() => onNavigate('Worship')}>
          <PixelAsset name="rug" className="reference-stat-icon" />
          <div>
            <h2>Daily Salah</h2>
            <strong>{prayerEligible === 0 ? 'Berhalangan' : `${prayerCount} / ${prayerEligible}`}</strong>
            <small>Salat selesai</small>
          </div>
        </button>
        <button type="button" className="paper pixel-stat" onClick={() => onNavigate('Worship')}>
          <PixelAsset name="heart" className="reference-stat-icon" />
          <div>
            <h2>Little Habits</h2>
            <strong>{habitCount} / {habitEligible}</strong>
            <small>Amalan tercatat</small>
          </div>
        </button>
        <button type="button" className="paper pixel-stat" onClick={() => onNavigate('Goals')}>
          <PixelAsset name="target" className="reference-stat-icon" />
          <div>
            <h2>Monthly Goals</h2>
            <strong>{doneGoals} / {goals.length}</strong>
            <small>Target tercapai</small>
          </div>
        </button>
      </div>

      <section className="pixel-motivation paper" aria-label="Motivasi hari ini">
        <div className="motivation-character">
          <img
            className="reference-girl"
            src="/pixel/ui/cozy-sanctuary.webp"
            alt="Ilustrasi muslimah membaca Al-Qur’an"
          />
        </div>
        <div className="motivation-copy">
          <span className="pixel-ribbon">Today’s Motivation ♡</span>
          <h2>{reminder.title}</h2>
          <p>{reminder.body}</p>
        </div>
      </section>

      <div className="pixel-home-grid">
        <section className="paper home-prayer-preview">
          <h2 className="icon-heading">
            <img className="reference-heading-icon" src="/pixel/v15/worship.png" alt="" />
            Today’s Worship
          </h2>
          <div className="home-prayer-list">
            {PRAYERS.map((prayer, index) => (
              <label
                key={prayer}
                className="home-prayer-row"
                data-completed={isPrayerComplete(entry, prayer)}
                data-excused={isPrayerExcused(entry, prayer)}
              >
                <img src={`/pixel/v16/${PRAYER_ASSETS[index]}.webp`} alt="" />
                <strong>{prayer}</strong>
                <select
                  aria-label={`Status salat ${prayer}`}
                  value={isPrayerExcused(entry, prayer) ? 'excused' : entry.prayers[prayer] || 'pending'}
                  onChange={(event) => saveEntry({ prayers: { [prayer]: event.target.value } })}
                >
                  <option value="pending">Belum</option>
                  <option value="ontime">Tepat waktu</option>
                  <option value="done">Sudah salat</option>
                  <option value="missed">Terlewat</option>
                  <option value="excused">Berhalangan</option>
                </select>
              </label>
            ))}
          </div>
          <button type="button" className="plain" onClick={() => onNavigate('Worship')}>
            Lihat semua ibadah <span aria-hidden="true">→</span>
          </button>
        </section>

        <section className="paper diary-card" aria-labelledby="home-diary-title">
          <div className="diary-card-heading">
            <div>
              <h2 id="home-diary-title">
                <img className="reference-heading-icon" src="/pixel/v15/book.png" alt="" />
                Daily Journal <span aria-hidden="true">♡</span>
              </h2>
              <p className="hint">Satu kalimat syukur hari ini.</p>
            </div>
          </div>
          <label className="diary-input-label" htmlFor="home-gratitude">Hal kecil yang kamu syukuri</label>
          <div className="diary-writing-area">
            <textarea
              id="home-gratitude"
              rows={3}
              placeholder="Alhamdulillah for today…"
              value={entry.journal.gratitude || ''}
              onChange={(event) => saveEntry({ journal: { gratitude: event.target.value } })}
            />
          </div>
          <div className="diary-card-footer">
            <button type="button" onClick={() => onNavigate('Journal')}>
              Lanjutkan jurnal <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        <section className="paper mini-calendar">
          <div className="section-title mini-month">
            <button
              type="button"
              className="plain icon-only"
              aria-label="Bulan sebelumnya"
              onClick={() => onMonthChange(shiftMonth(month, -1))}
            >
              <ChevronLeft size={18} />
            </button>
            <h2><CalendarDays size={18} aria-hidden="true" />{formatMonth(month)}</h2>
            <button
              type="button"
              className="plain icon-only"
              aria-label="Bulan berikutnya"
              onClick={() => onMonthChange(shiftMonth(month, 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <CalendarGrid
            month={month}
            today={today}
            selected={today}
            describe={describeDay}
            mini
            onSelect={(date) => {
              onNavigate('Calendar');
              onChooseDate(date);
            }}
          />
          <button type="button" className="plain" onClick={() => onNavigate('Calendar')}>
            <CalendarDays size={17} aria-hidden="true" /> Buka kalender <span aria-hidden="true">→</span>
          </button>
        </section>

        <section className="paper pixel-goals">
          <div className="section-title">
            <h2>
              <img className="reference-heading-icon" src="/pixel/v17/tulip-trio.png" alt="" />
              Monthly Goals ♡
            </h2>
            <button type="button" className="plain" onClick={() => onNavigate('Goals')}>
              <Target size={17} aria-hidden="true" /> Kelola target
            </button>
          </div>
          {goals.length > 0 ? (
            <div className="home-goal-list">
              {goals.slice(0, 3).map((goal) => {
                const value = goalProgress(goal);
                return (
                  <div className="pixel-goal-row" key={goal.id}>
                    <span>{goal.title}</span>
                    <progress aria-label={goal.title} max={goal.target} value={Math.min(value, goal.target)} />
                    <strong>{value} / {goal.target}</strong>
                  </div>
                );
              })}
              {goals.length > 3 && <small className="hint">+{goals.length - 3} target lainnya</small>}
            </div>
          ) : (
            <p className="hint">Belum ada target bulan ini. Mulai dari satu niat kecil.</p>
          )}
        </section>

      </div>
    </div>
  );
}
