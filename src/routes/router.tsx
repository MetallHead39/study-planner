import { createBrowserRouter, redirect } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProfilePage } from '../pages/ProfilePage';
import { TaskDetailsPage } from '../pages/TaskDetailsPage';
import { TasksPage } from '../pages/TasksPage';
import { isUserAuthenticated } from '../utils/authStorage';

function requireUser() {
  if (!isUserAuthenticated()) {
    return redirect('/login');
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    HydrateFallback: () => null,
    children: [
      {
        index: true,
        loader: () => redirect('/tasks'),
      },
      {
        path: 'tasks',
        Component: TasksPage,
      },
      {
        path: 'tasks/:taskId',
        Component: TaskDetailsPage,
      },
      {
        path: 'login',
        Component: LoginPage,
      },
      {
        path: 'profile',
        Component: ProfilePage,
        loader: requireUser,
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
]);
