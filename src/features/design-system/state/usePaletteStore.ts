import { create } from 'zustand'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  SHADES,
  generateRandomPaletteConfig,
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
  dirty: boolean
  savedName: string
  generationHistory: PaletteConfig[]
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
  setAutomaticHarmonyMode: (mode: HarmonyMode) => void
  setAutomaticBaseColor: (color: string) => void
  setBaseColor: (role: ColorRole, color: string) => void
  setOverrideForKey: (key: string, color: string, mergeKey?: string) => void
  resetOverrideForKey: (key: string) => void
  toggleLock: (role: ColorRole | TrackRole) => void
  regenerate: () => void
  generateRandomPalette: () => void
  applyGeneratedConfig: (config: PaletteConfig) => void
  restoreGeneration: (index: number) => void
  undo: () => void
  redo: () => void
  loadSystem: (system: DesignSystem) => void
  setSaveStatus: (status: SaveStatus) => void
  setErrorMessage: (message: string | null) => void
  markSaved: (system: DesignSystem | undefined, snapshot: PaletteSaveSnapshot) => void
  upgradeToV2: () => void
  resetToNew: () => void
  resetToGuestDefault: () => void
}

const STORAGE_KEY = 'designers-room-color-system-builder'
const HARMONY_MODES: HarmonyMode[] = [
  'analogous',
  'complementary',
  'triadic',
  'split-complementary',
  'tetradic',
  'monochrome',
]
const VISIBILITIES: Visibility[] = ['private', 'public', 'unlisted']
const MAX_GENERATION_HISTORY = 8
const OVERRIDE_KEYS = new Set<string>([
  ...SCALE_ROLES.flatMap((role) => [`${role}.base`, ...SHADES.map((shade) => `${role}.${shade}`)]),
  ...SEMANTIC_NAMES.map((name) => `semantic.${name}.base`),
])
const V2_AUXILIARY_OVERRIDE_KEYS = new Set(['background.base', 'surface.base'])
const LOCK_KEYS = new Set<string>([
  ...SCALE_ROLES,
  'semantic',
  ...SEMANTIC_NAMES.map((name) => `semantic.${name}`),
])
const GENERATION_SEED_KEY = 'generationSeed'

function generationSeedFrom(config: PaletteConfig): number {
  const seed = config.extensions?.[GENERATION_SEED_KEY]
  return typeof seed === 'number' && Number.isSafeInteger(seed) && seed >= 0 && seed <= 0xffffffff ? seed : 0
}

function clearMaterializedThemeOverrides(config: PaletteConfig): PaletteConfig {
  if (!config.extensions || !Object.prototype.hasOwnProperty.call(config.extensions, 'themeOverrides')) return config
  const extensions = { ...config.extensions }
  delete extensions.themeOverrides
  return { ...config, extensions: Object.keys(extensions).length ? extensions : undefined }
}

function withGenerationSeed(config: PaletteConfig, seed: number): PaletteConfig {
  return {
    ...config,
    extensions: { ...(config.extensions ?? {}), [GENERATION_SEED_KEY]: seed >>> 0 },
  }
}

function addToGenerationHistory(config: PaletteConfig, history: PaletteConfig[]): PaletteConfig[] {
  const fingerprint = JSON.stringify(config)
  return [config, ...history.filter((entry) => JSON.stringify(entry) !== fingerprint)]
    .slice(0, MAX_GENERATION_HISTORY)
}

function themeBaseColor(): string {
  if (typeof window === 'undefined') return '#28231E'
  const value = getComputedStyle(document.documentElement).getPropertyValue('--brand-primary').trim()
  return normalizeColor(value) ?? '#28231E'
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

/** The Designers Room brand palette shown to guest users on first visit. */
export function createDesignersRoomDefaultConfig(): PaletteConfig {
  return {
    schemaVersion: 1,
    engineVersion: 2,
    baseColors: { primary: '#ff5a00', secondary: null, accent: null },
    harmonyMode: 'analogous',
    overrides: {},
    locks: [],
    themeModes: { light: true, dark: true },
    neutralTint: 'warm',
  }
}

function resolveEngineVersion(candidate: Partial<PaletteConfig>): EngineVersion {
  const topLevel = candidate.engineVersion
  const extensionVersion = candidate.extensions?.colorEngineVersion
  if (topLevel !== undefined && topLevel !== 1 && topLevel !== 2) throw new Error('Unsupported engineVersion')
  if (extensionVersion !== undefined && extensionVersion !== 1 && extensionVersion !== 2) throw new Error('Unsupported extensions.colorEngineVersion')
  if (topLevel !== undefined && extensionVersion !== undefined && topLevel !== extensionVersion) throw new Error('Conflicting engine versions')
  return topLevel ?? extensionVersion ?? 1
}

export function normalizePaletteConfig(value: unknown): PaletteConfig | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<PaletteConfig>
  if (candidate.schemaVersion !== 1 || !candidate.baseColors?.primary) return null
  if (!HARMONY_MODES.includes(candidate.harmonyMode as HarmonyMode)) return null
  let engineVersion: EngineVersion
  try { engineVersion = resolveEngineVersion(candidate) } catch { return null }
  const fallback = createDefaultConfig()
  const overrides: Record<string, string> = {}
  if (candidate.overrides && typeof candidate.overrides === 'object') {
    for (const [key, color] of Object.entries(candidate.overrides)) {
      if (!OVERRIDE_KEYS.has(key) && !(engineVersion === 2 && V2_AUXILIARY_OVERRIDE_KEYS.has(key))) continue
      const normalized = normalizeColor(color)
      if (normalized) overrides[key] = normalized
    }
  }

  return {
    schemaVersion: 1,
    engineVersion,
    baseColors: {
      primary: normalizeColor(candidate.baseColors.primary) ?? fallback.baseColors.primary,
      secondary: candidate.baseColors.secondary ? normalizeColor(candidate.baseColors.secondary) : null,
      accent: candidate.baseColors.accent ? normalizeColor(candidate.baseColors.accent) : null,
    },
    harmonyMode: candidate.harmonyMode as HarmonyMode,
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
    extensions: (() => {
      if (!candidate.extensions || typeof candidate.extensions !== 'object' || Array.isArray(candidate.extensions)) return undefined
      const extensions = { ...candidate.extensions }
      const seed = extensions[GENERATION_SEED_KEY]
      if (seed !== undefined && (typeof seed !== 'number' || !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff)) {
        delete extensions[GENERATION_SEED_KEY]
      }
      return extensions
    })(),
  }
}

export function parseImportedPaletteConfig(json: string): PaletteConfig {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('This file is not valid JSON.')
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('The JSON file must contain a palette configuration object.')
  }
  const document = parsed as Record<string, unknown>
  const figmaVariables = document.variables
  if (figmaVariables && typeof figmaVariables === 'object' && !Array.isArray(figmaVariables)) {
    const modes = figmaVariables as Record<string, unknown>
    const themeOverrides: Record<string, Record<string, string>> = {}
    for (const mode of ['light', 'dark'] as const) {
      const values = modes[mode]
      if (!values || typeof values !== 'object' || Array.isArray(values)) continue
      const normalized: Record<string, string> = {}
      for (const [rawName, rawToken] of Object.entries(values)) {
        const token = rawToken && typeof rawToken === 'object' && !Array.isArray(rawToken)
          ? (rawToken as Record<string, unknown>).value
          : rawToken
        let name = rawName.replaceAll('/', '.').replace(/^--/, '')
        name = name.replace(/^(primary|secondary|accent|neutral)-(base|50|100|200|300|400|500|600|700|800|900|950)$/, '$1.$2')
        name = name.replace(/^semantic-(success|warning|error|info)$/, 'semantic.$1')
        const match = /^(primary|secondary|accent|neutral)\.(base|50|100|200|300|400|500|600|700|800|900|950)$/.exec(name)
        const semantic = /^(?:semantic\.)?(success|warning|error|info)(?:\.(base|50|100|200|300|400|500|600|700|800|900|950))?$/.exec(name)
        if (/^(surface|background|text|border|text-on-)/.test(name)) continue
        if ((!match && !semantic) || typeof token !== 'string' || !normalizeColor(token)) {
          throw new Error(`Figma variable ${rawName} has an unsupported name or invalid color value.`)
        }
        if (semantic && semantic[2] && !['base', '500'].includes(semantic[2])) continue
        normalized[semantic ? `${semantic[1]}.base` : `${match![1]}.${match![2]}`] = normalizeColor(token)!
      }
      if (Object.keys(normalized).length) themeOverrides[mode] = normalized
    }
    const primary = themeOverrides.light?.['primary.500'] ?? themeOverrides.dark?.['primary.500']
    if (!primary) throw new Error('Figma variables must include primary.500 in a light or dark theme.')
    const fallback = createDefaultConfig()
    return normalizePaletteConfig({
      ...fallback,
      baseColors: { primary, secondary: null, accent: null },
      themeModes: { light: Boolean(themeOverrides.light), dark: Boolean(themeOverrides.dark) || Boolean(themeOverrides.light) },
      overrides: {},
      extensions: { ...(fallback.extensions ?? {}), themeOverrides },
    })!
  }
  const value = document.config && typeof document.config === 'object' ? document.config : parsed
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('The file does not contain a palette configuration.')
  }

  const candidate = value as Partial<PaletteConfig>
  if (candidate.schemaVersion !== 1 || !candidate.baseColors || typeof candidate.baseColors !== 'object') {
    throw new Error('Unsupported palette format. Import a Designers Room configuration or Figma variables JSON file.')
  }
  if (!normalizeColor(candidate.baseColors.primary)) {
    throw new Error('The palette must include a valid primary base color.')
  }
  for (const role of ['secondary', 'accent'] as const) {
    const color = candidate.baseColors[role]
    if (color !== undefined && color !== null && !normalizeColor(color)) {
      throw new Error(`The ${role} base color is invalid.`)
    }
  }
  if (!HARMONY_MODES.includes(candidate.harmonyMode as HarmonyMode)) {
    throw new Error('The palette has an unsupported harmony setting.')
  }
  if (candidate.overrides !== undefined) {
    if (!candidate.overrides || typeof candidate.overrides !== 'object' || Array.isArray(candidate.overrides)) {
      throw new Error('Palette overrides must be an object of token names and HEX colors.')
    }
    for (const [key, color] of Object.entries(candidate.overrides)) {
      if (!OVERRIDE_KEYS.has(key)) throw new Error(`Unknown palette token: ${key}.`)
      if (!normalizeColor(color)) throw new Error(`Token ${key} has an invalid color value.`)
    }
  }
  if (candidate.locks !== undefined && (!Array.isArray(candidate.locks) || candidate.locks.some((key) => typeof key !== 'string' || !LOCK_KEYS.has(key)))) {
    throw new Error('The palette contains an unknown color lock.')
  }
  if (candidate.neutralTint !== undefined && !['warm', 'neutral', 'cool'].includes(candidate.neutralTint)) {
    throw new Error('The palette has an unsupported neutral tint setting.')
  }

  const config = normalizePaletteConfig(value)
  if (!config) throw new Error('This file does not contain a supported palette configuration.')
  return config
}

let persistedReadError: string | null = null

function readPersisted(): PersistedPalette | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedPalette>
    const config = normalizePaletteConfig(parsed.config)
    if (!config) {
      persistedReadError = 'The saved palette has an unsupported or missing harmony mode and was not loaded.'
      return null
    }
    return {
      name: typeof parsed.name === 'string' ? parsed.name : 'Untitled palette',
      config,
      systemId: typeof parsed.systemId === 'string' ? parsed.systemId : null,
      slug: typeof parsed.slug === 'string' ? parsed.slug : null,
      visibility: VISIBILITIES.includes(parsed.visibility as Visibility)
        ? (parsed.visibility as Visibility)
        : 'private',
      dirty: typeof parsed.dirty === 'boolean' ? parsed.dirty : !parsed.systemId,
      savedName: typeof parsed.savedName === 'string'
        ? parsed.savedName
        : (typeof parsed.name === 'string' ? parsed.name : 'Untitled palette'),
      generationHistory: Array.isArray(parsed.generationHistory)
        ? parsed.generationHistory
            .map(normalizePaletteConfig)
            .filter((entry): entry is PaletteConfig => entry !== null)
            .slice(0, MAX_GENERATION_HISTORY)
        : [],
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
        dirty: state.dirty,
        savedName: state.savedName,
        generationHistory: state.generationHistory,
      }),
    )
  } catch {
    // Storage can be unavailable in private browsing; the in-memory editor still works.
  }
}

const initial = readPersisted()
const GUEST_DEFAULT_NAME = 'Designers Room'

export const usePaletteStore = create<PaletteState>((set, get) => ({
  name: initial?.name ?? GUEST_DEFAULT_NAME,
  config: initial?.config ?? createDesignersRoomDefaultConfig(),
  systemId: initial?.systemId ?? null,
  slug: initial?.slug ?? null,
  visibility: initial?.visibility ?? 'private',
  selected: { role: 'primary', shade: 50 },
  previewMode: 'dark',
  saveStatus: initial ? (initial.dirty ? 'Unsaved' : 'Saved') : 'Unsaved',
  dirty: initial?.dirty ?? true,
  revision: 0,
  documentVersion: 0,
  savedName: initial?.savedName ?? initial?.name ?? GUEST_DEFAULT_NAME,
  errorMessage: persistedReadError,
  history: [],
  future: [],
  regenerationSeed: initial ? generationSeedFrom(initial.config) : 0,
  generationHistory: initial?.generationHistory ?? [],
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
      regenerationSeed: generationSeedFrom(config),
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

  setHarmonyMode: (mode) => {
    const config = get().config
    if (config.harmonyMode === mode) return
    get().commitConfig({ ...config, harmonyMode: mode }, 'harmony')
  },

  setAutomaticHarmonyMode: (mode) => {
    const config = clearMaterializedThemeOverrides(get().config)
    get().commitConfig(
      {
        ...config,
        harmonyMode: mode,
        baseColors: { primary: config.baseColors.primary, secondary: null, accent: null },
        overrides: {},
        locks: [],
      },
      'automatic-harmony',
    )
  },

  setAutomaticBaseColor: (color) => {
    const normalized = normalizeColor(color)
    if (!normalized) return
    const config = clearMaterializedThemeOverrides(get().config)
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
    const seed = (state.regenerationSeed + 1) >>> 0
    const next = withGenerationSeed(regenerateUnlocked(state.config, seed), seed)
    state.applyGeneratedConfig(next)
  },

  generateRandomPalette: () => {
    const state = get()
    const result = generateRandomPaletteConfig({
      history: [state.config, ...state.generationHistory].slice(0, 30),
    })
    const config = withGenerationSeed(result.config, result.seed)
    state.applyGeneratedConfig(config)
  },

  applyGeneratedConfig: (config) => {
    const state = get()
    set({ generationHistory: addToGenerationHistory(state.config, state.generationHistory) })
    state.commitConfig(config)
  },

  restoreGeneration: (index) => {
    const state = get()
    const config = state.generationHistory[index]
    if (!config) return
    set({ generationHistory: addToGenerationHistory(state.config, state.generationHistory.filter((_, entryIndex) => entryIndex !== index)) })
    state.commitConfig(config)
  },

  undo: () => {
    const state = get()
    if (state.history.length === 0) return
    const previous = state.history[state.history.length - 1]
    set({
      config: previous,
      regenerationSeed: generationSeedFrom(previous),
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
      regenerationSeed: generationSeedFrom(next),
      history: [...state.history, state.config],
      future: remaining,
      dirty: true,
      revision: state.revision + 1,
      saveStatus: 'Unsaved',
      lastMergeKey: null,
    })
  },

  loadSystem: (system) => {
    const config = normalizePaletteConfig(system.config)
    if (!config) {
      set({ errorMessage: 'This palette has an unsupported or missing harmony mode and was not loaded.' })
      return
    }
    set((state) => {
      // The API response hydrates the document, but a recovered local draft for
      // that same document is newer user work and must remain intact.
      if (state.systemId === system.id && state.dirty) return state
      return {
        name: system.name,
        config,
        generationHistory: [],
        regenerationSeed: generationSeedFrom(config),
        systemId: system.id,
        slug: system.slug,
        visibility: system.visibility,
        selected: { role: 'primary', shade: 50 },
        history: [],
        future: [],
        dirty: false,
        revision: 0,
        documentVersion: state.documentVersion + 1,
        savedName: system.name,
        saveStatus: 'Saved',
        errorMessage: null,
      }
    })
  },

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
      selected: { role: 'primary', shade: 50 },
      history: [],
      future: [],
      dirty: true,
      revision: 0,
      documentVersion: state.documentVersion + 1,
      savedName: 'Untitled palette',
      saveStatus: 'Unsaved',
      errorMessage: null,
      regenerationSeed: 0,
      generationHistory: [],
      lastMergeKey: null,
      lastCommitAt: 0,
    })),

  resetToGuestDefault: () =>
    set((state) => ({
      name: GUEST_DEFAULT_NAME,
      config: createDesignersRoomDefaultConfig(),
      systemId: null,
      slug: null,
      visibility: 'private',
      selected: { role: 'primary', shade: 50 },
      history: [],
      future: [],
      dirty: true,
      revision: 0,
      documentVersion: state.documentVersion + 1,
      savedName: GUEST_DEFAULT_NAME,
      saveStatus: 'Unsaved',
      errorMessage: null,
      regenerationSeed: 0,
      generationHistory: [],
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
      state.visibility !== previous.visibility ||
      state.dirty !== previous.dirty ||
      state.savedName !== previous.savedName
      || state.generationHistory !== previous.generationHistory
    ) {
      persist(state)
    }
  })
}

export const paletteCanUndo = (state: PaletteState) => state.history.length > 0
export const paletteCanRedo = (state: PaletteState) => state.future.length > 0
