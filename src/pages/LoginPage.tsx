import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useTaskContext } from '../hooks/useTaskContext';
import { authSchema, type AuthFormValues } from '../schemas/authSchema';
import './LoginPage.scss';

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useTaskContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const handleFillDemo = () => {
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  const onSubmit = async (values: AuthFormValues) => {
    setServerError(null);
    try {
      const user = await login(values);
      showToast(`Вітаємо, ${user.username}!`, 'success');
      const state = location.state as LocationState | null;
      const target = state?.from
        ? `${state.from.pathname}${state.from.search ?? ''}`
        : '/tasks';
      navigate(target, { replace: true });
    } catch (error: unknown) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Не вдалося увійти. Перевірте логін та пароль.'
      );
    }
  };

  return (
    <section className="login-page">
      <div className="login-page__card">
        <h1 className="login-page__title">Вхід у Study Planner</h1>
        <p className="login-page__subtitle">
          Увійдіть через DummyJSON Auth, щоб створювати, редагувати та видаляти
          завдання
        </p>

        <div className="login-page__demo-box">
          <div className="login-page__demo-info">
            <span className="login-page__demo-label">Тестовий акаунт:</span>
            <code>emilys</code> / <code>emilyspass</code>
          </div>
          <button
            type="button"
            className="login-page__demo-btn"
            onClick={handleFillDemo}
            disabled={isSubmitting}
          >
            Заповнити
          </button>
        </div>

        {serverError && (
          <div className="login-page__alert" role="alert">
            {serverError}
          </div>
        )}

        <form
          className="login-page__form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-username">
              Ім’я користувача (username)
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              placeholder="emilys"
              className={`login-page__input ${
                errors.username ? 'login-page__input--error' : ''
              }`}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.username)}
              {...register('username')}
            />
            {errors.username && (
              <span className="login-page__error">
                {errors.username.message}
              </span>
            )}
          </div>

          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-password">
              Пароль
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••"
              className={`login-page__input ${
                errors.password ? 'login-page__input--error' : ''
              }`}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            {errors.password && (
              <span className="login-page__error">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="login-page__submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Виконується вхід...' : 'Увійти'}
          </button>
        </form>
      </div>
    </section>
  );
};
