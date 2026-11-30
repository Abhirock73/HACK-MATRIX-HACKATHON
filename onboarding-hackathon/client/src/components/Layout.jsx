// Page shell: top bar with app name, role-based nav links, logged-in user and logout.
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, homeFor } from '../utils/constants';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link to={user ? homeFor(user.role) : '/login'} className="text-lg font-bold text-blue-700">
              SmartOnboard
            </Link>

            {user && (
              <nav className="flex items-center gap-1">
                {user.role === ROLES.CUSTOMER && (
                  <>
                    <NavLink to="/status" className={navLinkClass}>
                      Status
                    </NavLink>
                    <NavLink to="/apply" className={navLinkClass}>
                      Application
                    </NavLink>
                  </>
                )}
                {user.role === ROLES.REVIEWER && (
                  <NavLink to="/reviewer" end className={navLinkClass}>
                    Queue
                  </NavLink>
                )}
              </nav>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-slate-600 sm:inline">
                {user.name} <span className="text-slate-400 capitalize">({user.role})</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-3 py-1 text-slate-700 transition hover:bg-slate-100 hover:text-red-600"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
