import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CraftroomSideNav } from './CraftroomSideNav'

describe('CraftroomSideNav', () => {
  it('shows Color Studio and Gradient Studio and selects the chosen editor', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="color" onSelect={onSelect} />)

    expect(screen.getByRole('button', { name: 'Color Studio' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Gradient Studio' }))

    expect(onSelect).toHaveBeenCalledWith('gradient')
  })

  it('offers Icon Studio in the Craftroom navigation', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="icons" onSelect={onSelect} />)
    expect(screen.getByRole('button', { name: 'Icon Studio' })).toHaveAttribute('aria-current', 'page')
  })

  it('groups studios into foundation, appearance, and assets sections', () => {
    render(<CraftroomSideNav activeStudio="color" onSelect={vi.fn()} />)

    const foundation = screen.getByRole('region', { name: 'FOUNDATION' })
    expect(within(foundation).getByRole('button', { name: 'Color Studio' })).toBeInTheDocument()
    expect(within(foundation).getByRole('button', { name: 'Gradient Studio' })).toBeInTheDocument()
    expect(within(foundation).getByRole('button', { name: 'Typography Studio' })).toBeInTheDocument()
    expect(within(foundation).getByRole('button', { name: 'Layout Studio' })).toBeInTheDocument()

    const appearance = screen.getByRole('region', { name: 'APPEARANCE' })
    expect(within(appearance).getByRole('button', { name: 'Effect Studio' })).toBeInTheDocument()
    expect(within(appearance).getByRole('button', { name: 'Component Studio' })).toBeInTheDocument()

    const assets = screen.getByRole('region', { name: 'ASSETS' })
    expect(within(assets).getByRole('button', { name: 'Icon Studio' })).toBeInTheDocument()
  })

  it('collapses and expands the sidebar while keeping navigation available', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="color" onSelect={onSelect} />)

    const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
    fireEvent.click(collapse)

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Layout Studio' }))
    expect(onSelect).toHaveBeenCalledWith('layout')
  })
})
