import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { name: 'Aarav Patel', email: 'aarav@college.edu' },
  { name: 'Priya Shah', email: 'priya@college.edu' },
  { name: 'Rahul Mehta', email: 'rahul@college.edu' },
  { name: 'Neha Joshi', email: 'neha@college.edu' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/discover');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[390px] space-y-4">
        <div className="text-base font-semibold tracking-tight">SkillXchange</div>

        <div className="panel p-6">
          <h1 className="text-lg font-semibold">Sign in</h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 mb-5">
            Enter your campus email and password.
          </p>

          {error && <div className="notice mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@college.edu"
                className="field"
              />
            </div>

            <div>
              <label className="field-label">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-5 pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--ink-secondary)]">
            No account yet?{' '}
            <Link to="/register" className="underline text-[var(--ink)] font-medium">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
