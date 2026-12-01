import type { CSSProperties } from 'react'
import {
  normalizeColor,
  readableTextColor,
  type GeneratedPalette,
  type PaletteConfig,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'

interface PreviewCardProps {
  palette: GeneratedPalette
  config: PaletteConfig
  mode: PreviewMode
}

interface ColorBlock {
  id: string
  name: string
  token: string
  value: string
  role: string
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PreviewCard({ palette, config, mode }: PreviewCardProps) {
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

  const selectedColors = new Map<string, ColorBlock>()
  for (const role of ['primary', 'secondary', 'accent'] as const) {
    const value = config.baseColors[role]
    if (!value) continue
    selectedColors.set(`${role}.base`, {
      id: `${role}-base`,
      name: titleCase(role),
      token: `${role}.base`,
      value: normalizeColor(value) ?? value,
      role: role.toUpperCase(),
    })
  }

  for (const [token, rawValue] of Object.entries(config.overrides)) {
    const value = normalizeColor(rawValue)
    if (!value) continue
    const [role, detail] = token.split('.')
    const isSemantic = role === 'semantic'
    const colorRole = isSemantic ? detail : role
    const shade = isSemantic ? undefined : detail !== 'base' ? detail : undefined
    const displayToken = isSemantic ? `semantic.${detail}` : token
    selectedColors.set(displayToken, {
      id: displayToken,
      name: `${titleCase(colorRole ?? 'Color')}${shade ? ` ${shade}` : ''}`,
      token: displayToken,
      value,
      role: (colorRole ?? 'color').toUpperCase(),
    })
  }
  const colorBlocks = [...selectedColors.values()]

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

  const renderBlock = (block: ColorBlock) => {
    const contrast = readableTextColor(block.value, '#ffffff', '#000000')
    const blockStyle = {
      backgroundColor: block.value,
      color: contrast,
      boxShadow: `0 10px 28px -18px color-mix(in srgb, ${block.value} 60%, transparent)`,
    } as CSSProperties

    return (
      <div
        key={block.id}
        className="design-preview-block"
        style={blockStyle}
        aria-label={`${block.token} ${block.value.toUpperCase()} ${block.role}`}
      >
        <div className="design-preview-block__id">
          <span className="design-preview-block__name">{block.name}</span>
          <span className="design-preview-block__token">{block.token}</span>
        </div>
        <div className="design-preview-block__meta">
          <span className="design-preview-block__hex">{block.value.toUpperCase()}</span>
          <span className="design-preview-block__role">{block.role}</span>
        </div>
      </div>
    )
  }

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
              <span>{colorBlocks.length} selected colors</span>
            </div>
          </header>

          <div className="design-preview-body">
            <section className="design-preview-overview" aria-label="Palette overview">
              <div className="design-preview-overview__intro">
                <h2>Brand color system</h2>
                <p>
                  The colors selected for this system, with their saved values.
                </p>
              </div>
              <dl className="design-preview-overview__meta">
                <div>
                  <dt>Palette</dt>
                  <dd>CR-{paletteId}</dd>
                </div>
                <div>
                  <dt>Selected colors</dt>
                  <dd>{colorBlocks.length}</dd>
                </div>
                <div>
                  <dt>Primary ref</dt>
                  <dd>{primary.toUpperCase()}</dd>
                </div>
              </dl>
            </section>

            <section className="design-preview-section" aria-label="Main color palette">
              <div className="design-preview-section__head">
                <h3>Core palette</h3>
                <span>{colorBlocks.length} colors</span>
              </div>
              <div className="design-preview-blocks">
                {colorBlocks.length > 0 ? colorBlocks.map(renderBlock) : <p>No colors selected yet.</p>}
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
