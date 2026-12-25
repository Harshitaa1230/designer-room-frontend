/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

import { AppLayout } from '@/App'

const HomePage = lazy(() => import('@/pages/HomePage').then((module) => ({ default: module.HomePage })))
const LoginPage = lazy(() => import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const AuthCallbackPage = lazy(() => import('@/pages/AuthCallbackPage').then((module) => ({ default: module.AuthCallbackPage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

const CraftroomPage = lazy(() =>
  import('@/features/design-system/pages/CraftroomPage').then((module) => ({ default: module.CraftroomPage })),
)
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'dashboard', element: <Navigate to="/craftroom" replace /> },
      { path: 'design-systems', element: <Navigate to="/craftroom" replace /> },
    ],
  },
  // The editor owns its own chrome; the shared navbar and footer would steal
  // vertical space from the resizable panels.
  { path: '/craftroom', element: <CraftroomPage /> },
  { path: '/gradient', element: <Navigate to="/craftroom?studio=gradient" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  { path: '*', element: <NotFoundPage /> },
])
