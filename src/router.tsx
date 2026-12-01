/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'

import { AppLayout } from '@/App'
import { RequireAuth } from '@/components/RequireAuth'

const HomePage = lazy(() => import('@/pages/HomePage').then((module) => ({ default: module.HomePage })))
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const LoginPage = lazy(() => import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const AuthCallbackPage = lazy(() => import('@/pages/AuthCallbackPage').then((module) => ({ default: module.AuthCallbackPage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

const ColorBuilderPage = lazy(() =>
  import('@/features/design-system/pages/Builder').then((module) => ({ default: module.Builder })),
)
const DesignSystemsPage = lazy(() =>
  import('@/features/design-system/pages/Dashboard').then((module) => ({ default: module.DesignSystemsDashboard })),
)
const PublicDesignSystemPage = lazy(() =>
  import('@/features/design-system/pages/PublicView').then((module) => ({ default: module.PublicView })),
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'dashboard',
        element: (
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        ),
      },
      {
        path: 'design-systems',
        element: (
          <RequireAuth>
            <DesignSystemsPage />
          </RequireAuth>
        ),
      },
    ],
  },
  // The editor owns its own chrome; the shared navbar and footer would steal
  // vertical space from the resizable panels.
  { path: '/craftroom', element: <ColorBuilderPage /> },
  { path: '/s/:slug', element: <PublicDesignSystemPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  { path: '*', element: <NotFoundPage /> },
])
