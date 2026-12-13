import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { Navbar } from '@/components/Navbar'
import { useAuthStore } from '@/store/auth'

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  )

describe('Navbar', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
  })

  it('shows the brand and a single Try It Now CTA through sign-in to the craftroom', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: /designers room/i })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /try it now/i })).toHaveAttribute(
      'href',
      '/login?redirect=%2Fcraftroom',
    )
  })

  it('does not offer guests a separate Login link', () => {
    renderNavbar()

    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
  })

  it('shows signed-in users a link to their palettes instead of Login', () => {
    useAuthStore.getState().setAuthed('token', {
      id: 'user-1',
      email: 'user@example.com',
      name: 'User',
      role: 'USER',
      createdAt: new Date().toISOString(),
    })

    renderNavbar()

    expect(screen.getByRole('link', { name: 'My palettes' })).toHaveAttribute(
      'href',
      '/design-systems',
    )
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
  })

  it('no longer renders the old nav options', () => {
    renderNavbar()

    expect(screen.queryByRole('link', { name: 'Craftroom' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Gradient Studio' })).not.toBeInTheDocument()
  })
})
