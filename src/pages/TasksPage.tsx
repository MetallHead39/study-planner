import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useTaskContext } from '../hooks/useTaskContext';
import type { TaskFormValues } from '../schemas/taskSchema';
import type { FilterType, PriorityFilterType, Task } from '../types/task';
import { TaskStats } from '../components/TaskStats';
import { TaskFilters } from '../components/TaskFilters';
import { TaskList } from '../components/TaskList';
import { TaskFormDialog } from '../components/TaskFormDialog';
import './TasksPage.scss';

const VALID_STATUSES: FilterType[] = ['all', 'active', 'completed'];
const VALID_PRIORITIES: PriorityFilterType[] = ['all', 'low', 'medium', 'high'];

function parseStatus(value: string | null): FilterType {
  return VALID_STATUSES.includes(value as FilterType)
    ? (value as FilterType)
    : 'all';
}

function parsePriority(value: string | null): PriorityFilterType {
  return VALID_PRIORITIES.includes(value as PriorityFilterType)
    ? (value as PriorityFilterType)
    : 'all';
}

export const TasksPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const {
    tasks,
    status,
    errorMessage,
    reloadTasks,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    showToast,
  } = useTaskContext();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [dialogState, setDialogState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    task: Task | null;
  }>({
    open: false,
    mode: 'create',
    task: null,
  });

  const statusFilter = parseStatus(searchParams.get('status'));
  const priorityFilter = parsePriority(searchParams.get('priority'));

  const updateFilterParams = (
    nextStatus: FilterType,
    nextPriority: PriorityFilterType
  ) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextStatus === 'all') {
      nextParams.delete('status');
    } else {
      nextParams.set('status', nextStatus);
    }

    if (nextPriority === 'all') {
      nextParams.delete('priority');
    } else {
      nextParams.set('priority', nextPriority);
    }

    setSearchParams(nextParams, { replace: true });
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter]);

  const redirectGuestToLogin = (message: string) => {
    showToast(message, 'info');
    navigate('/login', { state: { from: location } });
  };

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      redirectGuestToLogin('Увійдіть, щоб створити нове завдання');
      return;
    }
    setDialogState({ open: true, mode: 'create', task: null });
  };

  const handleOpenEdit = (task: Task) => {
    if (!isAuthenticated) {
      redirectGuestToLogin('Увійдіть, щоб редагувати завдання');
      return;
    }
    setDialogState({ open: true, mode: 'edit', task });
  };

  const handleToggle = (task: Task) => {
    if (!isAuthenticated) {
      redirectGuestToLogin('Увійдіть, щоб змінювати статус завдання');
      return;
    }
    void toggleTask(task);
  };

  const handleDelete = async (id: number) => {
    if (!isAuthenticated) {
      redirectGuestToLogin('Увійдіть, щоб видаляти завдання');
      return;
    }
    try {
      await deleteTask(id);
    } catch {
      showToast('Не вдалося видалити завдання', 'error');
    }
  };

  const handleDialogSubmit = async (values: TaskFormValues) => {
    if (dialogState.mode === 'edit' && dialogState.task) {
      await updateTask(dialogState.task.id, values);
    } else {
      await createTask(values);
    }
  };

  const hasActiveFilters = statusFilter !== 'all' || priorityFilter !== 'all';

  return (
    <section className="tasks-page">
      <div className="tasks-page__toolbar">
        <div>
          <h1 className="tasks-page__heading">Навчальні завдання</h1>
          <p className="tasks-page__caption">
            Керуйте списком завдань та фільтруйте їх за статусом і пріоритетом
          </p>
        </div>

        <button
          type="button"
          className="tasks-page__add-btn"
          onClick={handleOpenCreate}
          aria-label="Створити завдання"
          title={
            isAuthenticated
              ? 'Створити нове завдання'
              : 'Увійдіть, щоб створити завдання'
          }
        >
          <span className="tasks-page__add-icon">+</span>
          <span className="tasks-page__add-text">Додати</span>
        </button>
      </div>

      <TaskStats />

      <TaskFilters
        tasks={tasks}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onStatusChange={(next) => updateFilterParams(next, priorityFilter)}
        onPriorityChange={(next) => updateFilterParams(statusFilter, next)}
      />

      <TaskList
        tasks={filteredTasks}
        status={status}
        errorMessage={errorMessage}
        hasActiveFilters={hasActiveFilters}
        isAuthenticated={isAuthenticated}
        onRetry={() => void reloadTasks()}
        onResetFilters={() => updateFilterParams('all', 'all')}
        onToggle={handleToggle}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      <TaskFormDialog
        open={dialogState.open}
        mode={dialogState.mode}
        task={dialogState.task}
        onClose={() => setDialogState((prev) => ({ ...prev, open: false }))}
        onSubmit={handleDialogSubmit}
      />
    </section>
  );
};
