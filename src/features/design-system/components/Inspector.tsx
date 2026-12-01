import { useState } from 'react'
import { Check, Lock, LockOpen, RotateCcw, WandSparkles, X } from 'lucide-react'
import {
  colorForSelection,
  contrastCheck,
  contrastRatio,
  fromOklchValues,
  isEdited,
  isRoleLocked,
  normalizeColor,
  overrideKeyFor,
  suggestFix,
  toOklchValues,
  type ColorSelection,
  type ContrastMode,
  type GeneratedPalette,
  type PaletteConfig,
} from '@dr/color-engine'
import {
  ICON_BUTTON_CLASS,
  INPUT_CLASS,
  SUBTLE_BUTTON_CLASS,
} from '@/features/design-system/components/ui'

interface InspectorProps {
  config: PaletteConfig
  palette: GeneratedPalette
  selected: ColorSelection
  readOnly: boolean
  onOverride: (key: string, color: string, mergeKey?: string) => void
  onReset: (key: string) => void
  onSetBase: (role: ColorSelection['role'], color: string) => void
  onToggleLock: (role: ColorSelection['role']) => void
}

export function Inspector({ config, palette, selected, readOnly, onOverride, onReset, onSetBase, onToggleLock }: InspectorProps) {
  const color = colorForSelection(palette, selected)
  const key = overrideKeyFor(selected)
  const edited = isEdited(config, key)
  const locked = isRoleLocked(config, selected.role)
  const [hexDraft, setHexDraft] = useState<{ source: string; value: string } | null>(null)
  const [contrastMode, setContrastMode] = useState<ContrastMode>('wcag')
  const colorSource = color ?? ''
  const displayedHex = hexDraft?.source === colorSource ? hexDraft.value : colorSource

  const oklch = color ? toOklchValues(color) : null
  const checks = color
    ? [
        contrastCheck('On light surface', color, palette.neutral[50], contrastMode),
        contrastCheck('On dark surface', color, palette.neutral[950], contrastMode),
        contrastCheck('On primary', color, palette.primary[500], contrastMode),
      ]
    : []
  const worseSurface =
    color &&
    contrastRatio(color, palette.neutral[50], contrastMode) <= contrastRatio(color, palette.neutral[950], contrastMode)
      ? palette.neutral[50]
      : palette.neutral[950]
  const suggestion = color ? suggestFix(selected, palette, worseSurface, color, contrastMode) : null
  const suggestionPasses = suggestion ? (contrastMode === 'apca' ? suggestion.ratio >= 45 : suggestion.ratio >= 4.5) : false
  const formatContrast = (value: number) =>
    contrastMode === 'apca' ? `Lc ${Math.round(value)}` : `${value.toFixed(2)}:1`
  const title = selected.role.startsWith('semantic.')
    ? selected.role.replace('semantic.', 'Semantic · ')
    : `${selected.role} ${selected.shade ?? 'base'}`

  return (
    <div className="design-panel-body">
      <section className="design-section">
        <div className="design-section__header">
          <h2>Selected token</h2>
          <button
            type="button"
            onClick={() => onToggleLock(selected.role)}
            disabled={readOnly}
            aria-label={locked ? 'Unlock role' : 'Lock role'}
            aria-pressed={locked}
            title={locked ? 'Unlock role' : 'Lock role'}
            className={`${ICON_BUTTON_CLASS} ${locked ? 'is-locked' : ''}`}
          >
            {locked ? <Lock className="size-3.5 text-[var(--accent-text)]" /> : <LockOpen className="size-3.5" />}
          </button>
        </div>

        <div className="design-token">
          <span className="design-token__swatch" aria-hidden="true" style={{ backgroundColor: color ?? 'transparent' }} />
          <div className="design-field design-token__field">
            <span className="design-field__label">{title}</span>
            <input
              value={displayedHex}
              onChange={(event) => {
                const next = event.target.value
                setHexDraft({ source: colorSource, value: next })
                const normalized = normalizeColor(next)
                if (normalized) onOverride(key, normalized, `hex-${key}`)
              }}
              onBlur={() => setHexDraft(null)}
              disabled={readOnly || !color}
              aria-label="Selected color hex"
              spellCheck={false}
              className={`${INPUT_CLASS} design-mono design-field__input`}
            />
          </div>
          <span
            className={`design-token__state ${edited ? 'is-edited' : ''}`}
            title={edited ? 'Edited' : 'Auto'}
            aria-label={edited ? 'Edited' : 'Auto'}
          />
        </div>

        <div className="design-button-row">
          <button
            type="button"
            disabled={readOnly || !color}
            onClick={() => color && onSetBase(selected.role, color)}
            className={SUBTLE_BUTTON_CLASS}
          >
            Set as base
          </button>
          <button
            type="button"
            disabled={readOnly || !edited}
            onClick={() => onReset(key)}
            className={SUBTLE_BUTTON_CLASS}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to auto
          </button>
        </div>
      </section>

      <section className="design-section">
        <div className="design-section__header">
          <h2>OKLCH</h2>
          <span className="design-section__meta">Fine tune</span>
        </div>
        <div className="design-slider-list">
          {(
            [
              ['l', 'Lightness', 0, 1, 0.005],
              ['c', 'Chroma', 0, 0.4, 0.005],
              ['h', 'Hue', 0, 360, 1],
            ] as const
          ).map(([channel, label, min, max, step]) => (
            <label key={channel} className="design-slider">
              <span className="design-slider__head">
                <span>{label}</span>
                <span className="design-slider__value">
                  {oklch ? oklch[channel].toFixed(channel === 'h' ? 0 : 3) : '—'}
                </span>
              </span>
              <input
                type="range"
                data-color-slider=""
                min={min}
                max={max}
                step={step}
                value={oklch?.[channel] ?? min}
                disabled={readOnly || !color}
                onChange={(event) => {
                  if (!oklch) return
                  const next = fromOklchValues({ ...oklch, [channel]: Number(event.target.value) })
                  onOverride(key, next, `oklch-${channel}-${key}`)
                }}
                aria-label={`${label} slider`}
                className="design-slider__input"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="design-section design-section--contrast">
        <div className="design-section__header">
          <h2>Contrast checks</h2>
          <div className="design-mode-tabs ml-auto !my-0 !p-0.5" aria-label="Contrast formula">
            {(['wcag', 'apca'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setContrastMode(mode)}
                aria-pressed={contrastMode === mode}
                className="design-mode-tab !h-6 !px-2 !text-[10px]"
              >
                {mode === 'wcag' ? 'WCAG' : 'APCA'}
              </button>
            ))}
          </div>
        </div>
        <ul className="design-contrast-list">
          {checks.map((check) => (
            <li key={check.label} className={`design-contrast ${check.passesAA ? 'is-pass' : 'is-fail'}`}>
              <span className="design-contrast__icon" aria-hidden="true">
                {check.passesAA ? <Check className="size-3" /> : <X className="size-3" />}
              </span>
              <span className="design-contrast__label">{check.label}</span>
              <span className="design-contrast__result">
                <span className="design-mono">{formatContrast(check.ratio)}</span>
                <span className="design-badge">{check.passesAA ? 'Pass' : 'Fail'}</span>
              </span>
            </li>
          ))}
        </ul>
        {suggestion && suggestionPasses && suggestion.color !== color && (
          <button
            type="button"
            disabled={readOnly}
            onClick={() => onOverride(suggestion.overrideKey, suggestion.color)}
            className={`${SUBTLE_BUTTON_CLASS} design-wide-button`}
          >
            <WandSparkles className="size-3.5" aria-hidden="true" />
            Use {suggestion.label} for text buttons
          </button>
        )}
      </section>
    </div>
  )
}
