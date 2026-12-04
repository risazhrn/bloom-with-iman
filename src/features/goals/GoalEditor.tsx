import { useState } from 'react';
import type { Goal } from '../../types';
import { GOAL_UNITS } from '../../lib/constants';
import { goalUnit, maxTarget, validTarget } from './model';

type GoalEditorProps = {
  goal: Goal;
  month: string;
  progress: number;
  onSave: (goal: Goal) => void;
  onCancel: () => void;
};

export default function GoalEditor({ goal, month, progress, onSave, onCancel }: GoalEditorProps) {
  const [title, setTitle] = useState(goal.title);
  const [target, setTarget] = useState(String(goal.target));
  const [unit, setUnit] = useState(goalUnit(goal));
  const targetValue = Number(target);
  const isValid = title.trim().length > 0 && validTarget(targetValue, goal.habit, month);

  return (
    <form
      className="goal-grid"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isValid) return;
        onSave({
          ...goal,
          title: title.trim(),
          target: targetValue,
          unit: goal.habit === 'manual' ? (progress > 0 ? goalUnit(goal) : unit) : goal.unit,
        });
      }}
    >
      <label className="field field-wide">
        Nama target
        <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="field">
        Jumlah target
        <input
          type="number"
          required
          min={1}
          max={maxTarget(goal.habit, month)}
          step={1}
          value={target}
          onChange={(event) => setTarget(event.target.value)}
        />
      </label>
      {goal.habit === 'manual' && (
        <label className="field">
          Satuan
          <select disabled={progress > 0} value={unit} onChange={(event) => setUnit(event.target.value)}>
            {GOAL_UNITS.map((item) => <option key={item}>{item}</option>)}
          </select>
          {progress > 0 && <small>Satuan dikunci karena sudah ada progress.</small>}
        </label>
      )}
      <div className="actions">
        <button type="button" className="plain" onClick={onCancel}>Batal</button>
        <button type="submit" disabled={!isValid}>Simpan target</button>
      </div>
    </form>
  );
}
