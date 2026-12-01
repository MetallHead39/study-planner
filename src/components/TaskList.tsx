import React from 'react';
import type { Task } from '../types/task';
import type { TasksLoadStatus } from '../context/taskContextObject';
import { TaskItem } from './TaskItem';
import './TaskList.scss';

interface TaskListProps {
  tasks: Task[];
  status: TasksLoadStatus;
  errorMessage: string | null;
  hasActiveFilters: boolean;
  isAuthenticated: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void> | void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  status,
  errorMessage,
  hasActiveFilters,
  isAuthenticated,
  onRetry,
  onResetFilters,
  onToggle,
  onEdit,
  onDelete,
}) => {
  if (status === 'loading') {
    return (
      <div className="task-list__state" role="status">
        Завантаження завдань...
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="task-list__empty task-list__empty--error" role="alert">
        <p className="task-list__empty-title">Помилка завантаження завдань</p>
        <p className="task-list__empty-text">
          {errorMessage ?? 'Перевірте підключення до мережі та спробуйте ще раз.'}
        </p>
        <button
          type="button"
          className="task-list__retry-btn"
          onClick={onRetry}
        >
          Спробувати ще раз
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="task-list__empty">
        <p className="task-list__empty-title">
          {hasActiveFilters
            ? 'За обраними фільтрами завдань немає.'
            : 'Завдань поки немає.'}
        </p>
        <p className="task-list__empty-text">
          {hasActiveFilters
            ? 'Спробуйте змінити параметри фільтрації.'
            : 'Натисніть «+», щоб створити перше навчальне завдання.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            className="task-list__retry-btn"
            onClick={onResetFilters}
          >
            Скинути фільтри
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isAuthenticated={isAuthenticated}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
};
