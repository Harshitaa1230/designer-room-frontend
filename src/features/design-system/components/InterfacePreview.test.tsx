import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { generatePalette } from '@dr/color-engine'
import type { PaletteConfig } from '@dr/color-engine'
import { InterfacePreview } from './InterfacePreview'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#e74c3c', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

describe('InterfacePreview diagnostics', () => {
  const palettes = { light: generatePalette(config, 0, 'light'), dark: generatePalette(config, 0, 'dark') }

  it('shows shared contrast checks and semantic distinction results for both themes', () => {
    render(<InterfacePreview palettes={palettes} />)

    expect(screen.getByRole('region', { name: 'light interface preview' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'dark interface preview' })).toBeInTheDocument()
    expect(screen.getAllByLabelText('Contrast checks for rendered component pairs')).toHaveLength(2)
    expect(screen.getAllByText('Secondary text / canvas')).toHaveLength(2)
    expect(screen.getAllByText('Secondary button label / secondary button')).toHaveLength(2)
    expect(screen.getAllByText(/not applicable \(inactive\)/)).toHaveLength(2)
    expect(screen.queryByText('text.primary')).not.toBeInTheDocument()
  })

  it('renders engine-generated CVD colors instead of applying local display matrices', () => {
    render(<InterfacePreview palettes={palettes} />)
    const before = (screen.getAllByRole('button', { name: 'Save changes' })[0] as HTMLButtonElement).style.background
    fireEvent.change(screen.getByLabelText('Preview color space'), { target: { value: 'p3' } })
    fireEvent.change(screen.getByLabelText('Color vision simulation'), { target: { value: 'protan' } })
    expect((screen.getByLabelText('Preview color space') as HTMLSelectElement).value).toBe('srgb')

    const after = (screen.getAllByRole('button', { name: 'Save changes' })[0] as HTMLButtonElement).style.background
    expect(after).not.toBe(before)
    expect(screen.getByText(/indicative, not a compliance guarantee/)).toBeInTheDocument()
  })

  it('identifies the affected theme in color-vision warnings', () => {
    const similarConfig: PaletteConfig = {
      ...config,
      overrides: Object.fromEntries((['success', 'warning', 'error', 'info'] as const).map((name) => [`semantic.${name}.base`, '#808080'])),
    }
    render(<InterfacePreview palettes={{ light: generatePalette(similarConfig, 0, 'light'), dark: generatePalette(similarConfig, 0, 'dark') }} />)
    fireEvent.change(screen.getByLabelText('Color vision simulation'), { target: { value: 'protan' } })
    expect(screen.getByText(/light semantic.success/)).toBeInTheDocument()
    expect(screen.getByText(/dark semantic.success/)).toBeInTheDocument()
  })

  it('previews independent P3 theme colors without mutating either generated palette', () => {
    const before = structuredClone(palettes)
    render(<InterfacePreview palettes={palettes} />)
    fireEvent.change(screen.getByLabelText('Preview color space'), { target: { value: 'p3' } })
    const button = screen.getAllByRole('button', { name: 'Save changes' })[0] as HTMLButtonElement
    expect(button.style.background).toMatch(/^color\(display-p3 /)
    const disabledRow = screen.getAllByText('Disabled button / inactive control')[0].parentElement
    expect(disabledRow?.querySelector('[title]')?.getAttribute('title')).toContain('roles.neutral.700')
    expect(palettes).toEqual(before)
  })

  it('does not label legacy palettes as Display P3', () => {
    const legacyConfig = { ...config, engineVersion: 1 as const }
    const legacy = { light: generatePalette(legacyConfig, 0, 'light'), dark: generatePalette(legacyConfig, 0, 'dark') }
    render(<InterfacePreview palettes={legacy} />)
    expect(screen.getByRole('option', { name: 'Display P3' })).toBeDisabled()
    expect(screen.getByText(/unavailable for this legacy palette/)).toBeInTheDocument()
  })
})
