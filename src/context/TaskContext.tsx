import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { taskRepository } from '../repositories/taskRepository';
import { useAuth } from '../hooks/useAuth';
import type { Task, TaskInput, ToastMessage, ToastType } from '../types/task';
import { TaskContext, type TasksLoadStatus } from './taskContextObject';

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState<TasksLoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (
      text: string,
      type: ToastType = 'info',
      options?: { duration?: number }
    ) => {
      setToast({
        id: Date.now(),
        text,
        type,
        undoable: false,
        duration: options?.duration ?? 3000,
      });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const fetchTasks = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading');
    setErrorMessage(null);
    try {
      const data = await taskRepository.getAll(20, 0, signal);
      setTasks(data.tasks);
      setStatus('success');
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не вдалося завантажити список завдань.'
      );
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    taskRepository
      .getAll(20, 0, controller.signal)
      .then((data) => {
        setTasks(data.tasks);
        setStatus('success');
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Не вдалося завантажити список завдань.'
        );
      });

    return () => controller.abort();
  }, []);

  // Синхронізація заголовка вкладки браузера з кількістю невиконаних завдань
  useEffect(() => {
    const activeCount = tasks.filter((t) => !t.completed).length;
    document.title = `Study Planner (${activeCount} active)`;
  }, [tasks]);

  // Автоматичне приховування Toast-повідомлень
  useEffect(() => {
    if (!toast) return;

    const timerId = window.setTimeout(() => {
      setToast(null);
    }, toast.duration ?? 3000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [toast]);

  const reloadTasks = useCallback(async () => {
    await fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(
    async (data: TaskInput): Promise<Task> => {
      const createdTask = await taskRepository.create({
        ...data,
        completed: false,
        createdBy: user?.username ?? 'guest',
      });
      setTasks((prev) => [createdTask, ...prev]);
      showToast('Завдання успішно створено!', 'success');
      return createdTask;
    },
    [user?.username, showToast]
  );

  const updateTask = useCallback(
    async (
      id: number,
      updates: Partial<Task>,
      options?: { silent?: boolean }
    ): Promise<Task> => {
      const updatedTask = await taskRepository.update(id, updates);
      setTasks((prev) =>
        prev.map((item) => (item.id === id ? updatedTask : item))
      );
      if (!options?.silent) {
        showToast('Зміни збережено!', 'success');
      }
      return updatedTask;
    },
    [showToast]
  );

  const toggleTask = useCallback(
    async (task: Task): Promise<void> => {
      try {
        const updatedTask = await taskRepository.update(task.id, {
          completed: !task.completed,
        });
        setTasks((prev) =>
          prev.map((item) => (item.id === task.id ? updatedTask : item))
        );
        showToast(
          updatedTask.completed
            ? 'Завдання позначено як виконане'
            : 'Завдання повернуто в активні',
          'info',
          { duration: 2200 }
        );
      } catch {
        showToast('Не вдалося оновити статус завдання', 'error');
      }
    },
    [showToast]
  );

  const deleteTask = useCallback(
    async (id: number): Promise<void> => {
      await taskRepository.delete(id);
      setTasks((prev) => prev.filter((item) => item.id !== id));
      showToast('Завдання видалено', 'success');
    },
    [showToast]
  );

  const syncTaskInList = useCallback((task: Task) => {
    setTasks((prev) => {
      const exists = prev.some((item) => item.id === task.id);
      if (!exists) return prev;
      return prev.map((item) => (item.id === task.id ? task : item));
    });
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      status,
      errorMessage,
      toast,
      showToast,
      dismissToast,
      reloadTasks,
      createTask,
      updateTask,
      toggleTask,
      deleteTask,
      syncTaskInList,
    }),
    [
      tasks,
      status,
      errorMessage,
      toast,
      showToast,
      dismissToast,
      reloadTasks,
      createTask,
      updateTask,
      toggleTask,
      deleteTask,
      syncTaskInList,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
