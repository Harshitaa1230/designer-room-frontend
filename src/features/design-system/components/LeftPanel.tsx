import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Copy, Sparkles } from 'lucide-react'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  contrastCheck,
  normalizeColor,
  suggestFix,
  type ColorRole,
  type ColorSelection,
  type GeneratedPalette,
  type HarmonyMode,
  type PaletteConfig,
} from '@dr/color-engine'
import { ColorPicker } from '@/features/design-system/components/ColorPicker'
import { McpConnectPanel } from '@/features/design-system/components/McpConnectPanel'
import type { DesignSystem } from '@/features/design-system/api/designSystems'

export type EditorTab = 'automatic' | 'manual'

interface LeftPanelProps {
  config: PaletteConfig
  palette: GeneratedPalette
  selected: ColorSelection
  activeTab?: EditorTab
  onActiveTabChange?: (tab: EditorTab) => void
  readOnly: boolean
  onBaseColorChange: (color: string) => void
  onHarmonyChange: (mode: HarmonyMode) => void
  onRoleColorChange: (role: ColorRole, color: string) => void
  onOverrideChange: (key: string, color: string) => void
  onSelect: (selection: ColorSelection) => void
  showMcpConnect?: boolean
  handoff?: { ensureSaved: () => Promise<DesignSystem | null> }
}

interface ManualRole {
  role: ColorRole
  label: string
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const

const MANUAL_ROLES: ManualRole[] = [
  ...SCALE_ROLES.map((role) => ({ role, label: titleCase(role) })),
  ...SEMANTIC_NAMES.map((name) => ({
    role: `semantic.${name}` as ColorRole,
    label: titleCase(name),
  })),
]

/** Resolve a base color to the exported token it represents (e.g. `primary.600`). */
function manualTokenFor(role: ColorRole, color: string, palette: GeneratedPalette): string {
  if (role.startsWith('semantic.')) return `semantic.${role.slice('semantic.'.length)}`
  const scale = palette[role as (typeof SCALE_ROLES)[number]]
  const step = SHADE_STEPS.find((shade) => scale[shade]?.toLowerCase() === color.toLowerCase())
  return `${role}.${step ?? 500}`
}

const HARMONY_OPTIONS: { value: HarmonyMode; label: string; description: string }[] = [
  { value: 'analogous', label: 'Analogous', description: 'Uses hues close to the primary color.' },
  { value: 'complementary', label: 'Complementary', description: 'Pairs the primary with its opposite hue.' },
  { value: 'triadic', label: 'Triadic', description: 'Adds two hues spaced around the color wheel.' },
  { value: 'split-complementary', label: 'Split complementary', description: 'Uses two hues near the primary’s opposite.' },
  { value: 'tetradic', label: 'Tetradic', description: 'Uses four hues spaced around the color wheel.' },
  { value: 'monochrome', label: 'Monochromatic', description: 'Keeps one hue and varies its lightness.' },
]

export function LeftPanel({
  config,
  palette,
  selected,
  activeTab: controlledActiveTab,
  onActiveTabChange,
  readOnly,
  onBaseColorChange,
  onHarmonyChange,
  onRoleColorChange,
  onOverrideChange,
  onSelect,
  showMcpConnect = false,
  handoff,
}: LeftPanelProps) {
  void selected
  void onOverrideChange
  const [localActiveTab, setLocalActiveTab] = useState<EditorTab>('automatic')
  const activeTab = controlledActiveTab ?? localActiveTab
  const setActiveTab = onActiveTabChange ?? setLocalActiveTab
  const [hexDraft, setHexDraft] = useState<{ source: string; value: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [harmonyOpen, setHarmonyOpen] = useState(false)
  const [harmonyActiveIndex, setHarmonyActiveIndex] = useState(0)
  const [harmonyPosition, setHarmonyPosition] = useState<{ top: number; left: number; width: number } | null>(null)
  const [mcpOpen, setMcpOpen] = useState(true)
  const mcpPanelId = useId()
  const harmonyControlRef = useRef<HTMLDivElement>(null)
  const harmonyTriggerRef = useRef<HTMLButtonElement>(null)
  const harmonyMenuRef = useRef<HTMLDivElement>(null)

  const activeHarmonyIndex = Math.max(0, HARMONY_OPTIONS.findIndex((option) => option.value === config.harmonyMode))

  useEffect(() => {
    if (!harmonyOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (harmonyControlRef.current?.contains(target) || harmonyMenuRef.current?.contains(target)) return
      setHarmonyOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [harmonyOpen])

  useLayoutEffect(() => {
    if (!harmonyOpen) return
    const updatePosition = () => {
      const trigger = harmonyTriggerRef.current?.getBoundingClientRect()
      if (!trigger) return
      const menuHeight = harmonyMenuRef.current?.offsetHeight ?? 240
      const margin = 8
      const gap = 6
      const below = trigger.bottom + gap
      const top = below + menuHeight <= window.innerHeight - margin
        ? below
        : Math.max(margin, trigger.top - menuHeight - gap)
      const width = Math.min(trigger.width, window.innerWidth - margin * 2)
      const left = Math.min(Math.max(margin, trigger.left), window.innerWidth - width - margin)
      setHarmonyPosition((current) =>
        current?.top === top && current.left === left && current.width === width
          ? current
          : { top, left, width },
      )
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePosition)
    if (harmonyTriggerRef.current) resizeObserver?.observe(harmonyTriggerRef.current)
    if (harmonyMenuRef.current) resizeObserver?.observe(harmonyMenuRef.current)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
      resizeObserver?.disconnect()
    }
  }, [harmonyOpen])

  const chooseHarmony = (index: number) => {
    const option = HARMONY_OPTIONS[index]
    if (!option) return
    onHarmonyChange(option.value)
    setHarmonyOpen(false)
    harmonyTriggerRef.current?.focus()
  }

  const handleHarmonyKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Tab' && harmonyOpen) {
      setHarmonyOpen(false)
      return
    }
    if (event.key === 'Escape' && harmonyOpen) {
      event.preventDefault()
      setHarmonyOpen(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!harmonyOpen) {
        setHarmonyActiveIndex(activeHarmonyIndex)
        setHarmonyOpen(true)
      } else {
        const offset = event.key === 'ArrowDown' ? 1 : -1
        setHarmonyActiveIndex((current) => (current + offset + HARMONY_OPTIONS.length) % HARMONY_OPTIONS.length)
      }
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      if (!harmonyOpen) return
      event.preventDefault()
      setHarmonyActiveIndex(event.key === 'Home' ? 0 : HARMONY_OPTIONS.length - 1)
      return
    }
    if (harmonyOpen && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      chooseHarmony(harmonyActiveIndex)
    }
  }

  const selectTab = (next: EditorTab) => {
    setActiveTab(next)
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const next = activeTab === 'automatic' ? 'manual' : 'automatic'
      selectTab(next)
      document.getElementById(`${next}-tab`)?.focus()
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const next = event.key === 'Home' ? 'automatic' : 'manual'
      selectTab(next)
      document.getElementById(`${next}-tab`)?.focus()
    }
  }

  const manualColorFor = (role: ColorRole): string => {
    if (role === 'primary' || role === 'secondary' || role === 'accent') {
      return config.baseColors[role] ?? palette[role][500]
    }
    const override = normalizeColor(config.overrides[`${role}.base`])
    if (override) return override
    if (role.startsWith('semantic.')) {
      return palette.semantic[role.slice('semantic.'.length) as keyof typeof palette.semantic]
    }
    return palette.neutral[500]
  }

  const primaryColor = config.baseColors.primary
  const primaryKey = 'automatic-primary'
  const displayedPrimaryHex = hexDraft?.source === primaryKey ? hexDraft.value : primaryColor
  const primaryHexInvalid = displayedPrimaryHex.trim().length > 0 && !normalizeColor(displayedPrimaryHex)

  const commitPrimaryColor = (color: string) => {
    const normalized = normalizeColor(color)
    if (!normalized) return
    onBaseColorChange(normalized)
  }

  const copyPrimaryHex = async () => {
    try {
      await navigator.clipboard.writeText(primaryColor.toUpperCase())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard may be unavailable; ignore.
    }
  }

  return (
    <div className="design-panel-body design-controls" role="region" tabIndex={0} aria-label="Color controls">
      <div className="design-controls__mode">
        <div className="design-mode-tabs" role="tablist" aria-label="Color source" onKeyDown={handleTabKeyDown}>
          <button
            id="automatic-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === 'automatic'}
            aria-controls="automatic-panel"
            tabIndex={activeTab === 'automatic' ? 0 : -1}
            onClick={() => selectTab('automatic')}
            className="design-mode-tab"
          >
            <span>Automatic</span>
          </button>
          <button
            id="manual-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === 'manual'}
            aria-controls="manual-panel"
            tabIndex={activeTab === 'manual' ? 0 : -1}
            onClick={() => selectTab('manual')}
            className="design-mode-tab"
          >
            <span>Manual</span>
          </button>
        </div>
      </div>

      <div id="automatic-panel" role="tabpanel" aria-labelledby="automatic-tab" tabIndex={0} hidden={activeTab !== 'automatic'} className="design-controls__panel">
        {activeTab === 'automatic' && <>
          <section className="design-section">
            <div className="design-section__header">
              <h2>Primary color</h2>
            </div>
            <p className="mb-3 text-[11px] leading-relaxed text-white/60">
              Pick a primary color or choose a shade from its scale. Secondary, accent, neutral, and semantic colors are generated from the selected harmony style.
            </p>
            <div className="design-base-color">
              <ColorPicker
                color={primaryColor}
                readOnly={readOnly}
                onChange={commitPrimaryColor}
                label="primary-base"
              />
              <div className="design-field design-field--grow">
                <div className={`design-hex-field ${primaryHexInvalid ? 'is-invalid' : ''}`}>
                  <span className="design-hex-field__format" aria-hidden="true">HEX</span>
                  <input
                    id="automatic-hex"
                    value={displayedPrimaryHex}
                    onChange={(event) => {
                      const next = event.target.value
                      setHexDraft({ source: primaryKey, value: next })
                      commitPrimaryColor(next)
                    }}
                    onBlur={() => setHexDraft(null)}
                    disabled={readOnly}
                    aria-label="Primary color HEX value"
                    aria-invalid={primaryHexInvalid}
                    spellCheck={false}
                    className="design-hex-field__input design-mono"
                    placeholder="var(--brand-primary)"
                  />
                  <button
                    type="button"
                    onClick={() => void copyPrimaryHex()}
                    className="design-hex-field__action"
                    aria-label="Copy primary hex color"
                    title={copied ? 'Copied' : 'Copy hex'}
                  >
                    {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium text-white/65">Primary shade</span>
                <span className="text-[9px] text-white/40">Select a shade from the current family</span>
              </div>
              <div className="grid grid-cols-11 gap-1" role="group" aria-label="Choose a primary shade">
                {SHADE_STEPS.map((shade) => {
                  const shadeColor = palette.primary[shade]
                  const isSelectedShade = selected.role === 'primary' && selected.shade === shade
                  return (
                    <button
                      key={shade}
                      type="button"
                      disabled={readOnly}
                      onClick={() => onSelect({ role: 'primary', shade })}
                      aria-label={`Select primary ${shade} (${shadeColor})`}
                      aria-pressed={isSelectedShade}
                      title={`Primary ${shade} · ${shadeColor.toUpperCase()}`}
                      className={`flex min-w-0 flex-col items-center gap-0.5 rounded-md border p-0.5 ${
                        isSelectedShade
                          ? 'border-orange-400/70 bg-orange-500/10'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                      }`}
                    >
                      <span className="h-5 w-full rounded-sm" style={{ backgroundColor: shadeColor }} aria-hidden="true" />
                      <span className="text-[8px] leading-none text-white/55">{shade}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="design-section">
            <div className="design-section__header">
              <h2>Harmony</h2>
            </div>
            <div className="design-field">
              <div className="design-harmony-control" ref={harmonyControlRef}>
                <button
                  ref={harmonyTriggerRef}
                  id="harmony-mode"
                  type="button"
                  role="combobox"
                  aria-label="Harmony style"
                  aria-haspopup="listbox"
                  aria-expanded={harmonyOpen}
                  aria-controls="harmony-options"
                  aria-activedescendant={harmonyOpen ? `harmony-option-${HARMONY_OPTIONS[harmonyActiveIndex]?.value}` : undefined}
                  disabled={readOnly}
                  onClick={() => {
                    setHarmonyActiveIndex(activeHarmonyIndex)
                    setHarmonyPosition(null)
                    setHarmonyOpen((open) => !open)
                  }}
                  onKeyDown={handleHarmonyKeyDown}
                  className="design-harmony-trigger"
                >
                  <span>{HARMONY_OPTIONS[activeHarmonyIndex]?.label ?? HARMONY_OPTIONS[0].label}</span>
                  <ChevronDown className={`size-3.5 design-harmony-trigger__icon ${harmonyOpen ? 'is-open' : ''}`} aria-hidden="true" />
                </button>
              </div>
              {createPortal(
                <div
                  ref={harmonyMenuRef}
                  id="harmony-options"
                  role="listbox"
                  aria-label="Harmony options"
                  aria-hidden={!harmonyOpen}
                  data-open={harmonyOpen}
                  className="design-harmony-menu"
                  style={{
                    position: 'fixed',
                    top: harmonyPosition?.top ?? 0,
                    left: harmonyPosition?.left ?? 0,
                    width: harmonyPosition?.width ?? 260,
                    visibility: harmonyOpen && harmonyPosition ? undefined : 'hidden',
                  }}
                >
                  {HARMONY_OPTIONS.map((option, index) => (
                    <div
                      key={option.value}
                      id={`harmony-option-${option.value}`}
                      role="option"
                      aria-selected={config.harmonyMode === option.value}
                      data-active={harmonyActiveIndex === index}
                      className="design-harmony-option"
                      onMouseEnter={() => setHarmonyActiveIndex(index)}
                      onClick={() => chooseHarmony(index)}
                    >
                      <span className="design-harmony-option__copy">
                        <span className="design-harmony-option__label">{option.label}</span>
                        <span className="design-harmony-option__description">{option.description}</span>
                      </span>
                      {config.harmonyMode === option.value && <Check className="size-3.5 design-harmony-option__check" aria-hidden="true" />}
                    </div>
                  ))}
                </div>,
                document.body,
              )}
            </div>
          </section>

          <section className="design-section">
            <div className="design-section__header">
              <h2>Generated colors</h2>
              <span className="design-section__meta">Auto</span>
            </div>
            <p className="mb-3 text-[10px] leading-relaxed text-white/55">
              These update automatically from the primary color and harmony. Switch to Manual to edit individual colors.
            </p>
            <div className="design-manual-list" aria-label="Automatically generated colors">
              {[
                { label: 'Primary', color: palette.primary[500], token: 'PRIMARY.500' },
                { label: 'Secondary', color: palette.secondary[500], token: 'SECONDARY.500' },
                { label: 'Accent', color: palette.accent[500], token: 'ACCENT.500' },
                { label: 'Neutral', color: palette.neutral[500], token: 'NEUTRAL.500' },
                { label: 'Success', color: palette.semantic.success, token: 'SEMANTIC.SUCCESS' },
                { label: 'Warning', color: palette.semantic.warning, token: 'SEMANTIC.WARNING' },
                { label: 'Error', color: palette.semantic.error, token: 'SEMANTIC.ERROR' },
                { label: 'Info', color: palette.semantic.info, token: 'SEMANTIC.INFO' },
              ].map((item) => (
                <div key={item.label} className="design-manual-row">
                  <span className="inline-block size-8 shrink-0 rounded-md border border-white/10" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  <div className="design-manual-row__body">
                    <span className="design-manual-row__name">{item.label}</span>
                    <span className="design-manual-row__token">{item.token}</span>
                  </div>
                  <span className="design-manual-row__hex design-mono">{item.color.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </section>
        </>}
      </div>
      <div id="manual-panel" role="tabpanel" aria-labelledby="manual-tab" tabIndex={0} hidden={activeTab !== 'manual'} className="design-controls__panel">
        {activeTab === 'manual' && <>
          <section className="design-section">
            <div className="design-section__header">
              <h2>Base colors</h2>
              <div className="flex items-center gap-2">
                <span className="design-section__meta">{MANUAL_ROLES.length}</span>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => usePaletteStore.getState().generateRandomPalette()}
                    className={SUBTLE_BUTTON_CLASS}
                    title="Generate a new complete palette"
                  >
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Generate palette
                  </button>
                )}
              </div>
            </div>
            <div className="design-manual-list">
              {MANUAL_ROLES.map((item) => {
                const color = manualColorFor(item.role)
                const contrast = item.role.startsWith('semantic.')
                  ? contrastCheck('Current preview canvas', color, palette.meta.background)
                  : null
                const contrastSuggestion = contrast && !contrast.passesAA
                  ? suggestFix({ role: item.role }, palette, palette.meta.background, color)
                  : null
                return (
                  <div key={item.role} className="design-manual-row">
                    <ColorPicker
                      color={color}
                      readOnly={readOnly}
                      onChange={(next) => {
                        onSelect({ role: item.role })
                        onRoleColorChange(item.role, next)
                      }}
                      label={`${item.label} base`}
                      size="sm"
                    />
                    <div className="design-manual-row__body">
                      <span className="design-manual-row__name">{item.label}</span>
                      <span className="design-manual-row__token">
                        {manualTokenFor(item.role, color, palette).toUpperCase()}
                      </span>
                      {contrast && (
                        <span
                          className={`design-manual-row__contrast ${contrast.passesAA ? 'is-passing' : 'is-failing'}`}
                          aria-label={`Text contrast on current preview canvas is ${contrast.ratio.toFixed(2)} to 1, ${contrast.passesAA ? 'passes' : 'does not pass'} WCAG AA${contrastSuggestion ? `. Suggested text color ${contrastSuggestion.color}` : ''}.`}
                          title={contrastSuggestion
                            ? `Text contrast on the current preview canvas is ${contrast.ratio.toFixed(2)}:1. Try ${contrastSuggestion.color} text (${contrastSuggestion.ratio.toFixed(2)}:1).`
                            : `Text contrast on the current preview canvas is ${contrast.ratio.toFixed(2)}:1.`}
                        >
                          {contrast.passesAA
                            ? `AA ${contrast.ratio.toFixed(1)}:1`
                            : `Below AA ${contrast.ratio.toFixed(1)}:1 · text ${contrastSuggestion?.color ?? ''}`}
                        </span>
                      )}
                    </div>
                    <span className="design-manual-row__hex design-mono">{color.toUpperCase()}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </>}
      </div>

      {showMcpConnect && (
        <section
          className={`design-section design-mcp-section ${mcpOpen ? '' : 'is-collapsed'}`}
          aria-labelledby="mcp-connect-heading"
        >
          <div className="design-section__header design-section__header--disclosure">
            <h2 id="mcp-connect-heading" className="design-section__heading">
              <button
                type="button"
                onClick={() => setMcpOpen((current) => !current)}
                aria-expanded={mcpOpen}
                aria-controls={mcpPanelId}
                title={mcpOpen ? 'Collapse integrations' : 'Expand integrations'}
                className="design-section__toggle"
              >
                <ChevronDown
                  className={`design-section__toggle-icon ${mcpOpen ? 'is-open' : ''}`}
                  aria-hidden="true"
                />
                Integrations
              </button>
            </h2>
            <span
              className="design-section__meta"
              title="Connect AI coding tools and editors to this palette over MCP."
              aria-label="AI integration"
            >
              AI
            </span>
          </div>
          {mcpOpen && (
            <div id={mcpPanelId}>
              <McpConnectPanel compact showHeading={false} handoff={handoff} />
            </div>
          )}
        </section>
      )}
    </div>
  )
}
