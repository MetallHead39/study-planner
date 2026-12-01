import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useTaskContext } from '../hooks/useTaskContext';
import { taskRepository } from '../repositories/taskRepository';
import type { TaskFormValues } from '../schemas/taskSchema';
import type { Task } from '../types/task';
import { TaskFormDialog } from '../components/TaskFormDialog';
import './TaskDetailsPage.scss';

const PRIORITY_LABELS: Record<Task['priority'], string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
};

function formatDateTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

const TaskDetailsContent: React.FC<{ taskId: string }> = ({ taskId }) => {
  const { isAuthenticated } = useAuth();
  const { updateTask, deleteTask, syncTaskInList, showToast } =
    useTaskContext();
  const navigate = useNavigate();
  const location = useLocation();

  const numericId = Number(taskId);
  const isValidId = Number.isInteger(numericId) && numericId > 0;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState<boolean>(isValidId);
  const [error, setError] = useState<string | null>(
    isValidId ? null : 'Некоректний ідентифікатор завдання.'
  );
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isValidId) return;

    const controller = new AbortController();

    taskRepository
      .getById(numericId, controller.signal)
      .then((data) => {
        setTask(data);
        setError(null);
        syncTaskInList(data);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setTask(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Не вдалося завантажити деталі завдання.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [numericId, isValidId, syncTaskInList]);

  const redirectToLogin = (message: string) => {
    showToast(message, 'info');
    navigate('/login', { state: { from: location } });
  };

  const handleEditClick = () => {
    if (!isAuthenticated) {
      redirectToLogin('Увійдіть, щоб редагувати завдання');
      return;
    }
    setIsEditOpen(true);
  };

  const handleDeleteClick = () => {
    if (!isAuthenticated) {
      redirectToLogin('Увійдіть, щоб видаляти завдання');
      return;
    }
    setConfirmingDelete(true);
  };

  const handleConfirmDelete = async () => {
    if (!task) return;
    setIsDeleting(true);
    try {
      await deleteTask(task.id);
      navigate('/tasks', { replace: true });
    } catch {
      showToast('Не вдалося видалити завдання', 'error');
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  const handleEditSubmit = async (values: TaskFormValues) => {
    if (!task) return;
    const updated = await updateTask(task.id, values);
    setTask(updated);
  };

  const handleToggleCompleted = async () => {
    if (!task) return;
    if (!isAuthenticated) {
      redirectToLogin('Увійдіть, щоб змінювати статус завдання');
      return;
    }
    try {
      const updated = await updateTask(task.id, {
        completed: !task.completed,
      });
      setTask(updated);
    } catch {
      showToast('Не вдалося оновити статус завдання', 'error');
    }
  };

  if (loading) {
    return (
      <section className="task-details-page">
        <Link to="/tasks" className="task-details-page__back">
          ← Назад до списку
        </Link>
        <div className="task-details-page__state" role="status">
          Завантаження деталей завдання...
        </div>
      </section>
    );
  }

  if (error || !task) {
    return (
      <section className="task-details-page">
        <Link to="/tasks" className="task-details-page__back">
          ← Назад до списку
        </Link>
        <div className="task-details-page__error" role="alert">
          <h1 className="task-details-page__error-title">
            Завдання не знайдено
          </h1>
          <p className="task-details-page__error-text">
            {error ?? 'Можливо, це завдання було видалене або не існує.'}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="task-details-page">
      <Link to="/tasks" className="task-details-page__back">
        ← Назад до списку
      </Link>

      <article className="task-details-page__card">
        <div className="task-details-page__top">
          <span
            className={`task-details-page__status ${
              task.completed
                ? 'task-details-page__status--completed'
                : 'task-details-page__status--active'
            }`}
          >
            {task.completed ? 'Виконано' : 'Активне'}
          </span>
          <span className="task-details-page__id">#{task.id}</span>
        </div>

        <h1 className="task-details-page__title">{task.title}</h1>

        <p className="task-details-page__description">
          {task.description || 'Опис для цього завдання ще не додано.'}
        </p>

        <dl className="task-details-page__meta">
          <div className="task-details-page__meta-item">
            <dt className="task-details-page__meta-label">Категорія</dt>
            <dd className="task-details-page__meta-value">
              <span className="task-details-page__category">
                {task.category}
              </span>
            </dd>
          </div>

          <div className="task-details-page__meta-item">
            <dt className="task-details-page__meta-label">Пріоритет</dt>
            <dd className="task-details-page__meta-value">
              <span
                className={`task-details-page__priority task-details-page__priority--${task.priority}`}
              >
                {PRIORITY_LABELS[task.priority]}
              </span>
            </dd>
          </div>

          <div className="task-details-page__meta-item">
            <dt className="task-details-page__meta-label">Автор (createdBy)</dt>
            <dd className="task-details-page__meta-value">
              @{task.createdBy}
            </dd>
          </div>

          <div className="task-details-page__meta-item">
            <dt className="task-details-page__meta-label">
              Створено (createdAt)
            </dt>
            <dd className="task-details-page__meta-value">
              {formatDateTime(task.createdAt)}
            </dd>
          </div>
        </dl>

        {!isAuthenticated && (
          <div className="task-details-page__guest-note">
            Редагування та видалення доступні лише авторизованим користувачам.{' '}
            <Link to="/login" state={{ from: location }}>
              Увійти в акаунт
            </Link>
          </div>
        )}

        <div className="task-details-page__actions">
          <button
            type="button"
            className="task-details-page__btn task-details-page__btn--toggle"
            onClick={() => void handleToggleCompleted()}
          >
            {task.completed ? 'Позначити активним' : 'Позначити виконаним'}
          </button>

          {confirmingDelete ? (
            <div className="task-details-page__confirm-group">
              <button
                type="button"
                className="task-details-page__btn task-details-page__btn--confirm-delete"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? 'Видалення...' : 'Підтвердити видалення'}
              </button>
              <button
                type="button"
                className="task-details-page__btn task-details-page__btn--cancel"
                disabled={isDeleting}
                onClick={() => setConfirmingDelete(false)}
              >
                Скасувати
              </button>
            </div>
          ) : (
            <div className="task-details-page__edit-group">
              <button
                type="button"
                className={`task-details-page__btn task-details-page__btn--edit ${
                  !isAuthenticated ? 'task-details-page__btn--guest' : ''
                }`}
                onClick={handleEditClick}
              >
                Редагувати
              </button>
              <button
                type="button"
                className={`task-details-page__btn task-details-page__btn--delete ${
                  !isAuthenticated ? 'task-details-page__btn--guest' : ''
                }`}
                onClick={handleDeleteClick}
              >
                Видалити
              </button>
            </div>
          )}
        </div>
      </article>

      <TaskFormDialog
        open={isEditOpen}
        mode="edit"
        task={task}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
      />
    </section>
  );
};

export const TaskDetailsPage: React.FC = () => {
  const { taskId = '' } = useParams<{ taskId: string }>();
  return <TaskDetailsContent key={taskId} taskId={taskId} />;
};
