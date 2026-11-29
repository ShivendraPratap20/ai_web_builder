import { createBrowserRouter, } from 'react-router';
import MainLayout from './MainLayout';
import Home from '../pages/Home';
import AddProject from '../pages/AddProject';
import Dashboard from '../pages/Dashboard';
import Project from '../pages/ProjectConflictPage';
import PreviewPage from '../pages/PreviewPage';
import ProtectedRoute from './ProtectedRoutes';

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />
          },
          {
            path: "/addProject",
            element: <AddProject />
          },
          {
            path: "/project/:id",
            element: <Project />
          },
        ],
      },
      {
        path: "/preview/:projectId/*",
        element: <PreviewPage />
      },
    ]
  },
]);

export default router;