import { lazy, Suspense, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { CraftroomSideNav, type CraftroomStudio } from '@/features/design-system/components/CraftroomSideNav'

const Builder = lazy(() => import('@/features/design-system/pages/Builder').then((module) => ({ default: module.Builder })))
const GradientStudioPage = lazy(() => import('@/features/gradient/pages/GradientStudioPage').then((module) => ({ default: module.GradientStudioPage })))
const TypographyStudioPage = lazy(() => import('@/features/typography/pages/TypographyStudioPage').then((module) => ({ default: module.TypographyStudioPage })))
const LayoutStudioPage = lazy(() => import('@/features/layout/pages/LayoutStudioPage').then((module) => ({ default: module.LayoutStudioPage })))
const EffectStudioPage = lazy(() => import('@/features/effects/pages/EffectStudioPage').then((module) => ({ default: module.EffectStudioPage })))
const ComponentStudioPage = lazy(() => import('@/features/components/pages/ComponentStudioPage').then((module) => ({ default: module.ComponentStudioPage })))
const IconStudioPage = lazy(() => import('@/features/icons/pages/IconStudioPage').then((module) => ({ default: module.IconStudioPage })))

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
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#080808] text-white">
      <Navbar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-[60px] sm:pt-[76px] md:pt-[68px] lg:flex-row">
        <CraftroomSideNav activeStudio={activeStudio} onSelect={selectStudio} />
        <div className="min-h-0 min-w-0 flex-1">
          <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-white/45">Opening studio…</div>}>
            {activeStudio === 'gradient'
              ? <GradientStudioPage embedded />
              : activeStudio === 'typography'
                ? <TypographyStudioPage embedded />
                : activeStudio === 'layout'
                  ? <LayoutStudioPage embedded />
                  : activeStudio === 'effects'
                    ? <EffectStudioPage embedded />
                    : activeStudio === 'components'
                      ? <ComponentStudioPage embedded />
                      : activeStudio === 'icons'
                        ? <IconStudioPage embedded />
                        : <Builder embedded />}
          </Suspense>
        </div>
      </div>
    </div>
  )
}
