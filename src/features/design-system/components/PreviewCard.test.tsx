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
  it('renders one rectangle per color type', () => {
    const { container } = render(
      <PreviewCard palette={palette} selected={{ role: 'primary', shade: 600 }} mode="light" />,
    )

    expect(container.querySelectorAll('.design-preview-swatch')).toHaveLength(8)
    expect(screen.getByLabelText('Live color system preview')).toBeInTheDocument()
    expect(screen.getByLabelText(`primary.600 ${palette.primary[600].toUpperCase()}`)).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(`secondary.500 ${palette.secondary[500].toUpperCase()}`)).toBeInTheDocument()
    expect(screen.getByLabelText(`semantic.success ${palette.semantic.success.toUpperCase()}`)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Color system' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Every color type has its own rectangle/)).not.toBeInTheDocument()
    expect(screen.queryByText('Palette')).not.toBeInTheDocument()
    expect(screen.queryByText('Active')).not.toBeInTheDocument()
    expect(screen.queryByText('Value')).not.toBeInTheDocument()
  })

  it('updates and highlights only the selected color type', () => {
    const { rerender } = render(
      <PreviewCard palette={palette} selected={{ role: 'primary', shade: 600 }} mode="light" />,
    )

    rerender(<PreviewCard palette={palette} selected={{ role: 'accent', shade: 200 }} mode="light" />)

    expect(screen.getByLabelText(`primary.500 ${palette.primary[500].toUpperCase()}`)).not.toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(`accent.200 ${palette.accent[200].toUpperCase()}`)).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText(`semantic.error ${palette.semantic.error.toUpperCase()}`)).toBeInTheDocument()
  })
})
