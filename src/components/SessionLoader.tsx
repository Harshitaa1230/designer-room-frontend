import { useEffect } from 'react'
import { restoreSession } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

function hasSessionHint(): boolean {
  return document.cookie
    .split(';')
    .some((part) => part.trim() === 'logged_in=1')
}

/** Restores the session from the backend refresh cookie on app boot. */
export function SessionLoader() {
  useEffect(() => {
    if (hasSessionHint()) void restoreSession()
    else useAuthStore.getState().setGuest()
  }, [])
  return null
}
