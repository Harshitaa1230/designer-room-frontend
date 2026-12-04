import { create } from 'zustand'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  SHADES,
  normalizeColor,
  regenerateUnlocked,
  resetOverride,
  setOverride,
  setRoleBase,
  toggleRoleLock,
  type ColorRole,
  type ColorSelection,
  type EngineVersion,
  type HarmonyMode,
  type PaletteConfig,
  type TrackRole,
  type Visibility,
} from '@dr/color-engine'
import type { DesignSystem } from '@/features/design-system/api/designSystems'

export type SaveStatus = 'Unsaved' | 'Saving' | 'Saved' | 'Error'
export type PreviewMode = 'dark' | 'light'

export interface PaletteSaveSnapshot {
  documentVersion: number
  revision: number
  systemId: string | null
}

interface PersistedPalette {
  name: string
  config: PaletteConfig
  systemId: string | null
  slug: string | null
  visibility: Visibility
}

interface PaletteState extends PersistedPalette {
  selected: ColorSelection
  previewMode: PreviewMode
  saveStatus: SaveStatus
  dirty: boolean
  revision: number
  documentVersion: number
  savedName: string
  errorMessage: string | null
  history: PaletteConfig[]
  future: PaletteConfig[]
  regenerationSeed: number
  lastMergeKey: string | null
  lastCommitAt: number

  setName: (name: string) => void
  setSelected: (selected: ColorSelection) => void
  setPreviewMode: (mode: PreviewMode) => void
  setVisibility: (visibility: Visibility) => void
  commitConfig: (config: PaletteConfig, mergeKey?: string) => void
  setHarmonyMode: (mode: HarmonyMode) => void
  setAutomaticBaseColor: (color: string) => void
  setBaseColor: (role: ColorRole, color: string) => void
  setOverrideForKey: (key: string, color: string, mergeKey?: string) => void
  resetOverrideForKey: (key: string) => void
  toggleLock: (role: ColorRole | TrackRole) => void
  regenerate: () => void
  undo: () => void
  redo: () => void
  loadSystem: (system: DesignSystem) => void
  setSaveStatus: (status: SaveStatus) => void
  setErrorMessage: (message: string | null) => void
  markSaved: (system: DesignSystem | undefined, snapshot: PaletteSaveSnapshot) => void
  upgradeToV2: () => void
  resetToNew: () => void
}

const STORAGE_KEY = 'designers-room-color-system-builder'
const HARMONY_MODES: HarmonyMode[] = [
  'analogous',
  'complementary',
  'triadic',
  'split-complementary',
  'monochrome',
]
const VISIBILITIES: Visibility[] = ['private', 'public', 'unlisted']
const OVERRIDE_KEYS = new Set<string>([
  ...SCALE_ROLES.flatMap((role) => [`${role}.base`, ...SHADES.map((shade) => `${role}.${shade}`)]),
  ...SEMANTIC_NAMES.map((name) => `semantic.${name}.base`),
])
const LOCK_KEYS = new Set<string>([
  ...SCALE_ROLES,
  'semantic',
  ...SEMANTIC_NAMES.map((name) => `semantic.${name}`),
])

function themeBaseColor(): string {
  if (typeof window === 'undefined') return '#000000'
  const value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  return normalizeColor(value) ?? '#000000'
}

export function createDefaultConfig(): PaletteConfig {
  return {
    schemaVersion: 1,
    engineVersion: 2,
    baseColors: { primary: themeBaseColor(), secondary: null, accent: null },
    harmonyMode: 'analogous',
    overrides: {},
    locks: [],
    themeModes: { light: true, dark: true },
    neutralTint: 'warm',
  }
}

function resolveEngineVersion(candidate: Partial<PaletteConfig>): EngineVersion {
  if (candidate.engineVersion === 1 || candidate.engineVersion === 2) return candidate.engineVersion
  const extensionVersion = candidate.extensions?.colorEngineVersion
  if (extensionVersion === 1 || extensionVersion === 2) return extensionVersion
  return 2
}

export function normalizePaletteConfig(value: unknown): PaletteConfig | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<PaletteConfig>
  if (candidate.schemaVersion !== 1 || !candidate.baseColors?.primary) return null
  const fallback = createDefaultConfig()
  const overrides: Record<string, string> = {}
  if (candidate.overrides && typeof candidate.overrides === 'object') {
    for (const [key, color] of Object.entries(candidate.overrides)) {
      if (!OVERRIDE_KEYS.has(key)) continue
      const normalized = normalizeColor(color)
      if (normalized) overrides[key] = normalized
    }
  }

  return {
    schemaVersion: 1,
    engineVersion: resolveEngineVersion(candidate),
    baseColors: {
      primary: normalizeColor(candidate.baseColors.primary) ?? fallback.baseColors.primary,
      secondary: candidate.baseColors.secondary ? normalizeColor(candidate.baseColors.secondary) : null,
      accent: candidate.baseColors.accent ? normalizeColor(candidate.baseColors.accent) : null,
    },
    harmonyMode: HARMONY_MODES.includes(candidate.harmonyMode as HarmonyMode)
      ? (candidate.harmonyMode as HarmonyMode)
      : fallback.harmonyMode,
    overrides,
    locks: Array.isArray(candidate.locks)
      ? candidate.locks.filter((item): item is string => typeof item === 'string' && LOCK_KEYS.has(item))
      : [],
    themeModes: {
      light: typeof candidate.themeModes?.light === 'boolean' ? candidate.themeModes.light : true,
      dark: typeof candidate.themeModes?.dark === 'boolean' ? candidate.themeModes.dark : true,
    },
    neutralTint:
      candidate.neutralTint === 'cool' || candidate.neutralTint === 'neutral' || candidate.neutralTint === 'warm'
        ? candidate.neutralTint
        : fallback.neutralTint,
    extensions:
      candidate.extensions && typeof candidate.extensions === 'object'
        ? { ...candidate.extensions }
        : undefined,
  }
}

function readPersisted(): PersistedPalette | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedPalette>
    const config = normalizePaletteConfig(parsed.config)
    if (!config) return null
    return {
      name: typeof parsed.name === 'string' ? parsed.name : 'Untitled palette',
      config,
      systemId: typeof parsed.systemId === 'string' ? parsed.systemId : null,
      slug: typeof parsed.slug === 'string' ? parsed.slug : null,
      visibility: VISIBILITIES.includes(parsed.visibility as Visibility)
        ? (parsed.visibility as Visibility)
        : 'private',
    }
  } catch {
    return null
  }
}

function persist(state: PersistedPalette): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        name: state.name,
        config: state.config,
        systemId: state.systemId,
        slug: state.slug,
        visibility: state.visibility,
      }),
    )
  } catch {
    // Storage can be unavailable in private browsing; the in-memory editor still works.
  }
}

const initial = readPersisted()

export const usePaletteStore = create<PaletteState>((set, get) => ({
  name: initial?.name ?? 'Untitled palette',
  config: initial?.config ?? createDefaultConfig(),
  systemId: initial?.systemId ?? null,
  slug: initial?.slug ?? null,
  visibility: initial?.visibility ?? 'private',
  selected: { role: 'primary', shade: 600 },
  previewMode: 'dark',
  saveStatus: initial?.systemId ? 'Saved' : 'Unsaved',
  dirty: !initial?.systemId,
  revision: 0,
  documentVersion: 0,
  savedName: initial?.name ?? 'Untitled palette',
  errorMessage: null,
  history: [],
  future: [],
  regenerationSeed: 0,
  lastMergeKey: null,
  lastCommitAt: 0,

  setName: (name) => set((state) => name === state.name ? state : {
    name,
    revision: state.revision + 1,
    dirty: true,
    saveStatus: 'Unsaved',
  }),

  setSelected: (selected) => set({ selected }),

  setPreviewMode: (previewMode) => set({ previewMode }),

  setVisibility: (visibility) => set({ visibility }),

  commitConfig: (config, mergeKey) => {
    const state = get()
    if (config === state.config) return
    const now = Date.now()
    const merge =
      Boolean(mergeKey) && mergeKey === state.lastMergeKey && now - state.lastCommitAt < 700 && state.history.length > 0
    set({
      config,
      history: merge ? state.history : [...state.history, state.config].slice(-100),
      future: [],
      lastMergeKey: mergeKey ?? null,
      lastCommitAt: now,
      dirty: true,
      revision: state.revision + 1,
      saveStatus: 'Unsaved',
      errorMessage: null,
    })
  },

  setHarmonyMode: (mode) => get().commitConfig({ ...get().config, harmonyMode: mode }, 'harmony'),

  setAutomaticBaseColor: (color) => {
    const normalized = normalizeColor(color)
    if (!normalized) return
    const config = get().config
    get().commitConfig(
      {
        ...config,
        baseColors: { primary: normalized, secondary: null, accent: null },
        overrides: {},
        locks: [],
      },
      'base-primary',
    )
  },

  setBaseColor: (role, color) => {
    const next = setRoleBase(get().config, role, color)
    get().commitConfig(next, `base-${role}`)
  },

  setOverrideForKey: (key, color, mergeKey) => {
    const next = setOverride(get().config, key, color)
    get().commitConfig(next, mergeKey ?? `override-${key}`)
  },

  resetOverrideForKey: (key) => {
    const next = resetOverride(get().config, key)
    get().commitConfig(next)
  },

  toggleLock: (role) => {
    const state = get()
    state.commitConfig(toggleRoleLock(state.config, role))
  },

  regenerate: () => {
    const state = get()
    const seed = state.regenerationSeed + 1
    const next = regenerateUnlocked(state.config, seed)
    set({ regenerationSeed: seed })
    state.commitConfig(next)
  },

  undo: () => {
    const state = get()
    if (state.history.length === 0) return
    const previous = state.history[state.history.length - 1]
    set({
      config: previous,
      history: state.history.slice(0, -1),
      future: [state.config, ...state.future],
      dirty: true,
      revision: state.revision + 1,
      saveStatus: 'Unsaved',
      lastMergeKey: null,
    })
  },

  redo: () => {
    const state = get()
    if (state.future.length === 0) return
    const [next, ...remaining] = state.future
    set({
      config: next,
      history: [...state.history, state.config],
      future: remaining,
      dirty: true,
      revision: state.revision + 1,
      saveStatus: 'Unsaved',
      lastMergeKey: null,
    })
  },

  loadSystem: (system) =>
    set((state) => ({
      name: system.name,
      config: normalizePaletteConfig(system.config) ?? createDefaultConfig(),
      systemId: system.id,
      slug: system.slug,
      visibility: system.visibility,
      selected: { role: 'primary', shade: 600 },
      history: [],
      future: [],
      dirty: false,
      revision: 0,
      documentVersion: state.documentVersion + 1,
      savedName: system.name,
      saveStatus: 'Saved',
      errorMessage: null,
    })),

  setSaveStatus: (saveStatus) => set({ saveStatus }),

  setErrorMessage: (errorMessage) => set({ errorMessage }),

  markSaved: (system, snapshot) =>
    set((state) => {
      if (state.documentVersion !== snapshot.documentVersion) return state
      if (snapshot.systemId && state.systemId !== snapshot.systemId) return state
      if (system && state.systemId && state.systemId !== system.id) return state

      const snapshotIsCurrent = state.revision === snapshot.revision
      const savedName = system?.name ?? state.savedName
      const name = system && snapshotIsCurrent ? system.name : state.name
      const dirty = !snapshotIsCurrent || name !== savedName
      return {
        systemId: system?.id ?? state.systemId,
        slug: system?.slug ?? state.slug,
        name,
        visibility: system?.visibility ?? state.visibility,
        savedName,
        dirty,
        saveStatus: dirty ? 'Unsaved' : 'Saved',
        errorMessage: null,
      }
    }),

  upgradeToV2: () => {
    const state = get()
    if (state.config.engineVersion === 2) return
    state.commitConfig({
      ...state.config,
      engineVersion: 2,
      extensions: { ...(state.config.extensions ?? {}), colorEngineVersion: 2 },
    })
  },

  resetToNew: () =>
    set((state) => ({
      name: 'Untitled palette',
      config: createDefaultConfig(),
      systemId: null,
      slug: null,
      visibility: 'private',
      selected: { role: 'primary', shade: 600 },
      history: [],
      future: [],
      dirty: true,
      revision: 0,
      documentVersion: state.documentVersion + 1,
      savedName: 'Untitled palette',
      saveStatus: 'Unsaved',
      errorMessage: null,
      regenerationSeed: 0,
      lastMergeKey: null,
      lastCommitAt: 0,
    })),
}))

if (typeof window !== 'undefined') {
  usePaletteStore.subscribe((state, previous) => {
    if (
      state.config !== previous.config ||
      state.name !== previous.name ||
      state.systemId !== previous.systemId ||
      state.slug !== previous.slug ||
      state.visibility !== previous.visibility
    ) {
      persist(state)
    }
  })
}

export const paletteCanUndo = (state: PaletteState) => state.history.length > 0
export const paletteCanRedo = (state: PaletteState) => state.future.length > 0
