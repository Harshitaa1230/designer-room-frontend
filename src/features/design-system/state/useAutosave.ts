import { useEffect, useRef } from 'react'
import { updateDesignSystemConfig, designSystemError } from '@/features/design-system/api/designSystems'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'

export function useAutosave({ enabled, systemId }: { enabled: boolean; systemId: string | null }) {
  const config = usePaletteStore((state) => state.config)
  const dirty = usePaletteStore((state) => state.dirty)
  const setSaveStatus = usePaletteStore((state) => state.setSaveStatus)
  const setErrorMessage = usePaletteStore((state) => state.setErrorMessage)
  const markSaved = usePaletteStore((state) => state.markSaved)
  const lastSaved = useRef<string | null>(null)

  useEffect(() => {
    if (!enabled || !systemId || !dirty) return
    const serialized = JSON.stringify(config)
    if (lastSaved.current === serialized) return

    const timer = window.setTimeout(() => {
      setSaveStatus('Saving')
      void updateDesignSystemConfig(systemId, config)
        .then(() => {
          lastSaved.current = serialized
          markSaved()
        })
        .catch((error) => {
          setSaveStatus('Error')
          setErrorMessage(designSystemError(error, 'Could not save your palette.'))
        })
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [config, dirty, enabled, markSaved, setErrorMessage, setSaveStatus, systemId])
}
