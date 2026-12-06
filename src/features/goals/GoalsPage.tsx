import { useState } from 'react';
import { NotebookPen, Plus, Trash2 } from 'lucide-react';
import PageIntro from '../../components/layout/PageIntro';
import PixelAsset from '../../components/ui/PixelAsset';
import EmptyState from '../../components/EmptyState';
import type { Activity, Goal, GoalFilter, GoalDialog, PageName } from '../../types';
import { formatMonth } from '../../lib/date';
import { isGoalCompleted } from '../../lib/entry';
import { goalUnit, validTarget } from './model';
import GoalEditor from './GoalEditor';
import Modal from '../../components/Modal';
import DeleteConfirm from '../../components/DeleteConfirm';
import GardenStage from '../../components/GardenStage';
import {
  CreateGoalDialog,
  GoalHistoryDialog,
  GoalProgressDialog,
} from './GoalDialogs';

type GoalsPageProps = {
  month: string;
  today: string;
  goals: Goal[];
  activities: Activity[];
  progress: (goal: Goal) => number;
  onMonthChange: (month: string) => void;
  onThisMonth: () => void;
  onSaveGoals: (goals: Goal[]) => void;
  onSaveActivity: (activity: Activity, remove?: boolean) => void;
  onNavigate: (page: PageName) => void;
  onChooseDate: (date: string) => void;
};

export default function GoalsPage({
  month,
  today,
  goals,
  activities,
  progress,
  onMonthChange,
  onThisMonth,
  onSaveGoals,
  onSaveActivity,
  onNavigate,
  onChooseDate,
}: GoalsPageProps) {
  const [dialog, setDialog] = useState<GoalDialog>(null);
  const [deletion, setDeletion] = useState<{ goal: Goal; activity?: Activity } | null>(null);
  const [filter, setFilter] = useState<GoalFilter>('all');
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [editingActivity, setEditingActivity] = useState<Activity | undefined>();

  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId);
  const completedCount = goals.filter((goal) => isGoalCompleted(goal, progress(goal))).length;
  const visibleGoals = goals.filter((goal) => {
    const completed = isGoalCompleted(goal, progress(goal));
    return filter === 'all' || (filter === 'done' ? completed : !completed);
  });

  const closeDialog = () => {
    setDialog(null);
    setEditingActivity(undefined);
  };

  const openGoalDialog = (goal: Goal, nextDialog: Exclude<GoalDialog, 'create' | null>) => {
    setSelectedGoalId(goal.id);
    setEditingActivity(undefined);
    setDialog(nextDialog);
  };

  const openActivityEditor = (activity: Activity) => {
    setEditingActivity(activity);
    setDialog('progress');
  };

  const handleCreate = (goal: Goal) => {
    onSaveGoals([...goals, goal]);
    setFilter('all');
    closeDialog();
  };

  const handleDeleteGoal = (goal: Goal) => {
    setDeletion({ goal });
  };

  const openSourcePage = (goal: Goal) => {
    onChooseDate(month === today.slice(0, 7) ? today : `${month}-01`);
    closeDialog();
    onNavigate(goal.habit === 'journal' ? 'Journal' : 'Worship');
  };

  return (
    <>
      <PageIntro
        page="Goals"
        title="My Monthly Goals"
        subtitle="Tanam niat baikmu bulan ini, lalu rawat perlahan satu per satu."
      />

      <div className="goals-toolbar">
        <div className="date-controls">
          <label>
            Bulan target
            <input
              className="date"
              type="month"
              value={month}
              onChange={(event) => {
                if (event.target.value) {
                  closeDialog();
                  setSelectedGoalId('');
                  setFilter('all');
                  onMonthChange(event.target.value);
                }
              }}
            />
          </label>
          <button type="button" className="plain" onClick={onThisMonth}>Bulan ini</button>
        </div>
        <button type="button" onClick={() => setDialog('create')}>
          <Plus size={18} /> Target baru
        </button>
      </div>

      {goals.length > 0 ? (
        <>
          <div className="compact-goal-summary">
            <div className="paper summary-total">
              <PixelAsset name="target" />
              <div><small>Total target</small><strong>{goals.length}</strong></div>
            </div>
            <div className="paper summary-progress">
              <PixelAsset name="sprout" />
              <div><small>Dalam proses</small><strong>{goals.length - completedCount}</strong></div>
            </div>
            <div className="paper summary-complete">
              <PixelAsset name="check" />
              <div><small>Tercapai</small><strong>{completedCount}</strong></div>
            </div>
          </div>

          <section className="paper goals-list">
            <div className="section-title">
              <h2 className="icon-heading"><PixelAsset name="flower" /> My little garden</h2>
              <small className="bubble">{formatMonth(month)}</small>
            </div>
            <div className="goal-filters" role="group" aria-label="Filter target">
              {(['all', 'ongoing', 'done'] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={filter === item}
                  className={filter === item ? '' : 'plain'}
                  onClick={() => setFilter(item)}
                >
                  {item === 'all' ? 'Semua' : item === 'ongoing' ? 'Dalam proses' : 'Tercapai'}
                </button>
              ))}
            </div>

            <div className="goal-list-items">
              {visibleGoals.map((goal) => {
                const value = progress(goal);
                const completed = isGoalCompleted(goal, value);
                const percentage = Math.min(100, Math.round((value / goal.target) * 100));


                return (
                  <article className="compact-goal-row" key={goal.id} data-completed={completed}>
                    <div className="goal-name">
                      <GardenStage value={value} target={goal.target} />
                      <div>
                        <h3>{goal.title}</h3>
                        <small>
                          {goal.habit === 'manual' ? 'Manual' : `Otomatis · ${goal.habit}`}
                          {' · '}{value}/{goal.target} {goalUnit(goal)}
                        </small>
                      </div>
                    </div>
                    <div className="goal-meter">
                      <progress aria-label={`Progress ${goal.title}`} max={goal.target} value={Math.min(value, goal.target)} />
                      <small>
                        {percentage}% {completed && <span className="goal-complete">✓ Tercapai</span>}
                      </small>
                    </div>
                    <div className="compact-goal-actions">
                      {goal.habit === 'manual' ? (
                        <>
                          <button type="button" className="plain" onClick={() => openGoalDialog(goal, 'progress')}>
                            <Plus size={16} /> Progress
                          </button>
                          <button type="button" className="plain" onClick={() => openGoalDialog(goal, 'history')}>
                            Riwayat
                          </button>
                        </>
                      ) : (
                        <button type="button" className="plain" onClick={() => openSourcePage(goal)}>
                          Buka catatan →
                        </button>
                      )}
                      <button
                        type="button"
                        className="plain icon-only"
                        aria-label={`Edit ${goal.title}`}
                        onClick={() => openGoalDialog(goal, 'edit')}
                      >
                        <NotebookPen size={17} />
                      </button>
                      <button
                        type="button"
                        className="plain icon-only"
                        aria-label={`Hapus ${goal.title}`}
                        onClick={() => handleDeleteGoal(goal)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}
              {visibleGoals.length === 0 && (
                <p className="hint goal-filter-empty">Belum ada target dalam kategori ini.</p>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="paper compact-empty">
          <EmptyState
            title="Every bloom begins with a seed"
            description="Belum ada target bulan ini. Mulailah dengan satu niat baik, lalu catat progress kecilmu."
          />
          <button type="button" onClick={() => setDialog('create')}>
            <Plus size={16} /> Buat target pertama
          </button>
        </section>
      )}

      <p className="goal-footnote">♡ Progress, not perfection. Target adalah arah perjalanan, bukan ukuran keimanan.</p>

      {dialog === 'create' && (
        <CreateGoalDialog month={month} onClose={closeDialog} onCreate={handleCreate} />
      )}

      {dialog === 'progress' && selectedGoal && (
        <GoalProgressDialog
          goal={selectedGoal}
          month={month}
          today={today}
          progress={progress(selectedGoal)}
          editingActivity={editingActivity}
          onClose={closeDialog}
          onHistory={() => setDialog('history')}
          onSave={(activity) => {
            onSaveActivity(activity);
            closeDialog();
          }}
          onOpenSource={() => openSourcePage(selectedGoal)}
        />
      )}

      {dialog === 'history' && selectedGoal && !deletion && (
        <GoalHistoryDialog
          goal={selectedGoal}
          month={month}
          activities={activities}
          onClose={closeDialog}
          onAdd={() => {
            setEditingActivity(undefined);
            setDialog('progress');
          }}
          onEdit={openActivityEditor}
          onDelete={(activity) => {
            setDeletion({ goal: selectedGoal, activity });
          }}
        />
      )}

      {deletion && (
        <DeleteConfirm
          title={deletion.activity ? 'Hapus catatan progress?' : 'Hapus target ini?'}
          item={deletion.activity ? `${deletion.goal.title} · +${deletion.activity.amount} ${goalUnit(deletion.goal)}` : deletion.goal.title}
          description={deletion.activity ? 'Catatan progress ini akan dihapus dan jumlah progress target akan disesuaikan.' : 'Target dan seluruh riwayat progress manual terkait akan dihapus. Catatan ibadah dan jurnal harian tetap aman.'}
          onCancel={() => setDeletion(null)}
          onConfirm={() => {
            if (deletion.activity) onSaveActivity(deletion.activity, true);
            else onSaveGoals(goals.filter(item => item.id !== deletion.goal.id));
            setDeletion(null);
            closeDialog();
          }}
        />
      )}

      {dialog === 'edit' && selectedGoal && (
        <Modal title="Edit target" onClose={closeDialog}>
          <GoalEditor
            key={selectedGoal.id}
            goal={selectedGoal}
            month={month}
            progress={progress(selectedGoal)}
            onCancel={closeDialog}
            onSave={(nextGoal) => {
              if (!validTarget(nextGoal.target, nextGoal.habit, month)) return;
              onSaveGoals(goals.map((item) => (item.id === selectedGoal.id ? nextGoal : item)));
              closeDialog();
            }}
          />
        </Modal>
      )}
    </>
  );
}
