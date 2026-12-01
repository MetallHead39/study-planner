import React from 'react';
import type { FilterType, PriorityFilterType, Task } from '../types/task';
import './TaskFilters.scss';

interface TaskFiltersProps {
  tasks: Task[];
  statusFilter: FilterType;
  priorityFilter: PriorityFilterType;
  onStatusChange: (status: FilterType) => void;
  onPriorityChange: (priority: PriorityFilterType) => void;
}

const STATUS_FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Всі' },
  { value: 'active', label: 'Активні' },
  { value: 'completed', label: 'Виконані' },
];

const PRIORITY_FILTERS: { value: PriorityFilterType; label: string }[] = [
  { value: 'all', label: 'Будь-який пріоритет' },
  { value: 'high', label: 'Високий' },
  { value: 'medium', label: 'Середній' },
  { value: 'low', label: 'Низький' },
];

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  tasks,
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
}) => {
  const getStatusCount = (type: FilterType) => {
    const byPriority =
      priorityFilter === 'all'
        ? tasks
        : tasks.filter((t) => t.priority === priorityFilter);

    if (type === 'all') return byPriority.length;
    if (type === 'completed') return byPriority.filter((t) => t.completed).length;
    return byPriority.filter((t) => !t.completed).length;
  };

  return (
    <div className="task-filters">
      <div
        className="task-filters__group"
        role="group"
        aria-label="Фільтр за статусом"
      >
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`task-filters__btn ${
              statusFilter === item.value ? 'task-filters__btn--active' : ''
            }`}
            onClick={() => onStatusChange(item.value)}
          >
            {item.label}
            <span className="task-filters__badge">
              {getStatusCount(item.value)}
            </span>
          </button>
        ))}
      </div>

      <div className="task-filters__priority">
        <label className="task-filters__label" htmlFor="filter-priority">
          Пріоритет:
        </label>
        <select
          id="filter-priority"
          className="task-filters__select"
          value={priorityFilter}
          onChange={(e) =>
            onPriorityChange(e.target.value as PriorityFilterType)
          }
        >
          {PRIORITY_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
