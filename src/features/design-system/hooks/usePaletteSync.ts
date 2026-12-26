import { useEffect, useRef, useState } from 'react'
import { fetchPalette, savePalette } from '@/features/design-system/api/palette'
import { useColorStore } from '@/features/design-system/state/useColorStore'
import { useAuthStore } from '@/store/auth'

export function usePaletteSync() {
  const status = useAuthStore((state) => state.status)
  const primary = useColorStore((state) => state.primary)
  const saved = useRef<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (status !== 'authed') return
    let cancelled = false
    const before = useColorStore.getState().primary
    fetchPalette()
      .then((server) => {
        if (cancelled) return
        saved.current = server
        // Keep the user's pick if they changed the color while loading.
        if (server && useColorStore.getState().primary === before) useColorStore.getState().setPrimary(server)
        setReady(true)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      setReady(false)
    }
  }, [status])

  useEffect(() => {
    if (status !== 'authed' || !ready || primary === saved.current) return
    const timer = window.setTimeout(() => {
      savePalette(primary)
        .then(() => { saved.current = primary })
        .catch(() => undefined)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [status, ready, primary])
}
