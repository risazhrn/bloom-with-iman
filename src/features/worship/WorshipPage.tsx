import { Flower2 } from 'lucide-react';
import DateControls from '../../components/layout/DateControls';
import PageIntro from '../../components/layout/PageIntro';
import MotivationCard from '../../components/MotivationCard';
import PixelIcon from '../../components/ui/PixelIcon';
import type { Entry, EntryPatch } from '../../types';
import { FASTING_OPTIONS, HABITS, PRAYERS, PRAYER_ASSETS } from '../../lib/constants';
import { isHabitComplete, isPrayerComplete, isPrayerExcused } from '../../lib/entry';

type WorshipPageProps = {
  date: string;
  entry: Entry;
  prayerCount: number;
  prayerEligible: number;
  habitCount: number;
  habitEligible: number;
  onDateChange: (date: string) => void;
  onToday: () => void;
  saveEntry: (patch: EntryPatch) => void;
};

export default function WorshipPage({
  date,
  entry,
  prayerCount,
  prayerEligible,
  habitCount,
  habitEligible,
  onDateChange,
  onToday,
  saveEntry,
}: WorshipPageProps) {
  return (
    <>
      <PageIntro
        page="Worship"
        title="My little acts of faith"
        subtitle="Satu halaman untuk mencatat ibadah harian dan amalan lembutmu."
      />
      <DateControls
        label="Tanggal catatan"
        value={date}
        buttonLabel="Hari ini"
        onChange={onDateChange}
        onButtonClick={onToday}
      />

      <section className="paper card-soft worship-tracker">
        <div className="section-title">
          <div>
            <p className="kicker">WORSHIP TRACKER</p>
            <h2 className="icon-heading">
              <img className="reference-heading-icon" src="/pixel/v15/worship.png" alt="" />
              Daily Salah
            </h2>
          </div>
          <small className="bubble">
            {prayerEligible === 0 ? 'Berhalangan' : `Tercatat ${prayerCount} / ${prayerEligible}`}
          </small>
        </div>

        <div className="prayers">
          {PRAYERS.map((prayer, index) => {
            const complete = isPrayerComplete(entry, prayer);
            const excused = isPrayerExcused(entry, prayer);
            return (
              <label
                key={prayer}
                className="prayer-card"
                data-status={excused ? 'excused' : entry.prayers[prayer] || 'pending'}
              >
                <div className={`prayer-icon ${complete ? 'checked' : ''}`}>
                  <img
                    className="reference-prayer-icon"
                    src={`/pixel/v16/${PRAYER_ASSETS[index]}.webp`}
                    alt=""
                  />
                </div>
                <strong>{prayer}</strong>
                {complete && <span className="prayer-complete" aria-label="Selesai">✓</span>}
                <select
                  aria-label={`Status salat ${prayer}`}
                  value={excused ? 'excused' : entry.prayers[prayer] || 'pending'}
                  onChange={(event) => saveEntry({ prayers: { [prayer]: event.target.value } })}
                >
                  <option value="pending">Belum dicatat</option>
                  <option value="ontime">Tepat waktu</option>
                  <option value="done">Sudah salat</option>
                  <option value="missed">Terlewat</option>
                  <option value="excused">Berhalangan</option>
                </select>
              </label>
            );
          })}
        </div>

        <label className="period pretty-toggle">
          <input
            type="checkbox"
            checked={entry.period}
            onChange={(event) => saveEntry({ period: event.target.checked })}
          />
          <span>Aktifkan menstrual mode</span>
          <em>Supaya target yang tidak relevan tidak terasa seperti kegagalan.</em>
        </label>
        {entry.period && (
          <div className="gentle-note">
            <Flower2 size={18} aria-hidden="true" />
            <p>
              Tenang ya, catatan yang sudah selesai tetap dihitung. Hari berhalangan tidak dianggap gagal,
              dan kamu tetap bisa fokus pada doa, zikir, dan kebaikan lainnya.
            </p>
          </div>
        )}
      </section>

      <div className="worship-bottom">
        <section className="paper card-soft">
          <div className="section-title">
            <div>
              <p className="kicker">LITTLE HABITS</p>
              <h2 className="icon-heading"><PixelIcon name="flower" /> Little acts of worship</h2>
            </div>
            <small className="bubble">{habitCount} / {habitEligible} kebiasaan</small>
          </div>
          <div className="habits">
            {HABITS.map((habit, index) => {
              const disabled = entry.period && index < 3 && !isHabitComplete(entry, habit);
              return (
                <label key={habit} className={disabled ? 'disabled-habit' : ''}>
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={isHabitComplete(entry, habit)}
                    onChange={(event) => saveEntry({ habits: { [habit]: event.target.checked } })}
                  />
                  <span>{habit}</span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="paper fasting-card">
          <h2 className="icon-heading"><PixelIcon name="flower" /> Puasa hari ini</h2>
          <div className="field">
            <select
              aria-label="Status puasa"
              value={entry.fasting}
              onChange={(event) => saveEntry({ fasting: event.target.value })}
            >
              <option value="">Belum dicatat</option>
              {FASTING_OPTIONS.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
          <img src="/pixel/v16/iftar-scene.webp" alt="" className="fasting-art" />
        </section>
      </div>

      <MotivationCard
        title="Small acts, beautiful intentions"
        message="Rawat amalan baik dengan niat tulus dan konsisten."
        variant="cream"
      />
    </>
  );
}
