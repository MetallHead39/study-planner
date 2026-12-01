import { z } from 'zod';

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Введіть назву завдання')
    .max(120, 'Назва не може перевищувати 120 символів'),
  description: z
    .string()
    .trim()
    .max(500, 'Опис не може перевищувати 500 символів'),
  category: z
    .string()
    .trim()
    .min(1, 'Вкажіть категорію')
    .max(50, 'Категорія не може перевищувати 50 символів'),
  priority: z.enum(['low', 'medium', 'high']),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
