import { create } from 'zustand'
import { createDefaultLayoutConfig, migrateLayoutConfig } from '@/core/layout'
import type { FlexSnippet, GridSnippet, LayoutConfig } from '@/core/layout'

const STORAGE_KEY = 'designers-room-layout-v1'
const HISTORY_LIMIT = 50
const defaultFlex: FlexSnippet = {
  name: 'Flex playground',
  container: { direction: 'row', wrap: 'wrap', justify: 'space-between', alignItems: 'center', alignContent: 'normal', gap: '1rem' },
  items: [{ grow: 0, shrink: 1, basis: 'auto', alignSelf: 'auto', order: 0, minWidth: '0' }, { grow: 0, shrink: 1, basis: 'auto', alignSelf: 'auto', order: 0, minWidth: '0' }, { grow: 0, shrink: 1, basis: 'auto', alignSelf: 'auto', order: 0, minWidth: '0' }],
}
const defaultGrid: GridSnippet = { name: 'Grid playground', columns: ['1fr', '1fr', '1fr'], rows: ['auto', 'auto'], areas: [], gap: '1rem', justify: 'stretch', align: 'stretch' }

function loadConfig(): LayoutConfig {
  if (typeof localStorage === 'undefined') return createDefaultLayoutConfig()
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value ? migrateLayoutConfig(JSON.parse(value)) : createDefaultLayoutConfig()
  } catch { return createDefaultLayoutConfig() }
}
function saveConfig(config: LayoutConfig) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)) } catch { /* Keep the editor usable if storage is unavailable. */ }
}

interface LayoutState {
  config: LayoutConfig
  flexSnippet: FlexSnippet
  gridSnippet: GridSnippet
  past: LayoutConfig[]
  future: LayoutConfig[]
  updateConfig: (update: (current: LayoutConfig) => LayoutConfig) => void
  updateFlex: (update: (current: FlexSnippet) => FlexSnippet) => void
  updateGrid: (update: (current: GridSnippet) => GridSnippet) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

export const useLayoutStore = create<LayoutState>((set) => ({
  config: loadConfig(), flexSnippet: defaultFlex, gridSnippet: defaultGrid, past: [], future: [],
  updateConfig: (update) => set((state) => {
    const config = update(state.config)
    saveConfig(config)
    return { config, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: [] }
  }),
  updateFlex: (update) => set((state) => ({ flexSnippet: update(state.flexSnippet) })),
  updateGrid: (update) => set((state) => ({ gridSnippet: update(state.gridSnippet) })),
  undo: () => set((state) => {
    const config = state.past.at(-1)
    if (!config) return state
    saveConfig(config)
    return { config, past: state.past.slice(0, -1), future: [state.config, ...state.future].slice(0, HISTORY_LIMIT) }
  }),
  redo: () => set((state) => {
    const config = state.future[0]
    if (!config) return state
    saveConfig(config)
    return { config, past: [...state.past, state.config].slice(-HISTORY_LIMIT), future: state.future.slice(1) }
  }),
  reset: () => { const config = createDefaultLayoutConfig(); saveConfig(config); set({ config, flexSnippet: defaultFlex, gridSnippet: defaultGrid, past: [], future: [] }) },
}))
