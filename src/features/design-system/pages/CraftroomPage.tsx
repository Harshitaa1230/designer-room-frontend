import { lazy, Suspense, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { CraftroomSideNav, type CraftroomStudio } from '@/features/design-system/components/CraftroomSideNav'

const Builder = lazy(() => import('@/features/design-system/pages/Builder').then((module) => ({ default: module.Builder })))

export function CraftroomPage() {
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
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[var(--neutral-background)] text-white">
      <Navbar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-[60px] sm:pt-[76px] md:pt-[68px] lg:flex-row">
        <CraftroomSideNav activeStudio={activeStudio} onSelect={selectStudio} />
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          {activeStudio === 'color' ? (
            <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-white/65">Opening studio…</div>}>
              <Builder embedded />
            </Suspense>
          ) : (
            <div className="flex h-full min-h-0 w-full items-center justify-center bg-[var(--neutral-deep-black)] px-6 text-center" role="status">
              <p className="text-sm font-medium tracking-[0.01em] text-[var(--heading-primary)]">Developer is on caffeine</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
