import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    department: '',
    year: '3rd Year',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[460px] space-y-4">
        <div className="text-base font-semibold tracking-tight">SkillXchange</div>

        <div className="panel p-6">
          <h1 className="text-lg font-semibold">Create account</h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 mb-5">
            Register with your college and department details.
          </p>

          {error && <div className="notice mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="field-label">Full name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Aarav Patel"
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Email address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@college.edu"
                  className="field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="field-label">College</label>
                <input
                  type="text"
                  required
                  value={form.college}
                  onChange={(e) => updateField('college', e.target.value)}
                  placeholder="NIT Surat"
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Department</label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  placeholder="Computer Science"
                  className="field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="field-label">Year</label>
                <select
                  value={form.year}
                  onChange={(e) => updateField('year', e.target.value)}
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
                <label className="field-label">Password</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Min 6 characters"
                  className="field"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--ink-secondary)]">
            Already registered?{' '}
            <Link to="/login" className="underline text-[var(--ink)] font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
