import { createBrowserRouter, } from 'react-router';
import MainLayout from './MainLayout';
import Home from '../pages/Home';
import AddProject from '../pages/AddProject';
import Dashboard from '../pages/Dashboard';
import Project from '../pages/ProjectConflictPage';

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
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
      }
    ]
  },
]);

export default router;