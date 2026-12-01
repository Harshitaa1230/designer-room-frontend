import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { rememberAuthRedirect } from '@/lib/authRedirect'
import { useAuthStore } from '@/store/auth'
import { FullScreenLoader } from '@/components/LoadingState'

export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status)
  const location = useLocation()

  if (status === 'restoring') return <FullScreenLoader label="Restoring your session…" />
  if (status === 'guest') {
    const redirect = `${location.pathname}${location.search}${location.hash}`
    rememberAuthRedirect(redirect)
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />
  }
  return children
}
