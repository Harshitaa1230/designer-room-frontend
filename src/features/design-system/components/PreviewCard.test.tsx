import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { describe, expect, it, vi } from 'vitest'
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
      <PreviewCard
        config={config}
        palette={palette}
        name="Untitled palette"
        selected={{ role: 'primary', shade: 600 }}
        mode="light"
        onSelect={vi.fn()}
        onOpenGradient={vi.fn()}
      />,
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
    expect(screen.getByText('PRIMARY.600')).toBeInTheDocument()
    expect(screen.getByText('SECONDARY.500')).toBeInTheDocument()
    expect(screen.queryByText(/\.BASE$/)).not.toBeInTheDocument()
    expect(screen.getAllByTitle('Contrast of text on this color. AA >= 4.5, AAA >= 7.')).toHaveLength(5)
    expect(screen.queryByRole('heading', { name: 'Color system' })).not.toBeInTheDocument()
    expect(screen.queryByText('Palette')).not.toBeInTheDocument()
    expect(screen.queryByText('Active')).not.toBeInTheDocument()
    expect(screen.queryByText('Value')).not.toBeInTheDocument()
  })

  it('updates and highlights the inspected color', () => {
    const { rerender } = render(
      <PreviewCard
        config={config}
        palette={palette}
        name="Untitled palette"
        selected={{ role: 'primary', shade: 600 }}
        mode="light"
        onSelect={vi.fn()}
        onOpenGradient={vi.fn()}
      />,
    )

    rerender(
      <PreviewCard
        config={config}
        palette={palette}
        name="Untitled palette"
        selected={{ role: 'accent', shade: 200 }}
        mode="light"
        onSelect={vi.fn()}
        onOpenGradient={vi.fn()}
      />,
    )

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

  it('selects tokens and semantic colors and opens the gradient editor', () => {
    const onSelect = vi.fn()
    const onOpenGradient = vi.fn()
    render(
      <PreviewCard
        config={config}
        palette={palette}
        name="Untitled palette"
        selected={{ role: 'primary', shade: 600 }}
        mode="light"
        onSelect={onSelect}
        onOpenGradient={onOpenGradient}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Select secondary token' }))
    expect(onSelect).toHaveBeenCalledWith({ role: 'secondary', shade: 500 })

    fireEvent.click(screen.getByRole('button', { name: 'Select warning semantic color' }))
    expect(onSelect).toHaveBeenCalledWith({ role: 'semantic.warning' })

    fireEvent.click(screen.getByRole('button', { name: 'Expand gradient' }))
    expect(onOpenGradient).toHaveBeenCalledTimes(1)
  })

  it('shows every semantic value and copies individual tokens', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(
      <PreviewCard
        config={config}
        palette={palette}
        name="Untitled palette"
        selected={{ role: 'primary', shade: 600 }}
        mode="light"
        onSelect={vi.fn()}
        onOpenGradient={vi.fn()}
      />,
    )

    const semantic = screen.getByLabelText(/^Semantic:/)

    expect(within(semantic).getByText('Success')).toBeInTheDocument()
    expect(within(semantic).getByText('Warning')).toBeInTheDocument()
    expect(within(semantic).getByText('Error')).toBeInTheDocument()
    expect(within(semantic).getByText('Info')).toBeInTheDocument()
    expect(within(semantic).getByText(palette.semantic.success.toUpperCase())).toBeInTheDocument()
    expect(within(semantic).getByText(palette.semantic.warning.toUpperCase())).toBeInTheDocument()
    expect(within(semantic).getByText(palette.semantic.error.toUpperCase())).toBeInTheDocument()
    expect(within(semantic).getByText(palette.semantic.info.toUpperCase())).toBeInTheDocument()

    fireEvent.click(within(semantic).getByRole('button', { name: `Copy ${palette.semantic.warning.toUpperCase()}` }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(palette.semantic.warning.toUpperCase()))
    expect(within(semantic).getByRole('button', { name: `Copied ${palette.semantic.warning.toUpperCase()}` })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: `Copy ${palette.primary[600].toUpperCase()}` }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(palette.primary[600].toUpperCase()))
    expect(screen.getByRole('button', { name: `Copied ${palette.primary[600].toUpperCase()}` })).toBeInTheDocument()
  })
})
