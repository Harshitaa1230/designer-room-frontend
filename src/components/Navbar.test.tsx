import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CRAFTROOM_EXPORT_EVENT, Navbar } from '@/components/Navbar'
import { useAuthStore } from '@/store/auth'

const renderNavbar = (initialEntry = '/') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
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

  it('no longer renders the old nav options or Platform link', () => {
    renderNavbar()

    expect(screen.queryByRole('link', { name: 'Craftroom' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Gradient Studio' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Platform' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /studios/i })).not.toBeInTheDocument()
  })

  it('renders Craftroom dropdown trigger and disabled Documentation and Community Soon items', () => {
    renderNavbar()

    expect(screen.getByRole('button', { name: /craftroom/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    const docsButton = screen.getByRole('button', { name: /documentation/i })
    expect(docsButton).toBeDisabled()
    expect(docsButton).toHaveAttribute('aria-disabled', 'true')

    const communityButton = screen.getByRole('button', { name: /community/i })
    expect(communityButton).toBeDisabled()
    expect(communityButton).toHaveAttribute('aria-disabled', 'true')
  })

  it('opens the Craftroom dropdown with all seven studios, renders the blurred backdrop, and closes on Escape or outside click', async () => {
    const user = userEvent.setup()
    renderNavbar('/craftroom?studio=icons')

    expect(screen.queryByTestId('navbar-backdrop')).not.toBeInTheDocument()

    const craftroomButton = screen.getByRole('button', { name: /craftroom/i })
    await user.click(craftroomButton)

    expect(craftroomButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('navbar-backdrop')).toBeInTheDocument()

    const menu = screen.getByRole('menu', { name: /craftroom studios/i })
    const items = within(menu).getAllByRole('menuitem')
    expect(items).toHaveLength(7)

    expect(within(menu).getByRole('menuitem', { name: /color studio/i })).toHaveAttribute(
      'href',
      '/craftroom',
    )
    expect(within(menu).getByRole('menuitem', { name: /gradient studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=gradient',
    )
    expect(within(menu).getByRole('menuitem', { name: /typography studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=typography',
    )
    expect(within(menu).getByRole('menuitem', { name: /layout studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=layout',
    )
    expect(within(menu).getByRole('menuitem', { name: /effect studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=effects',
    )
    expect(within(menu).getByRole('menuitem', { name: /component studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=components',
    )
    expect(within(menu).getByRole('menuitem', { name: /icon studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=icons',
    )
    expect(within(menu).getByRole('menuitem', { name: /icon studio/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu', { name: /craftroom studios/i })).not.toBeInTheDocument()
    expect(screen.queryByTestId('navbar-backdrop')).not.toBeInTheDocument()
    expect(craftroomButton).toHaveFocus()

    await user.click(craftroomButton)
    expect(screen.getByRole('menu', { name: /craftroom studios/i })).toBeInTheDocument()
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu', { name: /craftroom studios/i })).not.toBeInTheDocument()
  })

  it('scrolls to the top of the hero section when clicking the logo', async () => {
    const user = userEvent.setup()
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    renderNavbar('/')
    await user.click(screen.getByRole('link', { name: /designers room/i }))

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    scrollToSpy.mockRestore()
  })

  it('shows the Export Signature CTA on the Color Studio route and dispatches the export event', async () => {
    const user = userEvent.setup()
    const onExport = vi.fn()
    window.addEventListener(CRAFTROOM_EXPORT_EVENT, onExport)

    renderNavbar('/craftroom')

    const exportButton = screen.getByRole('button', { name: /export/i })
    await user.click(exportButton)

    expect(onExport).toHaveBeenCalledTimes(1)
    window.removeEventListener(CRAFTROOM_EXPORT_EVENT, onExport)
  })

  it('toggles an accessible compact mobile menu with all seven studios, documentation, and community', async () => {
    const user = userEvent.setup()
    renderNavbar()

    const toggle = screen.getByRole('button', { name: /open navigation menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('navbar-backdrop')).toBeInTheDocument()

    const mobileRegion = screen.getByRole('region', { name: /mobile navigation/i })
    expect(within(mobileRegion).getByRole('link', { name: /color studio/i })).toHaveAttribute(
      'href',
      '/craftroom',
    )
    expect(within(mobileRegion).getByRole('link', { name: /gradient studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=gradient',
    )
    expect(within(mobileRegion).getByRole('link', { name: /typography studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=typography',
    )
    expect(within(mobileRegion).getByRole('link', { name: /layout studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=layout',
    )
    expect(within(mobileRegion).getByRole('link', { name: /effect studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=effects',
    )
    expect(within(mobileRegion).getByRole('link', { name: /component studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=components',
    )
    expect(within(mobileRegion).getByRole('link', { name: /icon studio/i })).toHaveAttribute(
      'href',
      '/craftroom?studio=icons',
    )
    expect(within(mobileRegion).getByRole('button', { name: /documentation/i })).toBeDisabled()
    expect(within(mobileRegion).getByRole('button', { name: /community/i })).toBeDisabled()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: /mobile navigation/i })).not.toBeInTheDocument()
    expect(screen.queryByTestId('navbar-backdrop')).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
  })
})
