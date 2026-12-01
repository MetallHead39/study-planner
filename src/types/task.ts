export type Priority = 'low' | 'medium' | 'high';

export type FilterType = 'all' | 'active' | 'completed';

export type PriorityFilterType = 'all' | Priority;

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: string;
  // Client-owned metadata: DummyJSON /todos API не повертає ці поля,
  // тому при мапінгу підставляються дефолтні або локально збережені значення.
  createdBy: string;
  createdAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: Priority;
  category: string;
}

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  type: ToastType;
  undoable?: boolean;
  duration?: number;
}
