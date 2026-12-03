import { create } from 'zustand'
import { createDefaultTypographyConfig, migrateTypographyConfig } from '@/core/typography'
import type { TypographyConfig } from '@/core/typography'

const HISTORY_LIMIT = 50
const STORAGE_KEY = 'designers-room-typography-v1'

function loadConfig(): TypographyConfig {
  if (typeof localStorage === 'undefined') return createDefaultTypographyConfig()
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? migrateTypographyConfig(JSON.parse(stored)) : createDefaultTypographyConfig()
  } catch {
    return createDefaultTypographyConfig()
  }
}

function saveConfig(config: TypographyConfig) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch {
    // Keep editing available when browser storage is full or unavailable.
  }
}

interface TypographyState {
  config: TypographyConfig
  past: TypographyConfig[]
  future: TypographyConfig[]
  updateConfig: (update: (current: TypographyConfig) => TypographyConfig) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

export const useTypographyStore = create<TypographyState>((set) => ({
  config: loadConfig(),
  past: [],
  future: [],
  updateConfig: (update) => set((state) => {
    const config = update(state.config)
    saveConfig(config)
    return { config, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: [] }
  }),
  undo: () => set((state) => {
    const previous = state.past.at(-1)
    if (!previous) return state
    saveConfig(previous)
    return { config: previous, past: state.past.slice(0, -1), future: [state.config, ...state.future].slice(0, HISTORY_LIMIT) }
  }),
  redo: () => set((state) => {
    const next = state.future[0]
    if (!next) return state
    saveConfig(next)
    return { config: next, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: state.future.slice(1) }
  }),
  reset: () => {
    const config = createDefaultTypographyConfig()
    saveConfig(config)
    set({ config, past: [], future: [] })
  },
}))
