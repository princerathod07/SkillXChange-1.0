import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/discover', label: 'Discover' },
  { to: '/skills', label: 'My Skills' },
  { to: '/requests', label: 'Requests' },
  { to: '/estimator', label: 'Time Estimator' },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[var(--border)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <NavLink to="/discover" className="text-sm font-semibold tracking-tight text-[var(--ink)]">
            SkillXchange
          </NavLink>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded text-[13px] whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[var(--surface-muted)] text-[var(--ink)] font-medium'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-[var(--ink-secondary)]">
            {user?.name}
          </span>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] border border-[var(--border)] bg-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
