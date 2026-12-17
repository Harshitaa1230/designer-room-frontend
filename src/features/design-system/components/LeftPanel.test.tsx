import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/features/design-system/api/mcp', () => ({
  createMcpToken: vi.fn(),
  listMcpOAuthGrants: vi.fn(),
  listMcpTokens: vi.fn(),
  revokeMcpOAuthGrant: vi.fn(),
  revokeMcpToken: vi.fn(),
}))

import { useAuthStore } from '@/store/auth'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { LeftPanel } from './LeftPanel'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#ff0000', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

function renderPanel(showMcpConnect = false) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <LeftPanel
          config={config}
          palette={generatePalette(config)}
          selected={{ role: 'primary', shade: 600 }}
          readOnly={false}
          onBaseColorChange={vi.fn()}
          onHarmonyChange={vi.fn()}
          onRoleColorChange={vi.fn()}
          onOverrideChange={vi.fn()}
          onSelect={vi.fn()}
          showMcpConnect={showMcpConnect}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LeftPanel harmony control', () => {
  beforeEach(() => {
    usePaletteStore.getState().resetToNew()
  })

  it('shows the active style and sends the chosen style to the editor', () => {
    const onHarmonyChange = vi.fn()
    render(
      <LeftPanel
        config={config}
        palette={generatePalette(config)}
        selected={{ role: 'primary', shade: 600 }}
        readOnly={false}
        onBaseColorChange={vi.fn()}
        onHarmonyChange={onHarmonyChange}
        onRoleColorChange={vi.fn()}
        onOverrideChange={vi.fn()}
        onSelect={vi.fn()}
      />,
    )

    const trigger = screen.getByRole('combobox', { name: 'Harmony style' })
    expect(trigger).toHaveTextContent('Analogous')

    fireEvent.click(trigger)
    fireEvent.click(screen.getByText('Triadic'))

    expect(onHarmonyChange).toHaveBeenCalledWith('triadic')
  })

  it('edits only the primary color in Automatic mode and lists generated colors', () => {
    const onBaseColorChange = vi.fn()
    const onSelect = vi.fn()
    const palette = generatePalette(config)
    render(
      <LeftPanel
        config={config}
        palette={palette}
        selected={{ role: 'primary', shade: 600 }}
        readOnly={false}
        onBaseColorChange={onBaseColorChange}
        onHarmonyChange={vi.fn()}
        onRoleColorChange={vi.fn()}
        onOverrideChange={vi.fn()}
        onSelect={onSelect}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Primary color' })).toBeInTheDocument()
    expect(screen.getByLabelText('Primary color HEX value')).toHaveValue('#ff0000')
    expect(screen.getByRole('heading', { name: 'Generated colors' })).toBeInTheDocument()
    for (const label of ['Secondary', 'Accent', 'Neutral', 'Success', 'Warning', 'Error', 'Info']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /Generate palette/ })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Primary color HEX value'), { target: { value: '#00ff00' } })
    expect(onBaseColorChange).toHaveBeenCalledWith('#00ff00')

    const configBeforeShadeClick = usePaletteStore.getState().config
    fireEvent.click(screen.getByRole('button', { name: /Select primary 600/ }))
    expect(onSelect).toHaveBeenCalledWith({ role: 'primary', shade: 600 })
    expect(usePaletteStore.getState().config).toBe(configBeforeShadeClick)
  })

  it.each([
    ['Analogous', 'analogous'],
    ['Complementary', 'complementary'],
    ['Triadic', 'triadic'],
    ['Split complementary', 'split-complementary'],
    ['Tetradic', 'tetradic'],
    ['Monochromatic', 'monochrome'],
  ] as const)('selects %s and regenerates from the persisted mode', (label, mode) => {
    render(
      <LeftPanel
        config={usePaletteStore.getState().config}
        palette={generatePalette(usePaletteStore.getState().config)}
        selected={{ role: 'primary', shade: 600 }}
        readOnly={false}
        onBaseColorChange={vi.fn()}
        onHarmonyChange={(nextMode) => usePaletteStore.getState().setAutomaticHarmonyMode(nextMode)}
        onRoleColorChange={vi.fn()}
        onOverrideChange={vi.fn()}
        onSelect={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('combobox', { name: 'Harmony style' }))
    fireEvent.click(screen.getByRole('option', { name: new RegExp(label) }))

    const savedConfig = usePaletteStore.getState().config
    expect(savedConfig.harmonyMode).toBe(mode)
    const generated = generatePalette(savedConfig)
    const analogous = generatePalette({ ...savedConfig, harmonyMode: 'analogous' })
    if (mode !== 'analogous') {
      expect([generated.secondary[500], generated.accent[500]]).not.toEqual([
        analogous.secondary[500],
        analogous.accent[500],
      ])
    }
    for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
      for (const shade of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const) {
        expect(generated[role][shade]).toMatch(/^#[0-9a-f]{6}$/i)
      }
    }
  })
})

describe('LeftPanel MCP disclosure', () => {
  beforeEach(() => {
    useAuthStore.setState({ status: 'guest', accessToken: null, user: null })
  })

  it('collapses and expands the MCP card', () => {
    renderPanel(true)

    const toggle = screen.getByRole('button', { name: 'Integrations' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Copy MCP endpoint' })).toBeInTheDocument()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Copy MCP endpoint' })).not.toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Copy MCP endpoint' })).toBeInTheDocument()
  })
})
