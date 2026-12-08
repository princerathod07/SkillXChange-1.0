import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Estimator() {
  const { user } = useAuth();

  const [goals, setGoals] = useState([]);
  const [skillName, setSkillName] = useState('');
  const [totalHours, setTotalHours] = useState(20);
  const [dailyMinutes, setDailyMinutes] = useState(45);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGoals = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getGoals();
      setGoals(data.goals || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const previewDays =
    totalHours > 0 && dailyMinutes >= 10 ? Math.ceil((totalHours * 60) / dailyMinutes) : 0;
  const previewTargetDate = new Date(Date.now() + previewDays * 86400000).toLocaleDateString();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setError('');
    try {
      await api.createGoal({
        skillName: skillName.trim(),
        totalHours: Number(totalHours),
        dailyMinutes: Number(dailyMinutes),
      });
      setSkillName('');
      await loadGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogMinutes = async (id, minutes) => {
    try {
      const data = await api.updateGoal(id, { addMinutes: minutes });
      setGoals((prev) => prev.map((g) => (g._id === id ? data.goal : g)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateDaily = async (id, newDailyMinutes) => {
    if (newDailyMinutes < 10) return;
    try {
      const data = await api.updateGoal(id, { dailyMinutes: Number(newDailyMinutes) });
      setGoals((prev) => prev.map((g) => (g._id === id ? data.goal : g)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const learnSuggestions = user?.learnSkills || [];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-xl font-semibold">Learning Time Estimator</h1>
        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
          Calculate completion timelines from total duration and daily commitment, and log progress.
        </p>
      </div>

      {error && <div className="notice">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleCreate} className="lg:col-span-5 panel p-5 space-y-4">
          <h2 className="text-sm font-semibold">New learning plan</h2>

          {learnSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                From your learning list
              </span>
              <div className="flex flex-wrap gap-1.5">
                {learnSuggestions.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => setSkillName(s.name)}
                    className="tag hover:bg-[var(--border)] transition-colors"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="field-label">Skill name</label>
            <input
              type="text"
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="e.g. UI/UX Design"
              className="field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">Total hours</label>
              <input
                type="number"
                min={1}
                max={1000}
                required
                value={totalHours}
                onChange={(e) => setTotalHours(Number(e.target.value))}
                className="field tabular-nums"
              />
            </div>

            <div>
              <label className="field-label">Daily mins</label>
              <input
                type="number"
                min={10}
                max={480}
                step={5}
                required
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="field tabular-nums"
              />
            </div>
          </div>

          <div className="p-3.5 rounded bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-secondary)]">Estimated duration</span>
              <span className="font-semibold tabular-nums">{previewDays} days</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-secondary)]">Target completion</span>
              <span className="font-medium tabular-nums">{previewTargetDate}</span>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            <Plus className="w-3.5 h-3.5" /> Save learning plan
          </button>
        </form>

        <div className="lg:col-span-7 panel overflow-hidden">
          <div className="px-5 py-3 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-muted)]">
            <h2 className="text-sm font-semibold">Progress tracker</h2>
            <span className="text-xs text-[var(--ink-secondary)] tabular-nums">{goals.length} plans</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-[var(--ink-muted)]">Loading plans...</div>
          ) : goals.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--ink-muted)]">
              No active learning plans. Create one on the left to start tracking.
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {goals.map((goal) => (
                <li key={goal._id} className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold">{goal.skillName}</h3>
                      <p className="text-xs text-[var(--ink-secondary)] tabular-nums mt-0.5">
                        {goal.completedHours} / {goal.totalHours} hrs logged ·{' '}
                        {goal.estimatedRemainingDays === 0
                          ? 'Completed'
                          : `${goal.estimatedRemainingDays} days left (${goal.remainingHours} hrs)`}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(goal._id)}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] rounded hover:bg-[var(--surface-muted)] transition-colors"
                      title="Delete plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span className="text-[var(--ink-secondary)]">Completion</span>
                      <span className="font-semibold">{goal.progressPercent}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${goal.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
                      <span>Daily pace:</span>
                      <select
                        value={goal.dailyMinutes}
                        onChange={(e) => handleUpdateDaily(goal._id, e.target.value)}
                        className="rounded border border-[var(--border-strong)] px-2 py-1 text-xs bg-white text-[var(--ink)]"
                      >
                        {[15, 30, 45, 60, 90, 120].map((m) => (
                          <option key={m} value={m}>
                            {m} min/day
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[var(--ink-muted)] mr-1">Log:</span>
                      {[
                        { label: '+15m', mins: 15 },
                        { label: '+30m', mins: 30 },
                        { label: '+1h', mins: 60 },
                      ].map((btn) => (
                        <button
                          key={btn.mins}
                          onClick={() => handleLogMinutes(goal._id, btn.mins)}
                          disabled={goal.progressPercent === 100}
                          className="btn-secondary py-1 px-2.5 text-xs tabular-nums"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
