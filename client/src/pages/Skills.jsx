import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getSkillEligibility } from '../utils/skillEligibility';

const DOMAINS = [
  'Programming & Tech',
  'Design & Creative',
  'Data & AI',
  'Business & Marketing',
  'Communication',
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function Skills() {
  const { user, setUser } = useAuth();

  const [type, setType] = useState('teach');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(DOMAINS[0]);
  const [level, setLevel] = useState('Intermediate');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const teachSkills = user?.teachSkills || [];
  const learnSkills = user?.learnSkills || [];
  const { eligible, missingReason } = getSkillEligibility(user);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const data = await api.addSkill({ type, name: name.trim(), category, level });
      setUser((prev) => ({
        ...prev,
        teachSkills: data.teachSkills,
        learnSkills: data.learnSkills,
      }));
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skillType, skillId) => {
    try {
      const data = await api.deleteSkill(skillType, skillId);
      setUser((prev) => ({
        ...prev,
        teachSkills: data.teachSkills,
        learnSkills: data.learnSkills,
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="text-xl font-semibold">Skill Management</h1>
        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
          Maintain skills you can teach and skills you want to learn.
        </p>
      </div>

      {!eligible && (
        <div className="notice">
          Add {missingReason} to send or receive skill exchange requests.
        </div>
      )}

      <form onSubmit={handleAdd} className="panel p-5 space-y-3.5">
        <h2 className="text-sm font-semibold">Add skill</h2>

        {error && <div className="notice">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Skill name (e.g. React, Python)"
            className="field sm:col-span-2"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="field"
          >
            {DOMAINS.map((dom) => (
              <option key={dom} value={dom}>
                {dom}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="field"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="field"
          >
            <option value="teach">Can Teach</option>
            <option value="learn">Want to Learn</option>
          </select>

          <button type="submit" disabled={submitting} className="btn-primary">
            <Plus className="w-3.5 h-3.5" />
            {submitting ? 'Adding...' : 'Add'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SkillList
          title="Skills I Can Teach"
          skills={teachSkills}
          emptyText="No teaching skills added yet."
          onDelete={(id) => handleDelete('teach', id)}
        />
        <SkillList
          title="Skills I Want to Learn"
          skills={learnSkills}
          emptyText="No learning skills added yet."
          onDelete={(id) => handleDelete('learn', id)}
        />
      </div>
    </div>
  );
}

function SkillList({ title, skills, emptyText, onDelete }) {
  return (
    <div className="panel overflow-hidden">
      <div className="px-5 py-3 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-muted)]">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-[var(--ink-secondary)] tabular-nums">{skills.length}</span>
      </div>

      {skills.length === 0 ? (
        <p className="text-xs text-[var(--ink-muted)] py-10 text-center">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {skills.map((skill) => (
            <li key={skill._id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">{skill.name}</div>
                <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  {skill.category} · {skill.level}
                </div>
              </div>
              <button
                onClick={() => onDelete(skill._id)}
                className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] rounded hover:bg-[var(--surface-muted)] transition-colors"
                title="Remove skill"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
