import React from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useTaskContext } from '../hooks/useTaskContext';
import './ProfilePage.scss';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { showToast } = useTaskContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Ви вийшли з акаунту', 'info');
    navigate('/login', { replace: true });
  };

  if (isLoading && !user) {
    return (
      <section className="profile-page">
        <div className="profile-page__state" role="status">
          Завантаження профілю...
        </div>
      </section>
    );
  }

  return (
    <section className="profile-page">
      <div className="profile-page__card">
        <div className="profile-page__header">
          {user?.image ? (
            <img
              src={user.image}
              alt={`${user.firstName} ${user.lastName}`}
              className="profile-page__avatar"
            />
          ) : (
            <div className="profile-page__avatar-fallback" aria-hidden="true">
              {(user?.username?.[0] ?? 'U').toUpperCase()}
            </div>
          )}

          <div className="profile-page__identity">
            <h1 className="profile-page__name">
              {user
                ? `${user.firstName} ${user.lastName}`.trim() || user.username
                : 'Користувач'}
            </h1>
            <span className="profile-page__status">
              {isAuthenticated ? 'Авторизований' : 'Гість'}
            </span>
          </div>
        </div>

        <dl className="profile-page__details">
          <div className="profile-page__row">
            <dt className="profile-page__label">Username</dt>
            <dd className="profile-page__value">@{user?.username ?? '—'}</dd>
          </div>
          <div className="profile-page__row">
            <dt className="profile-page__label">Email</dt>
            <dd className="profile-page__value">{user?.email ?? '—'}</dd>
          </div>
          <div className="profile-page__row">
            <dt className="profile-page__label">Статус авторизації</dt>
            <dd className="profile-page__value">
              {isAuthenticated ? 'Активна сесія (Bearer Token)' : 'Не авторизовано'}
            </dd>
          </div>
        </dl>

        <div className="profile-page__actions">
          <button
            type="button"
            className="profile-page__logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  );
};
