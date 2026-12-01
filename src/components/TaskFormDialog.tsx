import React, { useEffect, useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, type TaskFormValues } from '../schemas/taskSchema';
import type { Task } from '../types/task';
import './TaskFormDialog.scss';

export interface TaskFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  task?: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

export const TaskFormDialog: React.FC<TaskFormDialogProps> = ({
  open,
  mode,
  task,
  onClose,
  onSubmit,
}) => {
  const titleId = useId();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      priority: 'medium',
    },
  });

  // Синхронізація початкових значень при відкритті або зміні режиму/задачі
  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && task) {
      reset({
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
      });
    } else {
      reset({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
      });
    }
  }, [open, mode, task, reset]);

  // Управління фокусом та закриття по клавіші Escape
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      setFocus('title');
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, isSubmitting, onClose, setFocus]);

  if (!open) return null;

  const handleClose = () => {
    if (isSubmitting) return;
    setSubmitError(null);
    onClose();
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Не вдалося зберегти завдання. Спробуйте ще раз.'
      );
    }
  };

  return (
    <div
      className="task-dialog__backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="task-dialog__header">
          <h2 id={titleId} className="task-dialog__title">
            {mode === 'edit' ? 'Редагування завдання' : 'Нове завдання'}
          </h2>
          <button
            type="button"
            className="task-dialog__close"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Закрити вікно"
          >
            ✕
          </button>
        </div>

        <form
          className="task-dialog__form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          {submitError && (
            <div className="task-dialog__alert" role="alert">
              {submitError}
            </div>
          )}

          <div className="task-dialog__field">
            <label className="task-dialog__label" htmlFor="dialog-task-title">
              Назва *
            </label>
            <input
              id="dialog-task-title"
              type="text"
              className={`task-dialog__input ${
                errors.title ? 'task-dialog__input--error' : ''
              }`}
              placeholder="Наприклад: Вивчити React Router Data Mode"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.title)}
              {...register('title')}
            />
            {errors.title && (
              <span className="task-dialog__error">{errors.title.message}</span>
            )}
          </div>

          <div className="task-dialog__row">
            <div className="task-dialog__field">
              <label
                className="task-dialog__label"
                htmlFor="dialog-task-category"
              >
                Категорія *
              </label>
              <input
                id="dialog-task-category"
                type="text"
                className={`task-dialog__input ${
                  errors.category ? 'task-dialog__input--error' : ''
                }`}
                placeholder="React, TypeScript, API..."
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.category)}
                {...register('category')}
              />
              {errors.category && (
                <span className="task-dialog__error">
                  {errors.category.message}
                </span>
              )}
            </div>

            <div className="task-dialog__field">
              <label
                className="task-dialog__label"
                htmlFor="dialog-task-priority"
              >
                Пріоритет
              </label>
              <select
                id="dialog-task-priority"
                className={`task-dialog__select ${
                  errors.priority ? 'task-dialog__select--error' : ''
                }`}
                disabled={isSubmitting}
                {...register('priority')}
              >
                <option value="low">Низький (Low)</option>
                <option value="medium">Середній (Medium)</option>
                <option value="high">Високий (High)</option>
              </select>
              {errors.priority && (
                <span className="task-dialog__error">
                  {errors.priority.message}
                </span>
              )}
            </div>
          </div>

          <div className="task-dialog__field">
            <label className="task-dialog__label" htmlFor="dialog-task-desc">
              Опис
            </label>
            <textarea
              id="dialog-task-desc"
              rows={3}
              className={`task-dialog__textarea ${
                errors.description ? 'task-dialog__textarea--error' : ''
              }`}
              placeholder="Короткі нотатки до навчального завдання..."
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description && (
              <span className="task-dialog__error">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="task-dialog__actions">
            <button
              type="button"
              className="task-dialog__btn task-dialog__btn--cancel"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="task-dialog__btn task-dialog__btn--submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? mode === 'edit'
                  ? 'Збереження...'
                  : 'Створення...'
                : mode === 'edit'
                  ? 'Зберегти зміни'
                  : 'Створити завдання'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
