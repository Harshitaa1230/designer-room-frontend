import { useEffect, useRef } from 'react'
import { updateDesignSystemConfig, designSystemError } from '@/features/design-system/api/designSystems'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'

export function useAutosave({ enabled, systemId }: { enabled: boolean; systemId: string | null }) {
  const config = usePaletteStore((state) => state.config)
  const dirty = usePaletteStore((state) => state.dirty)
  const setSaveStatus = usePaletteStore((state) => state.setSaveStatus)
  const markSaved = usePaletteStore((state) => state.markSaved)
  const revision = usePaletteStore((state) => state.revision)
  const documentVersion = usePaletteStore((state) => state.documentVersion)
  const lastSaved = useRef<string | null>(null)

  useEffect(() => {
    if (!enabled || !systemId || !dirty) return
    const serialized = JSON.stringify(config)
    const saveKey = `${systemId}:${documentVersion}:${serialized}`
    if (lastSaved.current === saveKey) return
    const snapshot = { systemId, documentVersion, revision }

    const timer = window.setTimeout(() => {
      setSaveStatus('Saving')
      void updateDesignSystemConfig(systemId, config)
        .then(() => {
          lastSaved.current = saveKey
          markSaved(undefined, snapshot)
        })
        .catch((error) => {
          const current = usePaletteStore.getState()
          if (current.documentVersion !== snapshot.documentVersion || current.systemId !== snapshot.systemId) return
          current.setSaveStatus('Error')
          current.setErrorMessage(designSystemError(error, 'Could not save your palette.'))
        })
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [config, dirty, documentVersion, enabled, markSaved, revision, setSaveStatus, systemId])
}
