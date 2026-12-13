import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CraftroomSideNav } from './CraftroomSideNav'

describe('CraftroomSideNav', () => {
  it('shows Color Studio and Gradient Studio and selects the chosen editor', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="color" onSelect={onSelect} />)

    expect(screen.getByRole('button', { name: 'Color Studio' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Gradient Studio' }))

    expect(onSelect).toHaveBeenCalledWith('gradient')
  })

  it('offers Icon Studio in the Craftroom navigation', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="icons" onSelect={onSelect} />)
    expect(screen.getByRole('button', { name: 'Icon Studio' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('groups studios into foundation, appearance, and assets sections', () => {
    render(<CraftroomSideNav activeStudio="color" onSelect={vi.fn()} />)

    const foundation = screen.getByRole('region', { name: 'FOUNDATIONS' })
    expect(within(foundation).getByRole('button', { name: 'Color Studio' })).toBeInTheDocument()
    expect(within(foundation).getByRole('button', { name: 'Gradient Studio' })).toBeInTheDocument()
    expect(
      within(foundation).getByRole('button', { name: 'Typography Studio' }),
    ).toBeInTheDocument()
    expect(within(foundation).getByRole('button', { name: 'Layout Studio' })).toBeInTheDocument()

    const appearance = screen.getByRole('region', { name: 'APPEARANCE' })
    expect(within(appearance).getByRole('button', { name: 'Effect Studio' })).toBeInTheDocument()
    expect(within(appearance).getByRole('button', { name: 'Component Studio' })).toBeInTheDocument()

    const assets = screen.getByRole('region', { name: 'ASSETS' })
    expect(within(assets).getByRole('button', { name: 'Icon Studio' })).toBeInTheDocument()
  })

  it('marks only the selected studio as current', () => {
    const studios = [
      'color',
      'gradient',
      'typography',
      'layout',
      'effects',
      'components',
      'icons',
    ] as const
    for (const current of studios) {
      const { unmount } = render(<CraftroomSideNav activeStudio={current} onSelect={vi.fn()} />)
      const buttons = screen
        .getAllByRole('button')
        .filter((button) => button.getAttribute('data-studio'))
      const active = buttons.filter((button) => button.getAttribute('aria-current') === 'page')
      expect(active).toHaveLength(1)
      expect(active[0]).toHaveAttribute('data-studio', current)
      expect(active[0]).toHaveClass('is-active')
      expect(buttons.filter((button) => button.classList.contains('is-active'))).toHaveLength(1)
      unmount()
    }
  })

  it('collapses and expands the sidebar while keeping navigation available', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="color" onSelect={onSelect} />)

    const sidebar = screen.getByRole('complementary')
    expect(sidebar).not.toHaveClass('is-collapsed')

    const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    expect(collapse).toHaveAttribute('aria-controls', 'craftroom-studios-nav')
    expect(collapse).toHaveAttribute('title', 'Collapse sidebar')
    fireEvent.click(collapse)

    const expand = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    expect(sidebar).toHaveClass('is-collapsed')
    expect(screen.getByRole('button', { name: 'Layout Studio' })).toHaveAttribute(
      'title',
      'Layout Studio',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Layout Studio' }))
    expect(onSelect).toHaveBeenCalledWith('layout')

    fireEvent.click(expand)
    expect(sidebar).not.toHaveClass('is-collapsed')
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })
})
