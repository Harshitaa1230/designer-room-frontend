import type { CSSProperties } from 'react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  readableTextColor,
  type ColorSelection,
  type GeneratedPalette,
  type Shade,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'

interface PreviewCardProps {
  palette: GeneratedPalette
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

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PreviewCard({ palette, selected, mode }: PreviewCardProps) {
  const isDark = mode === 'dark'
  const light = palette.neutral[50]
  const dark = palette.neutral[950]
  const background = isDark ? dark : light
  const surface = isDark ? palette.neutral[900] : palette.neutral[100]
  const text = readableTextColor(background, light, dark)
  const surfaceText = readableTextColor(surface, light, dark)
  const muted = isDark ? palette.neutral[400] : palette.neutral[600]
  const border = isDark ? palette.neutral[800] : palette.neutral[200]
  const primary = palette.primary[500]
  const paletteId = primary.replace('#', '').toUpperCase().slice(0, 6)

  const swatches: PreviewSwatch[] = [
    ...SCALE_ROLES.map((role) => {
      const shade = (selected.role === role ? selected.shade : undefined) ?? (500 as Shade)
      return {
        id: role,
        label: titleCase(role),
        token: `${role}.${shade}`,
        value: palette[role][shade],
        active: selected.role === role,
      }
    }),
    ...SEMANTIC_NAMES.map((name) => {
      const role = `semantic.${name}` as const
      return {
        id: role,
        label: titleCase(name),
        token: role,
        value: palette.semantic[name],
        active: selected.role === role,
      }
    }),
  ]

  const activeSwatch = swatches.find((swatch) => swatch.active) ?? swatches[0]

  const frameStyle = {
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
          <header className="design-preview-header" style={{ color: surfaceText }}>
            <div className="design-preview-identity">
              <span className="design-preview-identity__mark" style={{ backgroundColor: primary }} aria-hidden="true" />
              <span className="design-preview-identity__name">Designers Room</span>
              <span className="design-preview-identity__divider" aria-hidden="true" />
              <span className="design-preview-identity__product">Color Studio</span>
            </div>
            <div className="design-preview-header__meta">
              <span>{isDark ? 'Dark preview' : 'Light preview'}</span>
              <span aria-hidden="true">·</span>
              <span>{swatches.length} colors</span>
            </div>
          </header>

          <div className="design-preview-body">
            <section className="design-preview-overview" aria-label="Palette overview">
              <div className="design-preview-overview__intro">
                <h2>Color system</h2>
                <p>Every color type has its own rectangle. Selecting a shade updates and highlights its rectangle.</p>
              </div>
              <dl className="design-preview-overview__meta">
                <div>
                  <dt>Palette</dt>
                  <dd>CR-{paletteId}</dd>
                </div>
                <div>
                  <dt>Active</dt>
                  <dd>{activeSwatch?.token ?? '—'}</dd>
                </div>
                <div>
                  <dt>Value</dt>
                  <dd>{activeSwatch?.value.toUpperCase() ?? '—'}</dd>
                </div>
              </dl>
            </section>

            <section className="design-preview-section" aria-label="Color rectangles">
              <div className="design-preview-section__head">
                <h3>Color rectangles</h3>
                <span>{activeSwatch?.token}</span>
              </div>
              <div className="design-preview-swatches">
                {swatches.map((swatch) => {
                  const swatchStyle = {
                    backgroundColor: swatch.value,
                    color: readableTextColor(swatch.value, '#ffffff', '#000000'),
                  } as CSSProperties

                  return (
                    <div
                      key={swatch.id}
                      className={`design-preview-swatch ${swatch.active ? 'is-active' : ''}`}
                      style={swatchStyle}
                      aria-label={`${swatch.token} ${swatch.value.toUpperCase()}`}
                      aria-current={swatch.active ? 'true' : undefined}
                    >
                      <div className="design-preview-swatch__id">
                        <span className="design-preview-swatch__label">{swatch.label}</span>
                        <span className="design-preview-swatch__token">{swatch.token}</span>
                      </div>
                      <span className="design-preview-swatch__hex design-mono">{swatch.value.toUpperCase()}</span>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          <footer className="design-preview-footer">
            <span>Designers Room · Color Studio</span>
            <span>CR-{paletteId} · Generated palette</span>
          </footer>
        </article>
      </div>
    </div>
  )
}
