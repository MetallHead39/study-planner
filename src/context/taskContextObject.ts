import { createContext } from 'react';
import type { Task, TaskInput, ToastMessage, ToastType } from '../types/task';

export type TasksLoadStatus = 'loading' | 'success' | 'error';

export interface TaskContextValue {
  tasks: Task[];
  status: TasksLoadStatus;
  errorMessage: string | null;
  toast: ToastMessage | null;
  showToast: (
    text: string,
    type?: ToastType,
    options?: { duration?: number }
  ) => void;
  dismissToast: () => void;
  reloadTasks: () => Promise<void>;
  createTask: (data: TaskInput) => Promise<Task>;
  updateTask: (
    id: number,
    updates: Partial<Task>,
    options?: { silent?: boolean }
  ) => Promise<Task>;
  toggleTask: (task: Task) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  syncTaskInList: (task: Task) => void;
}

export const TaskContext = createContext<TaskContextValue | undefined>(
  undefined
);
