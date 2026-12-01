import type { CSSProperties } from 'react'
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

interface PreviewCardProps {
  config: PaletteConfig
  palette: GeneratedPalette
  name: string
  selected: ColorSelection
  mode: PreviewMode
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

export function PreviewCard({ config, palette, name, selected, mode }: PreviewCardProps) {
  const isDark = mode === 'dark'
  const light = palette.neutral[50]
  const dark = palette.neutral[950]
  const background = isDark ? dark : light
  const surface = isDark ? palette.neutral[900] : palette.neutral[100]
  const text = readableTextColor(background, light, dark)
  const muted = isDark ? palette.neutral[400] : palette.neutral[600]
  const border = isDark ? palette.neutral[800] : palette.neutral[200]
  const primary = config.overrides['primary.base'] ?? config.baseColors.primary
  const groups: PreviewGroup[] = SCALE_ROLES.map((role) => {
    const base = role === 'neutral'
      ? config.overrides['neutral.base'] ?? palette.neutral[500]
      : config.overrides[`${role}.base`] ?? config.baseColors[role] ?? palette[role][500]
    const shade = selected.role === role ? selected.shade : undefined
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

  return (
    <div className="design-preview-canvas" aria-label="Live color system preview">
      <div className="design-preview-stage">
        <article className="design-preview-frame" style={frameStyle}>
          <div className="design-preview-body">
            <div className="design-preview-stack" aria-label={`${name} palette`}>
              {groups.map((group, index) => {
                const current = group.swatches.find((swatch) => swatch.active) ?? group.swatches[0]
                const semanticColors = group.id === 'semantic' ? group.swatches.map((swatch) => swatch.value) : []
                const backgroundImage = semanticColors.length
                  ? `linear-gradient(105deg, ${semanticColors.join(', ')})`
                  : undefined
                const swatchStyle = {
                  backgroundColor: current.value,
                  backgroundImage,
                  color: readableTextColor(current.value, '#ffffff', '#000000'),
                  zIndex: index + 1,
                } as CSSProperties
                const isActive = group.swatches.some((swatch) => swatch.active)
                const valueLabel = group.id === 'semantic'
                  ? group.swatches.map((swatch) => swatch.value.toUpperCase()).join(' · ')
                  : current.value.toUpperCase()
                const tokenLabel = group.id === 'semantic'
                  ? 'SUCCESS / WARNING / ERROR / INFO'
                  : current.token.toUpperCase()

                return (
                  <div
                    key={group.id}
                    className={`design-preview-swatch ${isActive ? 'is-active' : ''}`}
                    style={swatchStyle}
                    aria-label={`${group.label}: ${valueLabel}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="design-preview-swatch__label">{group.label}</span>
                    <span className="design-preview-swatch__meta">
                      <span className="design-preview-swatch__hex design-mono">{valueLabel}</span>
                      <span className="design-preview-swatch__token">{tokenLabel}</span>
                    </span>
                  </div>
                )
              })}
            </div>
            <div
              className="design-preview-gradient"
              aria-label="Palette gradient preview"
              style={{ backgroundImage: `linear-gradient(90deg, ${groups.flatMap((group) => group.swatches.map((swatch) => swatch.value)).join(', ')})` }}
            >
              <span>G R A D I E N T</span>
              <span className="design-preview-gradient__expand" aria-hidden="true">{'\u2199 \u2197'}</span>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
