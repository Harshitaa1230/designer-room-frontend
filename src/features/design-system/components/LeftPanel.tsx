import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Copy, RefreshCw } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  contrastCheck,
  isRoleLocked,
  normalizeColor,
  suggestFix,
  type ColorRole,
  type ColorSelection,
  type GeneratedPalette,
  type HarmonyMode,
  type PaletteConfig,
  type TrackRole,
} from '@dr/color-engine'
import { ColorPicker } from '@/features/design-system/components/ColorPicker'
import { McpConnectPanel } from '@/features/design-system/components/McpConnectPanel'
import { MiniTimeline } from '@/features/design-system/components/MiniTimeline'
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
  onToggleLock: (role: ColorRole | TrackRole) => void
  onRegenerate?: () => void
  showMcpConnect?: boolean
  handoff?: { ensureSaved: () => Promise<DesignSystem | null> }
}

interface ManualRole {
  role: ColorRole
  label: string
  token: string
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

const MANUAL_ROLES: ManualRole[] = [
  ...SCALE_ROLES.map((role) => ({ role, label: titleCase(role), token: `${role}.base` })),
  ...SEMANTIC_NAMES.map((name) => ({
    role: `semantic.${name}` as ColorRole,
    label: titleCase(name),
    token: `semantic.${name}.base`,
  })),
]

const HARMONY_OPTIONS: { value: HarmonyMode; label: string; description: string }[] = [
  { value: 'analogous', label: 'Analogous', description: 'Uses hues close to the primary color.' },
  { value: 'complementary', label: 'Complementary', description: 'Pairs the primary with its opposite hue.' },
  { value: 'triadic', label: 'Triadic', description: 'Adds two hues spaced around the color wheel.' },
  { value: 'split-complementary', label: 'Split complementary', description: 'Uses two hues near the primary’s opposite.' },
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
  onToggleLock,
  onRegenerate,
  showMcpConnect = false,
  handoff,
}: LeftPanelProps) {
  const [localActiveTab, setLocalActiveTab] = useState<EditorTab>('automatic')
  const activeTab = controlledActiveTab ?? localActiveTab
  const setActiveTab = onActiveTabChange ?? setLocalActiveTab
  const [hexDraft, setHexDraft] = useState<{ source: string; value: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [harmonyOpen, setHarmonyOpen] = useState(false)
  const [harmonyActiveIndex, setHarmonyActiveIndex] = useState(0)
  const [harmonyPosition, setHarmonyPosition] = useState<{ top: number; left: number; width: number } | null>(null)
  const harmonyControlRef = useRef<HTMLDivElement>(null)
  const harmonyTriggerRef = useRef<HTMLButtonElement>(null)
  const harmonyMenuRef = useRef<HTMLDivElement>(null)
  const baseColor = config.baseColors.primary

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

  useEffect(() => {
    if (harmonyOpen) setHarmonyActiveIndex(activeHarmonyIndex)
  }, [activeHarmonyIndex, harmonyOpen])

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

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const next = activeTab === 'automatic' ? 'manual' : 'automatic'
      setActiveTab(next)
      document.getElementById(`${next}-tab`)?.focus()
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const next = event.key === 'Home' ? 'automatic' : 'manual'
      setActiveTab(next)
      document.getElementById(`${next}-tab`)?.focus()
    }
  }

  const copyHex = async () => {
    try {
      await navigator.clipboard.writeText(selectedColor.toUpperCase())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard may be unavailable; ignore.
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

  const selectedColor = selected.role.startsWith('semantic.')
    ? palette.semantic[selected.role.slice('semantic.'.length) as keyof typeof palette.semantic]
    : selected.shade !== undefined
      ? palette[selected.role as (typeof SCALE_ROLES)[number]][selected.shade]
      : manualColorFor(selected.role as ColorRole)
  const selectedKey = `${selected.role}.${selected.shade ?? 'base'}`
  const selectedTrack: TrackRole = selected.role.startsWith('semantic.') ? 'semantic' : selected.role as TrackRole
  const selectedTrackLabel = titleCase(selectedTrack)
  const selectedTrackLocked = isRoleLocked(config, selectedTrack)
  const displayedHex = hexDraft?.source === selectedKey ? hexDraft.value : selectedColor
  const hexInvalid = displayedHex.trim().length > 0 && !normalizeColor(displayedHex)

  return (
    <div className="design-panel-body design-controls">
      <div className="design-controls__mode">
        <div className="design-mode-tabs" role="tablist" aria-label="Color source" onKeyDown={handleTabKeyDown}>
          <button
            id="automatic-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === 'automatic'}
            aria-controls="automatic-panel"
            tabIndex={activeTab === 'automatic' ? 0 : -1}
            onClick={() => setActiveTab('automatic')}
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
            onClick={() => setActiveTab('manual')}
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
            <div className="design-base-color">
              <ColorPicker color={baseColor} readOnly={readOnly} onChange={onBaseColorChange} label="Primary" />
              <div className="design-field design-field--grow">
                <div className={`design-hex-field ${hexInvalid ? 'is-invalid' : ''}`}>
                  <span className="design-hex-field__format" aria-hidden="true">HEX</span>
                  <input
                    id="automatic-hex"
                    value={displayedHex}
                    onChange={(event) => {
                      const next = event.target.value
                      setHexDraft({ source: selectedKey, value: next })
                      const normalized = normalizeColor(next)
                      if (normalized) {
                        if (selected.role.startsWith('semantic.')) {
                          onOverrideChange(`${selected.role}.base`, normalized)
                        } else if (selected.shade !== undefined) {
                          onOverrideChange(`${selected.role}.${selected.shade}`, normalized)
                        } else {
                          onRoleColorChange(selected.role as ColorRole, normalized)
                        }
                      }
                    }}
                    onBlur={() => setHexDraft(null)}
                    disabled={readOnly}
                    aria-label="Selected color HEX value"
                    aria-invalid={hexInvalid}
                    spellCheck={false}
                    className="design-hex-field__input design-mono"
                    placeholder="#FF6A00"
                  />
                  <button
                    type="button"
                    onClick={() => void copyHex()}
                    className="design-hex-field__action"
                    aria-label="Copy hex color"
                    title={copied ? 'Copied' : 'Copy hex'}
                  >
                    {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                  </button>
                </div>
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

          <MiniTimeline
            palette={palette}
            selected={selected}
            onSelect={onSelect}
            actions={!readOnly && onRegenerate ? (
              <div className="design-mini-timeline__actions">
                <span className="design-mini-timeline__active-track">{selectedTrackLabel} track</span>
                <button
                  type="button"
                  onClick={() => onToggleLock(selectedTrack)}
                  aria-pressed={selectedTrackLocked}
                  className="design-mini-timeline__action"
                >
                  {selectedTrackLocked ? 'Unlock' : 'Lock'} {selectedTrackLabel}
                </button>
                <button type="button" onClick={onRegenerate} className="design-mini-timeline__action">
                  <RefreshCw className="size-3" aria-hidden="true" />
                  Regenerate unlocked
                </button>
              </div>
            ) : undefined}
          />
        </>}
      </div>
      <div id="manual-panel" role="tabpanel" aria-labelledby="manual-tab" tabIndex={0} hidden={activeTab !== 'manual'} className="design-controls__panel">
        {activeTab === 'manual' && <>
          <section className="design-section">
            <div className="design-section__header">
              <h2>Base colors</h2>
              <span className="design-section__meta">{MANUAL_ROLES.length}</span>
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
                      <span className="design-manual-row__token">{item.token}</span>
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
        <section className="design-section design-mcp-section" aria-labelledby="mcp-connect-heading">
          <div className="design-section__header">
            <h2 id="mcp-connect-heading">Connect MCP</h2>
            <span className="design-section__meta">AI</span>
          </div>
          <McpConnectPanel compact showHeading={false} handoff={handoff} />
        </section>
      )}
    </div>
  )
}
