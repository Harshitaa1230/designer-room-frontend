import { render, screen } from '@testing-library/react'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { describe, expect, it } from 'vitest'
import { PreviewCard } from './PreviewCard'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#ff6a00', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

const palette = generatePalette(config)

describe('PreviewCard', () => {
  it('renders five color cards and groups the semantic colors together', () => {
    const { container } = render(
      <PreviewCard config={config} palette={palette} name="Untitled palette" selected={{ role: 'primary', shade: 600 }} mode="light" />,
    )

    expect(container.querySelectorAll('.design-preview-swatch')).toHaveLength(5)
    expect(screen.getByLabelText('Live color system preview')).toBeInTheDocument()
    expect(screen.getByLabelText(`Primary: ${palette.primary[600].toUpperCase()}`)).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(`Secondary: ${palette.secondary[500].toUpperCase()}`)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Semantic:/)).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Primary')).toBeInTheDocument()
    expect(screen.getByText('Secondary')).toBeInTheDocument()
    expect(screen.getByText('Accent')).toBeInTheDocument()
    expect(screen.getByText('Neutral')).toBeInTheDocument()
    expect(screen.getByText('Semantic')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Color system' })).not.toBeInTheDocument()
    expect(screen.queryByText('Palette')).not.toBeInTheDocument()
    expect(screen.queryByText('Active')).not.toBeInTheDocument()
    expect(screen.queryByText('Value')).not.toBeInTheDocument()
  })

  it('updates and highlights the inspected color', () => {
    const { rerender } = render(
      <PreviewCard config={config} palette={palette} name="Untitled palette" selected={{ role: 'primary', shade: 600 }} mode="light" />,
    )

    rerender(<PreviewCard config={config} palette={palette} name="Untitled palette" selected={{ role: 'accent', shade: 200 }} mode="light" />)

    expect(screen.getByLabelText(`Primary: ${config.baseColors.primary.toUpperCase()}`)).not.toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(`Accent: ${palette.accent[200].toUpperCase()}`)).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(/^Semantic:/)).not.toHaveAttribute('aria-current', 'true')
  })
})
