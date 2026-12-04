import { useMemo, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Copy, SlidersHorizontal, Sparkles } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  normalizeColor,
  type ColorRole,
  type ColorSelection,
  type GeneratedPalette,
  type HarmonyMode,
  type PaletteConfig,
  type TrackRole,
} from '@dr/color-engine'
import { ColorPicker } from '@/features/design-system/components/ColorPicker'
import { MiniTimeline } from '@/features/design-system/components/MiniTimeline'

type EditorTab = 'automatic' | 'manual'

interface LeftPanelProps {
  config: PaletteConfig
  palette: GeneratedPalette
  selected: ColorSelection
  readOnly: boolean
  onBaseColorChange: (color: string) => void
  onHarmonyChange: (mode: HarmonyMode) => void
  onRoleColorChange: (role: ColorRole, color: string) => void
  onOverrideChange: (key: string, color: string) => void
  onSelect: (selection: ColorSelection) => void
  onToggleLock: (role: ColorRole | TrackRole) => void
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
  {
    value: 'analogous',
    label: 'Analogous',
    description: 'Nearby hues around the primary color for a calm, related palette.',
  },
  {
    value: 'complementary',
    label: 'Complementary',
    description: 'Uses the opposite hue for contrast while keeping the accent close to primary.',
  },
  {
    value: 'triadic',
    label: 'Triadic',
    description: 'Three evenly spaced hues for balanced, clearly distinct colors.',
  },
  {
    value: 'split-complementary',
    label: 'Split complementary',
    description: 'Contrast from hues on either side of the opposite color, softer than pure complementary.',
  },
  {
    value: 'monochrome',
    label: 'Monochromatic',
    description: 'One hue family with varied lightness and intensity for a restrained system.',
  },
]

export function LeftPanel({
  config,
  palette,
  selected,
  readOnly,
  onBaseColorChange,
  onHarmonyChange,
  onRoleColorChange,
  onOverrideChange,
  onSelect,
  onToggleLock,
}: LeftPanelProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('automatic')
  const [hexDraft, setHexDraft] = useState<{ source: string; value: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [harmonyDetailsOpen, setHarmonyDetailsOpen] = useState(false)
  const baseColor = config.baseColors.primary
  const displayedHex = hexDraft?.source === baseColor ? hexDraft.value : baseColor
  const hexInvalid = displayedHex.trim().length > 0 && !normalizeColor(displayedHex)

  const activeHarmony = useMemo(
    () => HARMONY_OPTIONS.find((option) => option.value === config.harmonyMode) ?? HARMONY_OPTIONS[0],
    [config.harmonyMode],
  )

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
      await navigator.clipboard.writeText(baseColor.toUpperCase())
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
            <Sparkles className="size-3.5" aria-hidden="true" />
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
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>Manual</span>
          </button>
        </div>
      </div>

      {activeTab === 'automatic' ? (
        <div id="automatic-panel" role="tabpanel" aria-labelledby="automatic-tab" tabIndex={0} className="design-controls__panel">
          <section className="design-section">
            <div className="design-section__header">
              <h2>Primary color</h2>
            </div>
            <div className="design-base-color">
              <ColorPicker color={baseColor} readOnly={readOnly} onChange={onBaseColorChange} label="Primary" />
              <div className="design-field design-field--grow">
                <label className="design-field__label" htmlFor="automatic-hex">Hex</label>
                <div className={`design-hex-field ${hexInvalid ? 'is-invalid' : ''}`}>
                  <input
                    id="automatic-hex"
                    value={displayedHex}
                    onChange={(event) => {
                      const next = event.target.value
                      setHexDraft({ source: baseColor, value: next })
                      const normalized = normalizeColor(next)
                      if (normalized) onBaseColorChange(normalized)
                    }}
                    onBlur={() => setHexDraft(null)}
                    disabled={readOnly}
                    aria-label="Automatic hex"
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
            <label className="design-field" htmlFor="harmony-mode">
              <span className="design-field__label">Harmony style</span>
              <div className="design-select-wrap">
                <select
                  id="harmony-mode"
                  className="design-input design-select"
                  value={config.harmonyMode}
                  disabled={readOnly}
                  onChange={(event) => onHarmonyChange(event.target.value as HarmonyMode)}
                >
                  {HARMONY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <ChevronDown className="design-select-wrap__icon" aria-hidden="true" />
              </div>
            </label>
            <p className="design-harmony__summary">{activeHarmony.description}</p>
            <button
              type="button"
              className="design-disclosure"
              aria-expanded={harmonyDetailsOpen}
              aria-controls="harmony-details"
              onClick={() => setHarmonyDetailsOpen((value) => !value)}
            >
              <span>{harmonyDetailsOpen ? 'Hide details' : 'How harmony works'}</span>
              <ChevronDown className={`size-3.5 transition-transform duration-150 ${harmonyDetailsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {harmonyDetailsOpen && (
              <div id="harmony-details" className="design-disclosure__content">
                <p>If you chose Secondary or Accent manually, changing harmony keeps those colors as chosen.</p>
              </div>
            )}
          </section>

          <MiniTimeline
            config={config}
            palette={palette}
            selected={selected}
            readOnly={readOnly}
            onSelect={onSelect}
            onToggleLock={onToggleLock}
            onShadeChange={(key, color) => onOverrideChange(key, color)}
            onSemanticChange={(name, color) => onOverrideChange(`semantic.${name}.base`, color)}
          />
        </div>
      ) : (
        <div id="manual-panel" role="tabpanel" aria-labelledby="manual-tab" tabIndex={0} className="design-controls__panel">
          <section className="design-section">
            <div className="design-section__header">
              <h2>Base colors</h2>
              <span className="design-section__meta">{MANUAL_ROLES.length}</span>
            </div>
            <div className="design-manual-list">
              {MANUAL_ROLES.map((item) => {
                const color = manualColorFor(item.role)
                return (
                  <div key={item.role} className="design-manual-row">
                    <ColorPicker
                      color={color}
                      readOnly={readOnly}
                      onChange={(next) => onRoleColorChange(item.role, next)}
                      label={`${item.label} base`}
                      size="sm"
                    />
                    <div className="design-manual-row__body">
                      <span className="design-manual-row__name">{item.label}</span>
                      <span className="design-manual-row__token">{item.token}</span>
                    </div>
                    <span className="design-manual-row__hex design-mono">{color.toUpperCase()}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
