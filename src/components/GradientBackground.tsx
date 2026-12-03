import { useEffect, useRef } from 'react'

import { NeatGradient } from '@firecms/neat'

import { gradientConfig } from '@/lib/gradientConfig'

// TODO: license NEAT or swap to custom gradient — without a licenseKey the
// unlicensed build draws a watermark on the canvas (not bypassed on purpose).
export const GradientBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let gradient: NeatGradient | null = null
    let disposed = false
    let idleTimer: number | null = null
    let paused = false
    let baseSpeed = gradientConfig.speed ?? 4

    // Pause the WebGL animation while the page is scrolling, then resume once
    // scrolling settles. The shader runs every frame while animating; freezing
    // it for the ~200ms of a scroll keeps the scroll at compositor speed and is
    // visually invisible on an ambient background. Setting speed to 0 lets the
    // library park its render loop instead of drawing identical frames.
    const handleScroll = () => {
      if (!gradient) return
      if (!paused) {
        paused = true
        gradient.speed = 0
      }
      if (idleTimer !== null) window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        idleTimer = null
        if (!gradient || disposed) return
        paused = false
        // Do not seek yOffset to scrollY on resume: the canvas scrolls with the
        // hero, and jumping the pattern by the scrolled distance would visibly
        // snap when the animation restarts.
        gradient.speed = baseSpeed
      }, 180)
    }

    // Defer creation by a tick so StrictMode's throwaway first mount in dev is
    // torn down before any WebGL instance exists. The library's destroy() does
    // not guard already-queued IntersectionObserver/ResizeObserver callbacks,
    // which can otherwise restart a destroyed render loop and spam WebGL
    // "deleted object" errors.
    const startTimer = window.setTimeout(() => {
      if (disposed) return

      // Render a single static frame when the user prefers reduced motion.
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      baseSpeed = reducedMotion ? 0 : (gradientConfig.speed ?? 4)

      gradient = new NeatGradient({
        ref: canvas,
        ...gradientConfig,
        speed: baseSpeed,
        // Render at the screen's pixel ratio (capped at 2×) so the shader stays
        // crisp on HiDPI displays. Scroll smoothness comes from parking the
        // render loop during scroll, not from downscaling the canvas.
        renderScale: Math.min(window.devicePixelRatio || 1, 2),
      })

      // NOTE: the library already pauses its rAF loop via an internal
      // IntersectionObserver when the canvas is offscreen or the tab is hidden.
      window.addEventListener('scroll', handleScroll, { passive: true })
    }, 0)

    return () => {
      disposed = true
      window.clearTimeout(startTimer)
      if (idleTimer !== null) window.clearTimeout(idleTimer)
      window.removeEventListener('scroll', handleScroll)
      gradient?.destroy()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      id="gradient"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ width: '100%', height: '100%' }}
    />
  )
}
