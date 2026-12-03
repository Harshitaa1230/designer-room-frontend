import { create } from 'zustand'
import { createDefaultComponentSpec, migrateComponentSpec } from '@/core/components'
import type { BaseComponentSpec, ComponentKind } from '@/core/components'

const STORAGE_KEY = 'designers-room-component-spec-v1'
const HISTORY_LIMIT = 50
function loadSpec(): BaseComponentSpec {
  try {
    const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY)
    return value ? migrateComponentSpec(JSON.parse(value)) : createDefaultComponentSpec()
  } catch { return createDefaultComponentSpec() }
}
function saveSpec(spec: BaseComponentSpec) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(spec)) } catch { /* Browser storage is optional. */ }
}

interface ComponentState {
  spec: BaseComponentSpec
  past: BaseComponentSpec[]
  future: BaseComponentSpec[]
  setKind: (kind: ComponentKind) => void
  updateSpec: (update: (current: BaseComponentSpec) => BaseComponentSpec) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

export const useComponentStore = create<ComponentState>((set) => ({
  spec: loadSpec(), past: [], future: [],
  setKind: (kind) => set((state) => { const spec = createDefaultComponentSpec(kind); saveSpec(spec); return { spec, past: [...state.past, state.spec].slice(-HISTORY_LIMIT), future: [] } }),
  updateSpec: (update) => set((state) => { const spec = update(state.spec); saveSpec(spec); return { spec, past: [...state.past, state.spec].slice(-HISTORY_LIMIT), future: [] } }),
  undo: () => set((state) => { const spec = state.past.at(-1); if (!spec) return state; saveSpec(spec); return { spec, past: state.past.slice(0, -1), future: [state.spec, ...state.future].slice(0, HISTORY_LIMIT) } }),
  redo: () => set((state) => { const spec = state.future[0]; if (!spec) return state; saveSpec(spec); return { spec, past: [...state.past, state.spec].slice(-HISTORY_LIMIT), future: state.future.slice(1) } }),
  reset: () => { const spec = createDefaultComponentSpec(); saveSpec(spec); set({ spec, past: [], future: [] }) },
}))
