import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Profile() {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    bio: '',
    college: '',
    department: '',
    year: '3rd Year',
    interests: [],
  });
  const [interestInput, setInterestInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        college: user.college || '',
        department: user.department || '',
        year: user.year || '3rd Year',
        interests: user.interests || [],
      });
    }
  }, [user]);

  const addInterest = () => {
    const val = interestInput.trim();
    if (!val || form.interests.includes(val)) return;
    setForm((prev) => ({ ...prev, interests: [...prev.interests, val] }));
    setInterestInput('');
  };

  const removeInterest = (tag) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== tag),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      const data = await api.updateProfile(form);
      setUser(data.user);
      setStatusMsg('Profile changes saved.');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="page-header">
        <h1 className="text-xl font-semibold">Student Profile</h1>
        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
          Personal information, college, department, and interests.
        </p>
      </div>

      <div className="panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">{form.name}</h2>
          <p className="text-xs text-[var(--ink-secondary)]">{user?.email}</p>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {form.college || 'College N/A'} · {form.department || 'Department N/A'} · {form.year}
          </p>
        </div>

        <div className="flex items-center gap-6 text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-[var(--border)]">
          <div>
            <div className="text-base font-semibold tabular-nums">
              {user?.teachSkills?.length || 0}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">Teaching</div>
          </div>
          <div>
            <div className="text-base font-semibold tabular-nums">
              {user?.learnSkills?.length || 0}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">Learning</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="panel p-6 space-y-5">
        {statusMsg && <div className="notice">{statusMsg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Full name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field"
            />
          </div>

          <div>
            <label className="field-label">Year of study</label>
            <select
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="field"
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div>
            <label className="field-label">College</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              placeholder="e.g. NIT Surat"
              className="field"
            />
          </div>

          <div>
            <label className="field-label">Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="e.g. Computer Science & Engineering"
              className="field"
            />
          </div>
        </div>

        <div>
          <label className="field-label">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Brief note about what you work on and what you want to learn..."
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Interests</label>
          <div className="flex gap-2 mb-2.5">
            <input
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest();
                }
              }}
              placeholder="Add an interest (e.g. Web Dev, Design Systems)"
              className="field"
            />
            <button type="button" onClick={addInterest} className="btn-secondary whitespace-nowrap">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {form.interests.map((tag) => (
              <span key={tag} className="tag">
                {tag}
                <button
                  type="button"
                  onClick={() => removeInterest(tag)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
