import { create } from 'zustand'
import { buildStops, colorAt, validate } from '@/core/gradient'
import type { GeneratedPalette } from '@dr/color-engine'
import type { ColorSpace, Gradient, GradientBuildMode, GradientType, Stop } from '@/core/gradient'

const INITIAL_GRADIENT: Gradient = {
  version: 1,
  id: 'new-gradient',
  name: 'Untitled gradient',
  type: 'linear',
  angle: 115,
  colorSpace: 'oklch',
  stops: [
    { id: 'stop-start', color: '#3159d9', position: 0 },
    { id: 'stop-end', color: '#e76b4a', position: 100 },
  ],
}

const HISTORY_LIMIT = 50
let stopSequence = 0

interface GradientState {
  gradient: Gradient
  interactionStart: Gradient | null
  selectedStopId: string
  undoStack: Gradient[]
  redoStack: Gradient[]
  setName: (name: string) => void
  setType: (type: 'linear' | 'radial') => void
  setAngle: (angle: number) => void
  setColorSpace: (space: ColorSpace) => void
  setStops: (stops: Stop[]) => void
  updateStop: (id: string, changes: Partial<Omit<Stop, 'id'>>) => void
  beginInteraction: () => void
  previewStopPosition: (id: string, position: number) => void
  endInteraction: () => void
  cancelInteraction: () => void
  selectStop: (id: string) => void
  addStop: (position: number) => void
  removeStop: (id: string) => void
  toggleStopLock: (id: string) => void
  reverse: () => void
  distribute: () => void
  applyPaletteMode: (palette: GeneratedPalette, mode: GradientBuildMode, paletteId: string) => void
  syncGradient: (gradient: Gradient) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

function withHistory(state: GradientState, next: Gradient): Pick<GradientState, 'gradient' | 'undoStack' | 'redoStack'> {
  if (next === state.gradient) return state
  return {
    gradient: validate(next),
    undoStack: [...state.undoStack, state.gradient].slice(-HISTORY_LIMIT),
    redoStack: [],
  }
}

function ordered(stops: Stop[]): Stop[] {
  return [...stops].sort((a, b) => a.position - b.position)
}

export const useGradientStore = create<GradientState>((set) => ({
  gradient: INITIAL_GRADIENT,
  interactionStart: null,
  selectedStopId: INITIAL_GRADIENT.stops[0].id,
  undoStack: [],
  redoStack: [],

  setName: (name) => set((state) => ({ ...withHistory(state, { ...state.gradient, name: name.slice(0, 100) }) })),
  setType: (type) => set((state) => {
    const repeating = state.gradient.type.startsWith('repeating-')
    const gradientType: GradientType = repeating ? `repeating-${type}` : type
    return withHistory(state, { ...state.gradient, type: gradientType })
  }),
  setAngle: (angle) => set((state) => withHistory(state, {
    ...state.gradient,
    angle: Math.min(360, Math.max(0, Number.isFinite(angle) ? angle : 90)),
  })),
  setColorSpace: (colorSpace) => set((state) => withHistory(state, { ...state.gradient, colorSpace })),
  setStops: (stops) => set((state) => withHistory(state, { ...state.gradient, stops: ordered(stops) })),

  updateStop: (id, changes) => set((state) => {
    const current = state.gradient.stops.find((stop) => stop.id === id)
    if (!current) return state
    if (current.locked && changes.locked !== false) return state
    const stops = ordered(state.gradient.stops.map((stop) => stop.id === id
      ? { ...stop, ...changes, position: Math.min(100, Math.max(0, changes.position ?? stop.position)) }
      : stop))
    return withHistory(state, { ...state.gradient, stops })
  }),

  beginInteraction: () => set((state) => ({ interactionStart: state.gradient })),
  previewStopPosition: (id, position) => set((state) => {
    const current = state.gradient.stops.find((stop) => stop.id === id)
    if (!current || current.locked) return state
    const stops = ordered(state.gradient.stops.map((stop) => stop.id === id
      ? { ...stop, position: Math.min(100, Math.max(0, position)) }
      : stop))
    return { gradient: { ...state.gradient, stops } }
  }),
  endInteraction: () => set((state) => {
    const start = state.interactionStart
    if (!start) return state
    if (JSON.stringify(start) === JSON.stringify(state.gradient)) return { interactionStart: null }
    return {
      gradient: validate(state.gradient),
      interactionStart: null,
      undoStack: [...state.undoStack, start].slice(-HISTORY_LIMIT),
      redoStack: [],
    }
  }),
  cancelInteraction: () => set((state) => state.interactionStart
    ? { gradient: state.interactionStart, interactionStart: null }
    : state),

  selectStop: (selectedStopId) => set((state) => state.gradient.stops.some((stop) => stop.id === selectedStopId)
    ? { selectedStopId }
    : state),

  addStop: (position) => set((state) => {
    const safePosition = Math.min(100, Math.max(0, position))
    const stopSequenceId = ++stopSequence
    const id = `gradient-stop-${stopSequenceId}`
    const color = colorAt(state.gradient.stops, safePosition / 100, state.gradient.colorSpace)
    const stops = ordered([...state.gradient.stops, { id, color, position: safePosition }])
    return { ...withHistory(state, { ...state.gradient, stops }), selectedStopId: id }
  }),

  removeStop: (id) => set((state) => {
    if (state.gradient.stops.length <= 2) return state
    const target = state.gradient.stops.find((stop) => stop.id === id)
    if (!target || target.locked) return state
    const stops = state.gradient.stops.filter((stop) => stop.id !== id)
    const next = withHistory(state, { ...state.gradient, stops })
    return {
      ...next,
      selectedStopId: state.selectedStopId === id ? stops[0].id : state.selectedStopId,
    }
  }),

  toggleStopLock: (id) => set((state) => {
    const stops = state.gradient.stops.map((stop) => stop.id === id ? { ...stop, locked: !stop.locked } : stop)
    return withHistory(state, { ...state.gradient, stops })
  }),

  reverse: () => set((state) => withHistory(state, {
    ...state.gradient,
    stops: ordered(state.gradient.stops.map((stop) => ({ ...stop, position: 100 - stop.position }))),
  })),

  distribute: () => set((state) => {
    const stops = ordered(state.gradient.stops).map((stop, index, all) => ({
      ...stop,
      position: (index / (all.length - 1)) * 100,
    }))
    return withHistory(state, { ...state.gradient, stops })
  }),

  applyPaletteMode: (palette, mode, paletteId) => set((state) => {
    const seed = mode === 'shuffle' ? (state.gradient.source?.seed ?? 0) + 1 : state.gradient.source?.seed ?? 0
    const stops = buildStops(palette, mode, { seed, currentStops: state.gradient.stops })
    const next = {
      ...state.gradient,
      stops,
      source: { paletteId, linked: true, mode, seed },
    }
    return { ...withHistory(state, next), selectedStopId: stops[0].id }
  }),

  syncGradient: (gradient) => set((state) => {
    const next = withHistory(state, gradient)
    return {
      ...next,
      selectedStopId: gradient.stops.some((stop) => stop.id === state.selectedStopId)
        ? state.selectedStopId
        : gradient.stops[0].id,
    }
  }),

  undo: () => set((state) => {
    const previous = state.undoStack.at(-1)
    if (!previous) return state
    return {
      gradient: previous,
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, state.gradient].slice(-HISTORY_LIMIT),
      selectedStopId: previous.stops.some((stop) => stop.id === state.selectedStopId)
        ? state.selectedStopId
        : previous.stops[0].id,
    }
  }),

  redo: () => set((state) => {
    const next = state.redoStack.at(-1)
    if (!next) return state
    return {
      gradient: next,
      undoStack: [...state.undoStack, state.gradient].slice(-HISTORY_LIMIT),
      redoStack: state.redoStack.slice(0, -1),
      selectedStopId: next.stops.some((stop) => stop.id === state.selectedStopId)
        ? state.selectedStopId
        : next.stops[0].id,
    }
  }),

  reset: () => set({ gradient: INITIAL_GRADIENT, interactionStart: null, selectedStopId: INITIAL_GRADIENT.stops[0].id, undoStack: [], redoStack: [] }),
}))
