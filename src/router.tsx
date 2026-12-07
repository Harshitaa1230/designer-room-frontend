/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

import { AppLayout } from '@/App'
import { RequireAuth } from '@/components/RequireAuth'

const HomePage = lazy(() => import('@/pages/HomePage').then((module) => ({ default: module.HomePage })))
const LoginPage = lazy(() => import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const AuthCallbackPage = lazy(() => import('@/pages/AuthCallbackPage').then((module) => ({ default: module.AuthCallbackPage })))
const McpAuthorizePage = lazy(() => import('@/features/design-system/pages/McpAuthorizePage').then((module) => ({ default: module.McpAuthorizePage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

const CraftroomPage = lazy(() =>
  import('@/features/design-system/pages/CraftroomPage').then((module) => ({ default: module.CraftroomPage })),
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
      // The personalized home is the saved-palette dashboard. Keep the old
      // /dashboard URL working for bookmarks and previously shared links.
      { path: 'dashboard', element: <Navigate to="/design-systems" replace /> },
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
  { path: '/craftroom', element: <CraftroomPage /> },
  { path: '/gradient', element: <Navigate to="/craftroom?studio=gradient" replace /> },
  { path: '/s/:slug', element: <PublicDesignSystemPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  { path: '/mcp/authorize', element: <McpAuthorizePage /> },
  { path: '*', element: <NotFoundPage /> },
])
