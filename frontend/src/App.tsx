import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  redirect
} from '@tanstack/react-router';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import UserManagementPage from './pages/UserManagementPage';
import StudentProfilePage from './pages/StudentProfilePage';
import StudentAttendanceHistoryPage from './pages/StudentAttendanceHistoryPage';
import HardwareSimulationPage from './pages/HardwareSimulationPage';

// Root route with Layout wrapper (Navigation + Outlet + Footer)
const rootRoute = createRootRoute({
  component: Layout
});

// Login / index
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LoginPage
});

// Admin routes
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: AdminDashboard
});

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users',
  component: UserManagementPage
});

const hardwareRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/hardware',
  component: HardwareSimulationPage
});

// Student routes
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: StudentProfilePage
});

const attendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance',
  component: StudentAttendanceHistoryPage
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  dashboardRoute,
  usersRoute,
  hardwareRoute,
  profileRoute,
  attendanceRoute
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
