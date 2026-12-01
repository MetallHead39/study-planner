import { ApiError, httpClient } from '../api/httpClient';
import type { Priority, Task, TaskInput } from '../types/task';

export type ApiTodo = {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
};

export type TodosResponse = {
  todos: ApiTodo[];
  total: number;
  skip: number;
  limit: number;
};

interface ClientTaskMetadata {
  title?: string;
  description?: string;
  category?: string;
  priority?: Priority;
  completed?: boolean;
  createdBy?: string;
  createdAt?: string;
}

const METADATA_STORAGE_KEY = 'study-planner-task-meta-v1';
const CREATED_TASKS_STORAGE_KEY = 'study-planner-created-tasks-v1';
const DELETED_IDS_STORAGE_KEY = 'study-planner-deleted-ids-v1';

function readJsonMap<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonValue<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ігноруємо помилки квоти сховища
  }
}

function getMetadataMap(): Record<number, ClientTaskMetadata> {
  return readJsonMap<Record<number, ClientTaskMetadata>>(METADATA_STORAGE_KEY, {});
}

function saveTaskMetadata(id: number, patch: ClientTaskMetadata): void {
  const map = getMetadataMap();
  map[id] = { ...map[id], ...patch };
  writeJsonValue(METADATA_STORAGE_KEY, map);
}

function getCreatedTasks(): Task[] {
  return readJsonMap<Task[]>(CREATED_TASKS_STORAGE_KEY, []);
}

function saveCreatedTasks(tasks: Task[]): void {
  writeJsonValue(CREATED_TASKS_STORAGE_KEY, tasks);
}

function getDeletedIds(): number[] {
  return readJsonMap<number[]>(DELETED_IDS_STORAGE_KEY, []);
}

function markIdDeleted(id: number): void {
  const ids = getDeletedIds();
  if (!ids.includes(id)) {
    writeJsonValue(DELETED_IDS_STORAGE_KEY, [...ids, id]);
  }
}

/**
 * Мапить DTO DummyJSON (`ApiTodo`) у модель `Task`.
 * Client-owned metadata (`description`, `priority`, `category`, `createdBy`, `createdAt`):
 * DummyJSON `/todos` не підтримує ці поля, тому підставляємо дефолтні/поточні значення
 * та об'єднуємо з локально збереженими метаданими клієнта.
 */
const toTask = (todo: ApiTodo, override?: ClientTaskMetadata): Task => {
  const storedMeta = getMetadataMap()[todo.id];
  const merged = { ...storedMeta, ...override };

  return {
    id: todo.id,
    title: merged.title ?? todo.todo,
    description: merged.description ?? '',
    completed: merged.completed ?? todo.completed,
    priority: merged.priority ?? 'medium',
    category: merged.category ?? 'General',
    // Client-owned metadata: DummyJSON повертає лише userId
    createdBy: merged.createdBy ?? `user-${todo.userId}`,
    // Client-owned metadata: поточна дата за замовчуванням
    createdAt: merged.createdAt ?? new Date().toISOString(),
  };
};

export interface CreateTaskPayload extends TaskInput {
  completed?: boolean;
  createdBy?: string;
}

export const taskRepository = {
  getAll: async (limit = 15, skip = 0, signal?: AbortSignal) => {
    const data = await httpClient<TodosResponse>(
      `/todos?limit=${limit}&skip=${skip}`,
      { signal }
    );
    const deletedIds = new Set(getDeletedIds());
    const apiTasks = data.todos
      .filter((todo) => !deletedIds.has(todo.id))
      .map((todo) => toTask(todo));

    const createdTasks = skip === 0
      ? getCreatedTasks().filter((task) => !deletedIds.has(task.id))
      : [];

    const apiIds = new Set(apiTasks.map((t) => t.id));
    const uniqueCreated = createdTasks.filter((t) => !apiIds.has(t.id));

    return {
      tasks: [...uniqueCreated, ...apiTasks],
      total: data.total + uniqueCreated.length,
    };
  },

  getById: async (id: number, signal?: AbortSignal): Promise<Task> => {
    const deletedIds = getDeletedIds();
    if (deletedIds.includes(id)) {
      throw new ApiError('Завдання не знайдено', 404);
    }

    const localCreated = getCreatedTasks().find((t) => t.id === id);
    if (localCreated) {
      return localCreated;
    }

    try {
      const data = await httpClient<ApiTodo>(`/todos/${id}`, { signal });
      return toTask(data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404 && localCreated) {
        return localCreated;
      }
      throw error;
    }
  },

  create: async (task: CreateTaskPayload): Promise<Task> => {
    const now = new Date().toISOString();
    const createdBy = task.createdBy || 'guest';

    const data = await httpClient<ApiTodo>('/todos/add', {
      method: 'POST',
      body: JSON.stringify({
        todo: task.title,
        completed: task.completed ?? false,
        userId: 1,
      }),
    });

    // DummyJSON завжди повертає id=255 для нових записів; генеруємо унікальний локальний id при колізії
    const existingCreated = getCreatedTasks();
    const hasCollision = existingCreated.some((item) => item.id === data.id);
    const resolvedId = hasCollision
      ? Math.max(255, ...existingCreated.map((item) => item.id)) + 1
      : data.id;

    const meta: ClientTaskMetadata = {
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      completed: task.completed ?? false,
      createdBy,
      createdAt: now,
    };

    saveTaskMetadata(resolvedId, meta);
    const createdTask = toTask({ ...data, id: resolvedId }, meta);
    saveCreatedTasks([createdTask, ...existingCreated]);

    return createdTask;
  },

  update: async (id: number, updates: Partial<Task>): Promise<Task> => {
    const payload: Partial<ApiTodo> = {};
    if (updates.title !== undefined) payload.todo = updates.title;
    if (updates.completed !== undefined) payload.completed = updates.completed;

    const metaPatch: ClientTaskMetadata = {};
    if (updates.title !== undefined) metaPatch.title = updates.title;
    if (updates.description !== undefined) metaPatch.description = updates.description;
    if (updates.category !== undefined) metaPatch.category = updates.category;
    if (updates.priority !== undefined) metaPatch.priority = updates.priority;
    if (updates.completed !== undefined) metaPatch.completed = updates.completed;

    saveTaskMetadata(id, metaPatch);

    const createdList = getCreatedTasks();
    const localIndex = createdList.findIndex((item) => item.id === id);
    if (localIndex !== -1) {
      const updatedLocal: Task = {
        ...createdList[localIndex],
        ...updates,
      };
      const nextList = [...createdList];
      nextList[localIndex] = updatedLocal;
      saveCreatedTasks(nextList);
      return updatedLocal;
    }

    const data = await httpClient<ApiTodo>(`/todos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    return toTask(data, metaPatch);
  },

  delete: async (id: number): Promise<void> => {
    markIdDeleted(id);

    const createdList = getCreatedTasks();
    if (createdList.some((item) => item.id === id)) {
      saveCreatedTasks(createdList.filter((item) => item.id !== id));
      return;
    }

    await httpClient<ApiTodo>(`/todos/${id}`, { method: 'DELETE' });
  },
};
