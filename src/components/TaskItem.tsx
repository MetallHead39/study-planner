import React, { useState } from 'react';
import { Link } from 'react-router';
import type { Task } from '../types/task';
import './TaskItem.scss';

interface TaskItemProps {
  task: Task;
  isAuthenticated: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void> | void;
}

const PRIORITY_LABELS: Record<Task['priority'], string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
};

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  isAuthenticated,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    if (!isAuthenticated) {
      void onDelete(task.id);
      return;
    }
    setConfirmingDelete(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } finally {
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <li className={`task-item ${task.completed ? 'task-item--completed' : ''}`}>
      <div className="task-item__main">
        <div className="task-item__header-row">
          <label className="task-item__checkbox-label">
            <input
              type="checkbox"
              className="task-item__checkbox"
              checked={task.completed}
              onChange={() => onToggle(task)}
              aria-label={`Позначити "${task.title}"`}
            />
          </label>
          <Link to={`/tasks/${task.id}`} className="task-item__title-link">
            <span className="task-item__title">{task.title}</span>
          </Link>
        </div>

        {task.description && (
          <p className="task-item__description">{task.description}</p>
        )}

        <div className="task-item__meta">
          <span className="task-item__category">{task.category}</span>
          <span
            className={`task-item__priority task-item__priority--${task.priority}`}
          >
            {PRIORITY_LABELS[task.priority]}
          </span>
          <span className="task-item__author">@{task.createdBy}</span>
        </div>
      </div>

      <div className="task-item__actions">
        <Link
          to={`/tasks/${task.id}`}
          className="task-item__btn task-item__btn--details"
        >
          Деталі
        </Link>

        {confirmingDelete ? (
          <>
            <button
              type="button"
              className="task-item__btn task-item__btn--confirm-delete"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Видалення...' : 'Підтвердити'}
            </button>
            <button
              type="button"
              className="task-item__btn task-item__btn--cancel"
              disabled={isDeleting}
              onClick={() => setConfirmingDelete(false)}
            >
              Скасувати
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="task-item__btn task-item__btn--edit"
              onClick={() => onEdit(task)}
            >
              Редагувати
            </button>
            <button
              type="button"
              className="task-item__btn task-item__btn--delete"
              onClick={handleDeleteClick}
            >
              Видалити
            </button>
          </>
        )}
      </div>
    </li>
  );
};
