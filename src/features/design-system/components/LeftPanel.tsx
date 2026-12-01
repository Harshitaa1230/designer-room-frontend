import { useState, type KeyboardEvent } from 'react'
import { SlidersHorizontal, Sparkles } from 'lucide-react'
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
import { INPUT_CLASS } from '@/features/design-system/components/ui'

type EditorTab = 'automatic' | 'manual'

interface LeftPanelProps {
  config: PaletteConfig
  palette: GeneratedPalette
  selected: ColorSelection
  readOnly: boolean
  onBaseColorChange: (color: string) => void
  onHarmonyChange: (mode: HarmonyMode) => void
  onRoleColorChange: (role: ColorRole, color: string) => void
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
    description: 'Secondary and Accent use nearby hues, about 30 degrees to either side of Primary. For red, that means orange and magenta. Choose this for a calm palette where the colors feel related.',
  },
  {
    value: 'complementary',
    label: 'Complementary',
    description: 'Secondary uses the hue opposite Primary (180 degrees apart), while Accent stays nearby (about 24 degrees away). For red, expect cyan and red-orange. Choose this when you want one strong contrasting color.',
  },
  {
    value: 'triadic',
    label: 'Triadic',
    description: 'Secondary and Accent are placed about 120 degrees and 240 degrees around the hue wheel from Primary. For red, expect green and blue. Choose this for three clearly different, balanced colors.',
  },
  {
    value: 'split-complementary',
    label: 'Split complementary',
    description: 'Secondary and Accent sit on either side of the hue opposite Primary (about 150 degrees and 210 degrees away). For red, expect blue-green and blue-violet. Choose this for strong contrast without relying on one exact opposite color.',
  },
  {
    value: 'monochrome',
    label: 'Monochromatic',
    description: 'Secondary and Accent keep the same hue as Primary, with less intensity and small lightness changes. For red, all three remain reds. Choose this for a restrained palette with one consistent color identity.',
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
  onSelect,
  onToggleLock,
}: LeftPanelProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('automatic')
  const [hexDraft, setHexDraft] = useState<{ source: string; value: string } | null>(null)
  const baseColor = config.baseColors.primary
  const displayedHex = hexDraft?.source === baseColor ? hexDraft.value : baseColor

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
    <div className="design-panel-body">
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
          Automatic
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
          Manual
        </button>
      </div>

      {activeTab === 'automatic' ? (
        <div id="automatic-panel" role="tabpanel" aria-labelledby="automatic-tab" tabIndex={0}>
          <section className="design-section">
            <div className="design-base-color">
              <ColorPicker color={baseColor} readOnly={readOnly} onChange={onBaseColorChange} label="Automatic" />
              <div className="design-field">
                <span className="design-field__label">Hex</span>
                <input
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
                  spellCheck={false}
                  className={`${INPUT_CLASS} design-mono design-field__input`}
                />
              </div>
            </div>
          </section>
          <section className="design-section">
            <label className="design-field" htmlFor="harmony-mode">
              <span className="design-field__label">Harmony style</span>
              <select
                id="harmony-mode"
                className="design-input design-field__input"
                value={config.harmonyMode}
                disabled={readOnly}
                onChange={(event) => onHarmonyChange(event.target.value as HarmonyMode)}
              >
                {HARMONY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {HARMONY_OPTIONS.find((option) => option.value === config.harmonyMode)?.description}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-[var(--text-faint)]">
              If you chose Secondary or Accent manually, changing harmony keeps those colors as chosen.
            </p>
          </section>
          <MiniTimeline
            config={config}
            palette={palette}
            selected={selected}
            readOnly={readOnly}
            onSelect={onSelect}
            onToggleLock={onToggleLock}
          />
        </div>
      ) : (
        <div id="manual-panel" role="tabpanel" aria-labelledby="manual-tab" tabIndex={0}>
          <section className="design-section">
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
