import { useEffect, useRef } from 'react'
import { updateDesignSystemConfig, designSystemError } from '@/features/design-system/api/designSystems'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'

export function useAutosave({ enabled, systemId }: { enabled: boolean; systemId: string | null }) {
  const config = usePaletteStore((state) => state.config)
  const dirty = usePaletteStore((state) => state.dirty)
  const markSaved = usePaletteStore((state) => state.markSaved)
  const documentVersion = usePaletteStore((state) => state.documentVersion)
  const inFlightBySystem = useRef(new Map<string, Promise<void>>())

  useEffect(() => {
    if (!enabled || !systemId || !dirty) return
    const timer = window.setTimeout(() => {
      const saveLatest = (): void => {
        const active = inFlightBySystem.current.get(systemId)
        if (active) {
          void active.then(saveLatest, saveLatest)
          return
        }

        const task = (async () => {
          while (true) {
            const current = usePaletteStore.getState()
            if (
              current.documentVersion !== documentVersion ||
              current.systemId !== systemId ||
              !current.dirty
            ) return

            const currentSnapshot = {
              systemId,
              documentVersion: current.documentVersion,
              revision: current.revision,
            }
            const currentConfig = current.config
            current.setSaveStatus('Saving')
            try {
              await updateDesignSystemConfig(systemId, currentConfig)
              markSaved(undefined, currentSnapshot)
            } catch (error) {
              const latest = usePaletteStore.getState()
              if (latest.documentVersion === currentSnapshot.documentVersion && latest.systemId === systemId) {
                latest.setSaveStatus('Error')
                latest.setErrorMessage(designSystemError(error, 'Could not save your palette.'))
              }
              return
            }

            const latest = usePaletteStore.getState()
            if (
              latest.documentVersion !== currentSnapshot.documentVersion ||
              latest.systemId !== systemId ||
              latest.revision === currentSnapshot.revision
            ) return
          }
        })()

        inFlightBySystem.current.set(systemId, task)
        const clearTask = () => {
          if (inFlightBySystem.current.get(systemId) === task) inFlightBySystem.current.delete(systemId)
        }
        void task.then(clearTask, clearTask)
      }

      // If an edit lands during a request, the active task writes it immediately
      // after the earlier request finishes, keeping server writes in order.
      saveLatest()
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [config, dirty, documentVersion, enabled, markSaved, systemId])
}
