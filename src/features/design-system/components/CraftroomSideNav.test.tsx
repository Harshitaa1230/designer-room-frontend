import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CraftroomSideNav } from './CraftroomSideNav'

describe('CraftroomSideNav', () => {
  it('shows Color Studio and Gradient Studio and selects the chosen editor', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="color" onSelect={onSelect} />)

    expect(screen.getByRole('button', { name: /Color Studio/ })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: /Gradient Studio/ }))

    expect(onSelect).toHaveBeenCalledWith('gradient')
  })

  it('offers Icon Studio in the Craftroom navigation', () => {
    const onSelect = vi.fn()
    render(<CraftroomSideNav activeStudio="icons" onSelect={onSelect} />)
    expect(screen.getByRole('button', { name: /Icon Studio/ })).toHaveAttribute('aria-current', 'page')
  })
})
