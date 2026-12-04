import PageIntro from '../../components/layout/PageIntro';
import DateControls from '../../components/layout/DateControls';
import MotivationCard from '../../components/MotivationCard';
import type { Entry, EntryPatch } from '../../types';
import { JOURNAL_FIELDS, MOODS } from '../../lib/constants';

type JournalPageProps = {
  date: string;
  entry: Entry;
  onDateChange: (date: string) => void;
  onToday: () => void;
  saveEntry: (patch: EntryPatch) => void;
};

export default function JournalPage({ date, entry, onDateChange, onToday, saveEntry }: JournalPageProps) {
  return (
    <>
      <PageIntro
        page="Journal"
        title="Dear Allah…"
        subtitle="Tempat aman untuk menuliskan rasa syukur, doa, dan cerita harimu."
      />
      <DateControls
        label="Tanggal catatan"
        value={date}
        buttonLabel="Hari ini"
        onChange={onDateChange}
        onButtonClick={onToday}
      />

      <MotivationCard
        title="Let your heart bloom"
        message="Tidak semua perasaan harus langsung memiliki jawaban. Tuliskan dengan jujur dan sertakan doa dalam perjalananmu."
        variant="pink"
      />

      <section className="paper card-soft">
        <div className="section-title">
          <div>
            <p className="kicker">HEART CHECK-IN</p>
            <h2>How is my heart today?</h2>
          </div>
          <small className="bubble">{entry.mood || 'Belum dipilih'}</small>
        </div>
        <div className="moods">
          {MOODS.map((mood, index) => (
            <button
              type="button"
              key={mood}
              aria-pressed={entry.mood === mood}
              className={entry.mood === mood ? 'selected' : ''}
              onClick={() => saveEntry({ mood })}
            >
              <img className="mood-icon" src={`/pixel/v15/mood-${index}.png`} alt="" />
              {mood.split(' ').slice(1).join(' ')}
            </button>
          ))}
        </div>
      </section>

      <div className="journal-grid">
        {JOURNAL_FIELDS.map((field) => (
          <section className="paper lined" key={field.key}>
            <div className="section-title stacked">
              <div>
                <h2 className="icon-heading">
                  <img className="journal-pixel" src={`/pixel/${field.asset}`} alt="" />
                  {field.title}
                </h2>
              </div>
              <small>{field.helper}</small>
            </div>
            <textarea
              aria-label={field.title}
              rows={4}
              placeholder={field.placeholder}
              value={entry.journal[field.key] || ''}
              onChange={(event) => saveEntry({ journal: { [field.key]: event.target.value } })}
            />
          </section>
        ))}
      </div>
    </>
  );
}
