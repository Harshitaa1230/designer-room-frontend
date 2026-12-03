import { create } from 'zustand'
import { createDefaultIconStyle, ICON_CATALOG } from '@/core/icons'
import type { IconDef, IconStyle } from '@/core/icons'

const KEY = 'designers-room-icon-studio-v1'
const LIMIT = 50
function load() {
  try {
    const saved = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved) as { iconId?: string; style?: Partial<IconStyle> }
    return { icon: ICON_CATALOG.find((item) => item.id === parsed.iconId) ?? ICON_CATALOG[0], style: { ...createDefaultIconStyle(), ...parsed.style } }
  } catch { return null }
}
const initial = load()
function persist(icon: IconDef, style: IconStyle) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify({ iconId: icon.id, style })) } catch { /* Local storage is optional. */ }
}

interface IconState {
  icon: IconDef
  style: IconStyle
  past: IconStyle[]
  future: IconStyle[]
  setIcon: (icon: IconDef) => void
  updateStyle: (patch: Partial<IconStyle>) => void
  undo: () => void
  redo: () => void
  reset: () => void
}
export const useIconStore = create<IconState>((set) => ({
  icon: initial?.icon ?? ICON_CATALOG[0], style: initial?.style ?? createDefaultIconStyle(), past: [], future: [],
  setIcon: (icon) => set((state) => { persist(icon, state.style); return { icon } }),
  updateStyle: (patch) => set((state) => { const style = { ...state.style, ...patch, flip: patch.flip ? { ...state.style.flip, ...patch.flip } : state.style.flip }; persist(state.icon, style); return { style, past: [...state.past, state.style].slice(-LIMIT), future: [] } }),
  undo: () => set((state) => { const style = state.past.at(-1); if (!style) return state; persist(state.icon, style); return { style, past: state.past.slice(0, -1), future: [state.style, ...state.future].slice(0, LIMIT) } }),
  redo: () => set((state) => { const style = state.future[0]; if (!style) return state; persist(state.icon, style); return { style, past: [...state.past, state.style].slice(-LIMIT), future: state.future.slice(1) } }),
  reset: () => { const icon = ICON_CATALOG[0], style = createDefaultIconStyle(); persist(icon, style); set({ icon, style, past: [], future: [] }) },
}))
