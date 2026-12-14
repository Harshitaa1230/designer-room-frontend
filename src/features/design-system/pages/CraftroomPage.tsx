import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { CraftroomSideNav, type CraftroomStudio } from '@/features/design-system/components/CraftroomSideNav'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { useAuthStore } from '@/store/auth'
import './CraftroomTheme.css'

const Builder = lazy(() => import('@/features/design-system/pages/Builder').then((module) => ({ default: module.Builder })))

export function CraftroomPage() {
  const pageRef = useRef<HTMLDivElement>(null)
  const authStatus = useAuthStore((state) => state.status)

  useEffect(() => {
    const previousTheme = document.body.dataset.craftroomTheme
    document.body.dataset.craftroomTheme = 'light'
    return () => {
      if (previousTheme === undefined) delete document.body.dataset.craftroomTheme
      else document.body.dataset.craftroomTheme = previousTheme
    }
  }, [])

  // Guests start from the Designers Room default palette at shade 50.
  useEffect(() => {
    if (authStatus === 'guest') {
      usePaletteStore.getState().resetToGuestDefault()
    }
  }, [authStatus])

  // The shared navbar is fixed and its height changes with the breakpoint and
  // scroll state, so publish the measured height for the shell's top padding.
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>('header.fixed')
    const page = pageRef.current
    if (!header || !page) return
    const update = () => {
      const height = Math.ceil(header.getBoundingClientRect().height)
      page.style.setProperty('--craftroom-header-height', `${height}px`)
    }
    update()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(header)
    window.addEventListener('resize', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const [searchParams, setSearchParams] = useSearchParams()
  const activeStudio: CraftroomStudio = searchParams.get('studio') === 'gradient'
    ? 'gradient'
    : searchParams.get('studio') === 'typography'
      ? 'typography'
      : searchParams.get('studio') === 'layout'
        ? 'layout'
        : searchParams.get('studio') === 'effects'
          ? 'effects'
          : searchParams.get('studio') === 'components'
            ? 'components'
            : searchParams.get('studio') === 'icons'
              ? 'icons'
              : 'color'

  const selectStudio = useCallback((studio: CraftroomStudio) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (studio === 'color') next.delete('studio')
      else next.set('studio', studio)
      return next
    }, { replace: true })
  }, [setSearchParams])

  return (
    <div ref={pageRef} className="craftroom-page light flex h-dvh min-h-0 flex-col overflow-hidden bg-[var(--neutral-background)] text-[var(--heading-primary)]">
      <Navbar />
      <div className="craftroom-shell flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <CraftroomSideNav activeStudio={activeStudio} onSelect={selectStudio} />
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          {activeStudio === 'color' ? (
            <Suspense fallback={<div className="flex h-full items-center justify-center bg-[var(--neutral-white)] text-sm text-[var(--body-secondary)]">Opening studio…</div>}>
              <Builder embedded />
            </Suspense>
          ) : (
            <div className="flex h-full min-h-0 w-full items-center justify-center bg-[var(--neutral-white)] px-6 text-center" role="status">
              <p className="text-sm font-medium tracking-[0.01em] text-[var(--body-secondary)]">Developer is on caffeine</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
