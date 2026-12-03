import { create } from 'zustand'
import { createDefaultEffectsConfig, migrateEffectsConfig } from '@/core/effects'
import type { EffectsConfig } from '@/core/effects'

const KEY = 'designers-room-effects-v1'
const HISTORY_LIMIT = 50
function load(): EffectsConfig {
  try {
    const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
    return value ? migrateEffectsConfig(JSON.parse(value)) : createDefaultEffectsConfig()
  } catch { return createDefaultEffectsConfig() }
}
function save(config: EffectsConfig) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(config)) } catch { /* local storage is optional */ }
}

interface EffectsState {
  config: EffectsConfig
  past: EffectsConfig[]
  future: EffectsConfig[]
  updateConfig: (update: (current: EffectsConfig) => EffectsConfig) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

export const useEffectsStore = create<EffectsState>((set) => ({
  config: load(), past: [], future: [],
  updateConfig: (update) => set((state) => { const config = update(state.config); save(config); return { config, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: [] } }),
  undo: () => set((state) => { const config = state.past.at(-1); if (!config) return state; save(config); return { config, past: state.past.slice(0, -1), future: [state.config, ...state.future].slice(0, HISTORY_LIMIT) } }),
  redo: () => set((state) => { const config = state.future[0]; if (!config) return state; save(config); return { config, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: state.future.slice(1) } }),
  reset: () => { const config = createDefaultEffectsConfig(); save(config); set({ config, past: [], future: [] }) },
}))
