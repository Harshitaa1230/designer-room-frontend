import { useState, type CSSProperties, type MouseEvent } from 'react'
import { Check, Copy, Maximize2 } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  type ColorSelection,
  type GeneratedPalette,
  type PaletteConfig,
  type Shade,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'
import type { EditorTab } from '@/features/design-system/components/LeftPanel'
import { contrastBadge, pickReadableText } from '@/features/design-system/state/contrast'

interface PreviewCardProps {
  config: PaletteConfig
  palette: GeneratedPalette
  name: string
  selected: ColorSelection
  mode: PreviewMode
  editorMode?: EditorTab
  onSelect: (selection: ColorSelection) => void
  onOpenGradient: () => void
}

interface PreviewSwatch {
  id: string
  label: string
  token: string
  value: string
  active: boolean
}

interface PreviewGroup {
  id: string
  label: string
  swatches: PreviewSwatch[]
}

const SHADE_STEPS: Shade[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const CONTRAST_TOOLTIP = 'Contrast of text on this color. AA >= 4.5, AAA >= 7.'

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/**
 * Resolve a base color to the exported scale token it matches, so every pill
 * label resolves to a real `--role-step` variable instead of a `.BASE` token
 * that the export never emits.
 */
function stepForValue(scale: Record<Shade, string>, value: string): Shade {
  const target = value.toLowerCase()
  return SHADE_STEPS.find((step) => scale[step]?.toLowerCase() === target) ?? 500
}

export function PreviewCard({ config, palette, name, selected, mode, editorMode = 'automatic', onSelect, onOpenGradient }: PreviewCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [bumpedId, setBumpedId] = useState<string | null>(null)
  const isDark = mode === 'dark'
  const light = palette.neutral[50]
  const dark = palette.neutral[950]
  const background = isDark ? dark : light
  const surface = isDark ? palette.neutral[900] : palette.neutral[100]
  const text = pickReadableText(background)
  const muted = isDark ? palette.neutral[400] : palette.neutral[600]
  const border = isDark ? palette.neutral[800] : palette.neutral[200]
  const primary = config.overrides['primary.base'] ?? config.baseColors.primary
  const semanticBadge = contrastBadge(surface)

  const copyValue = async (event: MouseEvent<HTMLButtonElement>, id: string, value: string) => {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(value.toUpperCase())
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1200)
    } catch {
      // Clipboard may be unavailable; ignore.
    }
  }

  const groups: PreviewGroup[] = SCALE_ROLES.map((role) => {
    const base = role === 'neutral'
      ? config.overrides['neutral.base'] ?? palette.neutral[500]
      : config.overrides[`${role}.base`] ?? config.baseColors[role] ?? palette[role][500]
    const selectedShade = editorMode === 'automatic' && selected.role === role ? selected.shade : undefined
    const step = selectedShade ?? stepForValue(palette[role], base)
    return {
      id: role,
      label: titleCase(role),
      swatches: [{
        id: role,
        label: titleCase(role),
        token: `${role}.${step}`,
        value: selectedShade === undefined ? base : palette[role][selectedShade],
        active: selected.role === role,
      }],
    }
  })
  groups.push({
    id: 'semantic',
    label: 'Semantic',
    swatches: SEMANTIC_NAMES.map((semanticName) => {
      const roleName = `semantic.${semanticName}`
      return {
        id: roleName,
        label: titleCase(semanticName),
        token: roleName,
        value: config.overrides[`${roleName}.base`] ?? palette.semantic[semanticName],
        active: selected.role === roleName,
      }
    }),
  })

  const frameStyle = {
    '--preview-frame-max': '620px',
    backgroundColor: background,
    color: text,
    borderColor: border,
    '--preview-bg': background,
    '--preview-surface': surface,
    '--preview-text': text,
    '--preview-muted': muted,
    '--preview-border': border,
    '--preview-accent': primary,
  } as CSSProperties

  const gradientColors = groups.flatMap((group) => group.swatches.map((swatch) => swatch.value))

  return (
    <div
      className="design-preview-canvas"
      role="region"
      aria-label="Live color system preview"
      tabIndex={0}
      onClick={(event) => {
        const target = event.target as HTMLElement
        if (!target.closest('.design-preview-swatch, .design-preview-gradient')) setBumpedId(null)
      }}
    >
      <div className="design-preview-stage">
        <article className="design-preview-frame" style={frameStyle}>
          <div className="design-preview-body">
            <div className="design-preview-stack" aria-label={`${name} palette`}>
              {groups.map((group, index) => {
                const current = group.swatches.find((swatch) => swatch.active) ?? group.swatches[0]
                const isSemantic = group.id === 'semantic'
                const isActive = group.swatches.some((swatch) => swatch.active)
                const badge = contrastBadge(current.value)

                if (isSemantic) {
                  const valueLabel = group.swatches.map((swatch) => swatch.value.toUpperCase()).join(' · ')

                  return (
                    <div
                      key={group.id}
                      className={`design-preview-swatch is-semantic ${bumpedId === group.id ? 'is-bumped' : ''}`}
                      style={{ backgroundColor: surface, color: semanticBadge.textColor, zIndex: bumpedId === group.id ? 30 : isActive ? 20 : index + 1 }}
                      aria-label={`${group.label}: ${valueLabel}`}
                      aria-current={isActive ? 'true' : undefined}
                    >
                      <button
                        type="button"
                        className="design-preview-swatch__select"
                        onClick={() => setBumpedId(group.id)}
                        aria-label="Raise semantic color pill"
                      />
                      <span className="design-preview-swatch__label">
                        {group.label}
                        <span
                          className="design-preview-swatch__contrast"
                          title={CONTRAST_TOOLTIP}
                          aria-label={`Contrast ${semanticBadge.ratio.toFixed(1)} to 1, grade ${semanticBadge.grade}`}
                        >
                          {semanticBadge.label}
                        </span>
                      </span>
                      <div className="design-preview-swatch__semantic">
                        {group.swatches.map((swatch) => {
                          const swatchText = pickReadableText(swatch.value)
                          const copied = copiedId === swatch.id

                          return (
                            <div
                              key={swatch.id}
                              className={`design-preview-swatch__semantic-segment ${swatch.active ? 'is-active' : ''}`}
                              style={{ backgroundColor: swatch.value, color: swatchText }}
                            >
                              <button
                                type="button"
                                className="design-preview-swatch__semantic-select"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  setBumpedId(group.id)
                                  onSelect({ role: swatch.id as ColorSelection['role'] })
                                }}
                                aria-label={`Select ${swatch.label.toLowerCase()} semantic color`}
                              />
                              <span className="design-preview-swatch__semantic-name">{swatch.label}</span>
                              <span className="design-preview-swatch__semantic-value design-mono">
                                <span>{swatch.value.toUpperCase()}</span>
                                <button
                                  type="button"
                                  className={`design-preview-swatch__copy ${copied ? 'is-copied' : ''}`}
                                  onClick={(event) => void copyValue(event, swatch.id, swatch.value)}
                                  aria-label={copied
                                    ? `Copied ${swatch.value.toUpperCase()}`
                                    : `Copy ${swatch.value.toUpperCase()}`}
                                  title={copied ? 'Copied' : 'Copy hex'}
                                >
                                  {copied
                                    ? <Check className="size-3.5" aria-hidden="true" />
                                    : <Copy className="size-3.5" aria-hidden="true" />}
                                </button>
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                }

                const valueLabel = current.value.toUpperCase()
                const copied = copiedId === group.id

                return (
                  <div
                    key={group.id}
                    className={`design-preview-swatch ${isActive ? 'is-active' : ''} ${bumpedId === group.id ? 'is-bumped' : ''}`}
                    style={{
                      backgroundColor: current.value,
                      color: badge.textColor,
                      zIndex: bumpedId === group.id ? 30 : isActive ? 20 : index + 1,
                    }}
                    aria-label={`${group.label}: ${valueLabel}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <button
                      type="button"
                      className="design-preview-swatch__select"
                      onClick={() => {
                        setBumpedId(group.id)
                        const shade = editorMode === 'automatic'
                          ? (selected.role === group.id ? selected.shade ?? 500 : 500)
                          : undefined
                        onSelect({ role: group.id as ColorSelection['role'], shade })
                      }}
                      aria-label={`Select ${group.id} token`}
                    />
                    <span className="design-preview-swatch__label">{group.label}</span>
                    <span className="design-preview-swatch__meta">
                      <span className="design-preview-swatch__hex design-mono">
                        <span>{valueLabel}</span>
                        <button
                          type="button"
                          className={`design-preview-swatch__copy ${copied ? 'is-copied' : ''}`}
                          onClick={(event) => void copyValue(event, group.id, current.value)}
                          aria-label={copied
                            ? `Copied ${current.value.toUpperCase()}`
                            : `Copy ${current.value.toUpperCase()}`}
                          title={copied ? 'Copied' : 'Copy hex'}
                        >
                          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                        </button>
                      </span>
                      <span className="design-preview-swatch__token">
                        {current.token.toUpperCase()}
                      </span>
                      <span
                        className="design-preview-swatch__contrast"
                        title={CONTRAST_TOOLTIP}
                        aria-label={`Contrast ${badge.ratio.toFixed(1)} to 1, grade ${badge.grade}`}
                      >
                        {badge.label}
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
            {/* Temporarily hidden from the preview panel. */}
            <div
              className="design-preview-gradient"
              aria-label="Palette gradient preview"
              style={{ backgroundImage: `linear-gradient(90deg in oklch, ${gradientColors.join(', ')})` }}
            >
              <span className="design-preview-gradient__label">Gradient</span>
              <button
                type="button"
                className="design-preview-gradient__expand"
                onClick={onOpenGradient}
                aria-label="Expand gradient"
                title="Expand gradient"
              >
                <Maximize2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
