import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import arrow from '@/assets/icon/arrow.svg'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth'

export const CRAFTROOM_EXPORT_EVENT = 'craftroom:open-export'

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const authStatus = useAuthStore((state) => state.status)
  const location = useLocation()
  const isCraftroom = location.pathname.startsWith('/craftroom')
  const studio = new URLSearchParams(location.search).get('studio')
  const showExport = isCraftroom && (!studio || studio === 'color')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-30 bg-black/[0.18] backdrop-blur-[12px] light:bg-[#f2f0eb]/75 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        scrolled ? 'pt-3' : 'pt-0',
      )}
    >
      <nav
        className={cn(
          'mx-auto flex items-center justify-between border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[max-width,border-radius]',
          'border-white/10',
          scrolled
            ? cn(
                'max-w-4xl rounded-full px-4 py-2 sm:px-5 sm:py-2.5 shadow-lg',
                'bg-white/[0.08]',
                'light:bg-white/80 light:shadow-black/10',
              )
            : cn(
                'max-w-full rounded-none border-x-transparent border-t-transparent py-3 px-4 sm:py-3.5 sm:px-0 shadow-none',
                'bg-white/[0.06]',
                'light:bg-white/60 light:border-black/5',
              ),
        )}
      >
        {/* Brand */}
        <div className={cn('flex shrink-0 items-center gap-[10px]', !scrolled && 'sm:pl-12 md:pl-8 lg:pl-16')}>
          <NavLink to="/" className="flex shrink-0 items-center transition-opacity hover:opacity-90">
            <img src={logo} alt="Designers Room" width="1985" height="347" className="h-7 w-auto shrink-0 sm:h-12 md:h-8 lg:h-8.5 dark:invert-0 light:invert" />
          </NavLink>
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-medium tracking-widest text-[#fffaee] select-none sm:px-2 sm:text-[10px] light:border-zinc-300 light:bg-white/70 light:text-zinc-600">
            BETA
          </span>
        </div>

        {/* CTA */}
        <div className={cn('flex shrink-0 items-center gap-2', !scrolled && 'sm:pr-12 md:pr-8 lg:pr-16')}>
          {authStatus === 'guest' ? (
            <Link
              to="/login"
              className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-[13px] font-medium text-[#fffaee]/85 transition-colors hover:bg-white/10 hover:text-[#fffaee] light:border-zinc-300 light:text-zinc-700 light:hover:bg-black/5 light:hover:text-zinc-900 sm:text-sm"
            >
              Log in
            </Link>
          ) : authStatus === 'authed' ? (
            <Link
              to="/design-systems"
              className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-[13px] font-medium text-[#fffaee]/85 transition-colors hover:bg-white/10 hover:text-[#fffaee] light:border-zinc-300 light:text-zinc-700 light:hover:bg-black/5 light:hover:text-zinc-900 sm:text-sm"
            >
              My palettes
            </Link>
          ) : null}
          {showExport ? (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(CRAFTROOM_EXPORT_EVENT))}
              className="btn-3d btn-3d--nav inline-flex items-center gap-2 px-4 py-2.5 text-[13px] sm:px-5 sm:text-sm"
            >
              Export
              <img src={arrow} alt="" aria-hidden="true" className="invert" />
            </button>
          ) : (
            <Link
              to="/craftroom"
              className="btn-3d btn-3d--nav inline-flex items-center gap-2 px-4 py-2.5 text-[13px] sm:px-5 sm:text-sm"
            >
              Try It Now
              <img src={arrow} alt="" aria-hidden="true" className="invert" />
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
