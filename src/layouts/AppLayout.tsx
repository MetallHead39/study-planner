import React from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useTaskContext } from '../hooks/useTaskContext';
import { Toast } from '../components/Toast';
import './AppLayout.scss';

export const AppLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useTaskContext();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    showToast('Ви вийшли з акаунту', 'info');
    if (location.pathname.startsWith('/profile')) {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="app-layout">
      <header className="app-layout__header">
        <div className="app-layout__header-inner">
          <div className="app-layout__brand-group">
            <Link to="/tasks" className="app-layout__brand">
              Study Planner
            </Link>
            <span className="app-layout__subtitle">
              Планувальник навчальних завдань
            </span>
          </div>

          <nav className="app-layout__nav" aria-label="Головна навігація">
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                `app-layout__nav-link ${
                  isActive ? 'app-layout__nav-link--active' : ''
                }`
              }
            >
              Tasks
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `app-layout__nav-link ${
                  isActive ? 'app-layout__nav-link--active' : ''
                }`
              }
            >
              Profile
            </NavLink>
          </nav>

          <div className="app-layout__auth">
            {isAuthenticated ? (
              <>
                <span className="app-layout__user-badge">
                  @{user?.username ?? 'user'}
                </span>
                <button
                  type="button"
                  className="app-layout__auth-btn app-layout__auth-btn--logout"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="app-layout__auth-btn app-layout__auth-btn--login"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="app-layout__main">
        <Outlet />
      </main>

      <Toast />
    </div>
  );
};
