import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/features/design-system/api/designSystems', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/design-system/api/designSystems')>()
  return {
    ...actual,
    updateDesignSystemConfig: vi.fn().mockResolvedValue({}),
  }
})

import { updateDesignSystemConfig } from '@/features/design-system/api/designSystems'
import { useAutosave } from '@/features/design-system/state/useAutosave'
import { createDefaultConfig, usePaletteStore } from '@/features/design-system/state/usePaletteStore'

describe('useAutosave', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    vi.mocked(updateDesignSystemConfig).mockResolvedValue({} as never)
    usePaletteStore.getState().resetToNew()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('debounces config-only saves by two seconds', async () => {
    const config = createDefaultConfig()
    usePaletteStore.setState({ systemId: 'system-id', dirty: true, config })

    const { unmount } = renderHook(() => useAutosave({ enabled: true, systemId: 'system-id' }))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1999)
    })
    expect(updateDesignSystemConfig).not.toHaveBeenCalled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1)
    })
    expect(updateDesignSystemConfig).toHaveBeenCalledTimes(1)
    expect(updateDesignSystemConfig).toHaveBeenCalledWith('system-id', config)

    unmount()
  })

  it('stays idle for guests and read-only views', async () => {
    usePaletteStore.setState({ systemId: 'system-id', dirty: true, config: createDefaultConfig() })

    const { unmount } = renderHook(() => useAutosave({ enabled: false, systemId: 'system-id' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })

    expect(updateDesignSystemConfig).not.toHaveBeenCalled()
    unmount()
  })
})
