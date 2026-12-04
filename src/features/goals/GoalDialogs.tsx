import { useState } from 'react';
import { Check, NotebookPen, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import type { Activity, Goal } from '../../types';
import { GOAL_UNITS, HABITS } from '../../lib/constants';
import { daysInMonth, formatDate } from '../../lib/date';
import { goalUnit, maxTarget, validTarget } from './model';

type CreateGoalDialogProps = {
  month: string;
  onClose: () => void;
  onCreate: (goal: Goal) => void;
};

export function CreateGoalDialog({ month, onClose, onCreate }: CreateGoalDialogProps) {
  const [title, setTitle] = useState('');
  const [habit, setHabit] = useState('manual');
  const [target, setTarget] = useState(15);
  const [unit, setUnit] = useState('halaman');
  const isValid = title.trim().length > 0 && validTarget(target, habit, month);

  return (
    <Modal title="Plant a little intention" onClose={onClose}>
      <form
        className="goal-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isValid) return;
          onCreate({
            id: crypto.randomUUID(),
            title: title.trim(),
            habit,
            target,
            manual: 0,
            unit: habit === 'manual' ? unit : undefined,
          });
        }}
      >
        <label className="field">
          Nama target
          <input
            required
            maxLength={120}
            placeholder="Contoh: Tilawah Al-Qur’an"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="field">
          Jenis target
          <select value={habit} onChange={(event) => setHabit(event.target.value)}>
            <option value="manual">Progress manual</option>
            <option value="salah">Salat wajib (jumlah salat)</option>
            <option value="ontime">Salat tepat waktu (jumlah salat)</option>
            <option value="fasting">Semua puasa (hari)</option>
            <option value="fasting-sunnah">Puasa sunah tercatat (hari)</option>
            <option value="fasting-mon-thu">Puasa Senin-Kamis (hari)</option>
            <option value="journal">Journaling (hari)</option>
            {HABITS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="field">
          Jumlah target
          <input
            type="number"
            min={1}
            max={maxTarget(habit, month)}
            step={1}
            required
            value={target}
            onChange={(event) => setTarget(Number(event.target.value))}
          />
        </label>
        <label className="field">
          Satuan
          {habit === 'manual' ? (
            <select value={unit} onChange={(event) => setUnit(event.target.value)}>
              {GOAL_UNITS.map((item) => <option key={item}>{item}</option>)}
            </select>
          ) : (
            <input readOnly value={['salah', 'ontime'].includes(habit) ? 'salat' : 'hari'} />
          )}
        </label>
        <button type="submit" disabled={!isValid}>
          <Plus size={16} /> Simpan target
        </button>
      </form>
      <p className="hint">
        {habit === 'manual'
          ? 'Manual: catat aktivitas sendiri setiap kali kamu menyelesaikannya.'
          : 'Otomatis: progress dihitung dari catatan Worship atau Journal.'}
      </p>
    </Modal>
  );
}

type GoalProgressDialogProps = {
  goal: Goal;
  month: string;
  today: string;
  progress: number;
  editingActivity?: Activity;
  onClose: () => void;
  onHistory: () => void;
  onSave: (activity: Activity) => void;
  onOpenSource: () => void;
};

export function GoalProgressDialog({
  goal,
  month,
  today,
  progress,
  editingActivity,
  onClose,
  onHistory,
  onSave,
  onOpenSource,
}: GoalProgressDialogProps) {
  const [date, setDate] = useState(editingActivity?.activity_date || (month === today.slice(0, 7) ? today : `${month}-01`));
  const [amount, setAmount] = useState(String(editingActivity?.amount || 1));
  const [note, setNote] = useState(editingActivity?.note || '');
  const maxDate = [today, `${month}-${String(daysInMonth(month)).padStart(2, '0')}`].sort()[0];
  const isManual = goal.habit === 'manual';
  const numericAmount = Number(amount);
  const valid =
    Number.isSafeInteger(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= 2_147_483_647 &&
    date.startsWith(`${month}-`) &&
    date <= today;

  return (
    <Modal title={editingActivity ? 'Edit activity' : 'Record your progress'} onClose={onClose}>
      <p className="dialog-goal-title">{goal.title}</p>
      <form
        className="progress-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isManual || !valid) return;
          onSave({
            id: editingActivity?.id || crypto.randomUUID(),
            goal_id: goal.id,
            month_start: `${month}-01`,
            activity_date: date,
            amount: numericAmount,
            note: note.trim(),
          });
        }}
      >
        {isManual ? (
          <>
            <label className="field">
              Tanggal aktivitas
              <input
                type="date"
                required
                min={`${month}-01`}
                max={maxDate}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <label className="field">
              Jumlah ({goalUnit(goal)})
              <input
                type="number"
                min={1}
                max={2_147_483_647}
                step={1}
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
            <label className="field field-wide">
              Catatan (opsional)
              <input
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Contoh: setelah Subuh"
              />
            </label>
          </>
        ) : (
          <div className="auto-progress-note field-wide">
            <strong>Progress otomatis</strong>
            <p>Catat aktivitas di {goal.habit === 'journal' ? 'Journal' : 'Worship'}. Target ini dihitung otomatis, bukan ditambah manual.</p>
            <button type="button" className="plain" onClick={onOpenSource}>Buka catatan →</button>
          </div>
        )}

        <div className="current-progress field-wide">
          <small>Progress saat ini</small>
          <strong>{progress} / {goal.target} {goalUnit(goal)}</strong>
          <progress max={goal.target} value={Math.min(progress, goal.target)} />
          <small>{Math.round((progress / goal.target) * 100)}% {progress >= goal.target ? '· Tercapai ✓' : ''}</small>
        </div>

        {isManual && (
          <button type="submit" disabled={!valid}>
            <Check size={16} /> {editingActivity ? 'Simpan koreksi' : 'Simpan aktivitas'}
          </button>
        )}
      </form>
      <div className="dialog-footer-actions">
        <button type="button" className="plain" onClick={onHistory}>Lihat riwayat</button>
      </div>
    </Modal>
  );
}

type GoalHistoryDialogProps = {
  goal: Goal;
  month: string;
  activities: Activity[];
  onClose: () => void;
  onAdd: () => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
};

export function GoalHistoryDialog({
  goal,
  month,
  activities,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: GoalHistoryDialogProps) {
  const history = activities
    .filter((activity) => activity.goal_id === goal.id && activity.month_start === `${month}-01`)
    .sort((a, b) => b.activity_date.localeCompare(a.activity_date));

  return (
    <Modal title="Activity history" onClose={onClose}>
      <p className="dialog-goal-title">{goal.title}</p>
      <div className="activity-history">
        <h3>Progress history</h3>
        {goal.manual > 0 && (
          <p className="hint">Saldo awal versi lama: {goal.manual} {goalUnit(goal)} (tanpa tanggal).</p>
        )}
        {history.length > 0 ? (
          history.map((activity) => (
            <div className="activity-row" key={activity.id}>
              <div>
                <strong>+{activity.amount} {goalUnit(goal)}</strong>
                <small>{formatDate(activity.activity_date)} {activity.note ? ` · ${activity.note}` : ''}</small>
              </div>
              <button type="button" className="plain icon-only" aria-label="Edit aktivitas" onClick={() => onEdit(activity)}>
                <NotebookPen size={17} />
              </button>
              <button type="button" className="plain icon-only" aria-label="Hapus aktivitas" onClick={() => onDelete(activity)}>
                <Trash2 size={17} />
              </button>
            </div>
          ))
        ) : (
          <p className="hint">Belum ada riwayat aktivitas baru.</p>
        )}
      </div>
      <button type="button" onClick={onAdd}><Plus size={16} /> Catat aktivitas</button>
    </Modal>
  );
}

