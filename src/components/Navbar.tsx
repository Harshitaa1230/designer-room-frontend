import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  ArrowUpRight,
  Blend,
  CaseSensitive,
  ChevronDown,
  Component,
  Layers3,
  LayoutGrid,
  Menu,
  Palette,
  Shapes,
  X,
} from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import { SignatureCtaButton } from '@/components/SignatureCtaButton'
import { useAuthStore } from '@/store/auth'
import './Navbar.css'

export const CRAFTROOM_EXPORT_EVENT = 'craftroom:open-export'

const CRAFTROOM_STUDIOS = [
  {
    id: 'color',
    label: 'Color Studio',
    description: 'Build a color system',
    to: '/craftroom',
    icon: Palette,
  },
  {
    id: 'gradient',
    label: 'Gradient Studio',
    description: 'Create and edit gradients',
    to: '/craftroom?studio=gradient',
    icon: Blend,
  },
  {
    id: 'typography',
    label: 'Typography Studio',
    description: 'Set type, scale, rhythm',
    to: '/craftroom?studio=typography',
    icon: CaseSensitive,
  },
  {
    id: 'layout',
    label: 'Layout Studio',
    description: 'Spacing, grids, layouts',
    to: '/craftroom?studio=layout',
    icon: LayoutGrid,
  },
  {
    id: 'effects',
    label: 'Effect Studio',
    description: 'Shadows, surfaces, glass',
    to: '/craftroom?studio=effects',
    icon: Layers3,
  },
  {
    id: 'components',
    label: 'Component Studio',
    description: 'Token-driven components',
    to: '/craftroom?studio=components',
    icon: Component,
  },
  {
    id: 'icons',
    label: 'Icon Studio',
    description: 'Find and export SVG icons',
    to: '/craftroom?studio=icons',
    icon: Shapes,
  },
] as const

const COMING_SOON_ITEMS = [
  { label: 'Documentation', title: 'Documentation coming soon' },
  { label: 'Community', title: 'Community coming soon' },
] as const

function scrollToHeroTop() {
  if (typeof window.scrollTo !== 'function') return
  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  } catch {
    window.scrollTo(0, 0)
  }
}

export const Navbar = () => {
  const authStatus = useAuthStore((state) => state.status)
  const location = useLocation()
  const isCraftroom = location.pathname.startsWith('/craftroom')
  const studioParam = new URLSearchParams(location.search).get('studio')
  const activeStudio = isCraftroom ? studioParam || 'color' : null
  const showExport = isCraftroom && (!studioParam || studioParam === 'color')

  const routeKey = `${location.pathname}${location.search}${location.hash}`
  const [openMenu, setOpenMenu] = useState<{ kind: 'craftroom' | 'mobile'; routeKey: string } | null>(
    null,
  )
  const craftroomOpen = openMenu?.kind === 'craftroom' && openMenu.routeKey === routeKey
  const mobileMenuOpen = openMenu?.kind === 'mobile' && openMenu.routeKey === routeKey
  const anyMenuOpen = craftroomOpen || mobileMenuOpen

  const containerRef = useRef<HTMLDivElement>(null)
  const craftroomWrapperRef = useRef<HTMLDivElement>(null)
  const craftroomTriggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const mobileToggleRef = useRef<HTMLButtonElement>(null)
  const pendingScrollTopRef = useRef(false)

  const craftroomMenuId = useId()
  const mobileMenuId = useId()

  const closeMenus = useCallback(() => {
    setOpenMenu(null)
  }, [])

  // Complete a logo-triggered scroll-to-top after navigating back to /.
  useEffect(() => {
    if (!pendingScrollTopRef.current || location.pathname !== '/') return
    pendingScrollTopRef.current = false
    const frame = window.requestAnimationFrame(scrollToHeroTop)
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname])

  // Dismiss menus on outside pointer click.
  useEffect(() => {
    if (!anyMenuOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (craftroomOpen && !craftroomWrapperRef.current?.contains(target)) {
        setOpenMenu(null)
      }
      if (mobileMenuOpen && !containerRef.current?.contains(target)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [anyMenuOpen, craftroomOpen, mobileMenuOpen])

  // Dismiss menus on Escape and restore focus to the active trigger.
  useEffect(() => {
    if (!anyMenuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (craftroomOpen) {
        setOpenMenu(null)
        craftroomTriggerRef.current?.focus()
      } else if (mobileMenuOpen) {
        setOpenMenu(null)
        mobileToggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [anyMenuOpen, craftroomOpen, mobileMenuOpen])

  const focusDropdownItem = (index: number) => {
    const links = dropdownRef.current?.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]')
    if (!links || links.length === 0) return
    const wrapped = (index + links.length) % links.length
    links[wrapped]?.focus()
  }

  const handleCraftroomTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpenMenu({ kind: 'craftroom', routeKey })
      window.requestAnimationFrame(() => focusDropdownItem(0))
    } else if (event.key === 'ArrowUp' && craftroomOpen) {
      event.preventDefault()
      focusDropdownItem(CRAFTROOM_STUDIOS.length - 1)
    }
  }

  const handleDropdownKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const links = Array.from(
      dropdownRef.current?.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]') ?? [],
    )
    if (links.length === 0) return
    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement)

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusDropdownItem(currentIndex === -1 ? 0 : currentIndex + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusDropdownItem(currentIndex === -1 ? links.length - 1 : currentIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusDropdownItem(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusDropdownItem(links.length - 1)
    }
  }

  const handleLogoClick = () => {
    closeMenus()
    if (location.pathname === '/') {
      scrollToHeroTop()
    } else {
      pendingScrollTopRef.current = true
    }
  }

  return (
    <>
      {anyMenuOpen ? (
        <div
          className="dr-navbar-backdrop"
          aria-hidden="true"
          data-testid="navbar-backdrop"
          onClick={closeMenus}
        />
      ) : null}

      <header className="dr-navbar-header fixed inset-x-0 top-0 z-40">
        <div ref={containerRef} className="dr-navbar-container">
          <nav aria-label="Primary" className="dr-navbar-bar">
            {/* LEFT SECTION: white rounded pill with logo + BETA */}
            <div className="dr-navbar-left-pill">
              <NavLink
                to="/"
                onClick={handleLogoClick}
                className="dr-navbar-logo-link max-sm:min-h-11 max-sm:min-w-11 max-sm:justify-center"
              >
                <img
                  src={logo}
                  alt="Designers Room"
                  width="1985"
                  height="347"
                  className="dr-navbar-logo invert dark:invert-0"
                />
              </NavLink>
              <span className="dr-navbar-beta">BETA</span>
            </div>

            {/* CENTER SECTION: dominant asymmetric off-white panel */}
            <div className="dr-navbar-center-panel">
              <div ref={craftroomWrapperRef} className="dr-navbar-item-wrap">
                <button
                  ref={craftroomTriggerRef}
                  type="button"
                  className="dr-navbar-link"
                  aria-expanded={craftroomOpen}
                  aria-haspopup="menu"
                  aria-controls={craftroomMenuId}
                  data-active={isCraftroom ? 'true' : undefined}
                  onClick={() =>
                    setOpenMenu((current) =>
                      current?.kind === 'craftroom' && current.routeKey === routeKey
                        ? null
                        : { kind: 'craftroom', routeKey },
                    )
                  }
                  onKeyDown={handleCraftroomTriggerKeyDown}
                >
                  {isCraftroom ? <span className="dr-navbar-link-dot" aria-hidden="true" /> : null}
                  <span>Craftroom</span>
                  <ChevronDown className="dr-navbar-chevron" strokeWidth={1.9} aria-hidden="true" />
                </button>

                {craftroomOpen ? (
                  <div
                    ref={dropdownRef}
                    id={craftroomMenuId}
                    role="menu"
                    aria-label="Craftroom studios"
                    className="dr-navbar-dropdown"
                    onKeyDown={handleDropdownKeyDown}
                  >
                    <div className="dr-navbar-dropdown-label">Craftroom Studios</div>
                    <div className="dr-navbar-dropdown-list">
                      {CRAFTROOM_STUDIOS.map((item) => {
                        const Icon = item.icon
                        const isCurrent = activeStudio === item.id
                        return (
                          <Link
                            key={item.id}
                            to={item.to}
                            role="menuitem"
                            data-active={isCurrent ? 'true' : undefined}
                            aria-current={isCurrent ? 'page' : undefined}
                            onClick={closeMenus}
                            className="dr-navbar-studio-item"
                          >
                            <span className="dr-navbar-studio-icon" aria-hidden="true">
                              <Icon size={17} strokeWidth={1.8} />
                            </span>
                            <span className="dr-navbar-studio-copy">
                              <span className="dr-navbar-studio-title">{item.label}</span>
                              <span className="dr-navbar-studio-desc">{item.description}</span>
                            </span>
                            <ArrowUpRight className="dr-navbar-studio-arrow" strokeWidth={1.8} aria-hidden="true" />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>

              {COMING_SOON_ITEMS.map((item) => (
                <div key={item.label} className="dr-navbar-item-wrap">
                  <span className="dr-navbar-center-divider" aria-hidden="true" />
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title={item.title}
                    className="dr-navbar-link dr-navbar-link--disabled"
                  >
                    <span>{item.label}</span>
                    <span className="dr-navbar-soon">Soon</span>
                  </button>
                </div>
              ))}
            </div>

            {/* RIGHT SECTION: Signature Split CTA (+ My palettes when authed / mobile menu trigger) */}
            <div className="dr-navbar-right-group">
              {authStatus === 'authed' ? (
                <Link to="/design-systems" onClick={closeMenus} className="dr-navbar-palettes-link">
                  My palettes
                </Link>
              ) : null}

              {showExport ? (
                <SignatureCtaButton
                  label="Export"
                  className="dr-navbar-cta"
                  onClick={() => window.dispatchEvent(new Event(CRAFTROOM_EXPORT_EVENT))}
                />
              ) : (
                <SignatureCtaButton
                  label="Try it now"
                  href="/login?redirect=%2Fcraftroom"
                  className="dr-navbar-cta"
                />
              )}

              <button
                ref={mobileToggleRef}
                type="button"
                className="dr-navbar-mobile-toggle"
                aria-expanded={mobileMenuOpen}
                aria-controls={mobileMenuId}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() =>
                  setOpenMenu((current) =>
                    current?.kind === 'mobile' && current.routeKey === routeKey
                      ? null
                      : { kind: 'mobile', routeKey },
                  )
                }
              >
                {mobileMenuOpen ? (
                  <X size={19} strokeWidth={1.9} aria-hidden="true" />
                ) : (
                  <Menu size={19} strokeWidth={1.9} aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          {/* Accessible compact mobile menu */}
          {mobileMenuOpen ? (
            <div
              id={mobileMenuId}
              role="region"
              aria-label="Mobile navigation"
              className="dr-navbar-mobile-panel"
            >
              <div className="dr-navbar-mobile-section-label">Craftroom</div>
              <div className="dr-navbar-mobile-group">
                {CRAFTROOM_STUDIOS.map((item) => {
                  const Icon = item.icon
                  const isCurrent = activeStudio === item.id
                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      data-active={isCurrent ? 'true' : undefined}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={closeMenus}
                      className="dr-navbar-studio-item"
                    >
                      <span className="dr-navbar-studio-icon" aria-hidden="true">
                        <Icon size={17} strokeWidth={1.8} />
                      </span>
                      <span className="dr-navbar-studio-copy">
                        <span className="dr-navbar-studio-title">{item.label}</span>
                        <span className="dr-navbar-studio-desc">{item.description}</span>
                      </span>
                      <ArrowUpRight className="dr-navbar-studio-arrow" strokeWidth={1.8} aria-hidden="true" />
                    </Link>
                  )
                })}
              </div>

              <div className="dr-navbar-mobile-divider" aria-hidden="true" />

              <div className="dr-navbar-mobile-group">
                {COMING_SOON_ITEMS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="dr-navbar-mobile-link dr-navbar-mobile-link--disabled"
                  >
                    <span>{item.label}</span>
                    <span className="dr-navbar-soon">Soon</span>
                  </button>
                ))}

                {authStatus === 'authed' ? (
                  <Link
                    to="/design-systems"
                    onClick={closeMenus}
                    className="dr-navbar-mobile-link"
                  >
                    <span>My palettes</span>
                    <ArrowUpRight size={15} strokeWidth={1.8} className="text-[var(--body-tertiary)]" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </header>
    </>
  )
}
