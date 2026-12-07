import { useState, type CSSProperties, type MouseEvent } from 'react'
import { Check, Copy, Maximize2 } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  readableTextColor,
  type ColorSelection,
  type GeneratedPalette,
  type PaletteConfig,
  type Shade,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'
import type { EditorTab } from '@/features/design-system/components/LeftPanel'
import { InterfacePreview } from '@/features/design-system/components/InterfacePreview'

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

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PreviewCard({ config, palette, name, selected, mode, editorMode = 'automatic', onOpenGradient }: PreviewCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [bumpedId, setBumpedId] = useState<string | null>(null)
  const isDark = mode === 'dark'
  const light = palette.neutral[50]
  const dark = palette.neutral[950]
  const background = isDark ? dark : light
  const surface = isDark ? palette.neutral[900] : palette.neutral[100]
  const text = readableTextColor(background, light, dark)
  const muted = isDark ? palette.neutral[400] : palette.neutral[600]
  const border = isDark ? palette.neutral[800] : palette.neutral[200]
  const primary = config.overrides['primary.base'] ?? config.baseColors.primary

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
    const shade = editorMode === 'automatic' && selected.role === role ? selected.shade : undefined
    return {
      id: role,
      label: titleCase(role),
      swatches: [{
        id: role,
        label: titleCase(role),
        token: shade === undefined ? `${role}.base` : `${role}.${shade}`,
        value: shade === undefined ? base : palette[role][shade as Shade],
        active: selected.role === role,
      }],
    }
  })
  groups.push({
    id: 'semantic',
    label: 'Semantic',
    swatches: SEMANTIC_NAMES.map((semanticName) => {
      const roleName = `semantic.${semanticName}`
      const token = `${roleName}.base`
      return {
        id: roleName,
        label: titleCase(semanticName),
        token,
        value: config.overrides[token] ?? palette.semantic[semanticName],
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
      aria-label="Live color system preview"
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

                if (isSemantic) {
                  const valueLabel = group.swatches.map((swatch) => swatch.value.toUpperCase()).join(' · ')

                  return (
                    <div
                      key={group.id}
                      className={`design-preview-swatch is-semantic ${bumpedId === group.id ? 'is-bumped' : ''}`}
                      style={{ backgroundColor: surface, color: text, zIndex: bumpedId === group.id ? 30 : isActive ? 20 : index + 1 }}
                      aria-label={`${group.label}: ${valueLabel}`}
                      aria-current={isActive ? 'true' : undefined}
                    >
                      <button
                        type="button"
                        className="design-preview-swatch__select"
                        onClick={() => setBumpedId(group.id)}
                        aria-label="Raise semantic color pill"
                      />
                      <span className="design-preview-swatch__label">{group.label}</span>
                      <div className="design-preview-swatch__semantic">
                        {group.swatches.map((swatch) => {
                          const swatchText = readableTextColor(swatch.value, '#ffffff', '#000000')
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
                                }}
                                aria-label={`Raise semantic color pill from ${swatch.label.toLowerCase()} segment`}
                              />
                              <span className="design-preview-swatch__semantic-name">{swatch.label}</span>
                              <span className="design-preview-swatch__semantic-value design-mono">
                                <span>{swatch.value.toUpperCase()}</span>
                                <button
                                  type="button"
                                  className={`design-preview-swatch__copy ${copied ? 'is-copied' : ''}`}
                                  onClick={(event) => void copyValue(event, swatch.id, swatch.value)}
                                  aria-label={copied
                                    ? `Copied ${swatch.label.toLowerCase()} semantic hex`
                                    : `Copy ${swatch.label.toLowerCase()} semantic hex`}
                                  title={copied ? 'Copied' : 'Copy hex'}
                                >
                                  {copied
                                    ? <Check className="size-3" aria-hidden="true" />
                                    : <Copy className="size-3" aria-hidden="true" />}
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
                      color: readableTextColor(current.value, '#ffffff', '#000000'),
                      zIndex: bumpedId === group.id ? 30 : isActive ? 20 : index + 1,
                    }}
                    aria-label={`${group.label}: ${valueLabel}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <button
                      type="button"
                      className="design-preview-swatch__select"
                      onClick={() => setBumpedId(group.id)}
                      aria-label={`Raise ${group.label.toLowerCase()} pill`}
                    />
                    <span className="design-preview-swatch__label">{group.label}</span>
                    <span className="design-preview-swatch__meta">
                      <span className="design-preview-swatch__hex design-mono">
                        <span>{valueLabel}</span>
                        <button
                          type="button"
                          className={`design-preview-swatch__copy ${copied ? 'is-copied' : ''}`}
                          onClick={(event) => void copyValue(event, group.id, current.value)}
                          aria-label={copied ? `Copied ${group.label.toLowerCase()} hex` : `Copy ${group.label.toLowerCase()} hex`}
                          title={copied ? 'Copied' : 'Copy hex'}
                        >
                          {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
                        </button>
                      </span>
                      <span className="design-preview-swatch__token">
                        {current.token.toUpperCase()}
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
            <InterfacePreview palette={palette} />
            <div
              className="design-preview-gradient"
              aria-label="Palette gradient preview"
              style={{ backgroundImage: `linear-gradient(90deg, ${gradientColors.join(', ')})` }}
            >
              <span>G R A D I E N T</span>
              <button
                type="button"
                className="design-preview-gradient__expand"
                onClick={onOpenGradient}
                aria-label="Open gradient editor"
                title="Open gradient editor"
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
