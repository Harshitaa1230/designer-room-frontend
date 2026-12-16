import { useEffect, useRef } from 'react'
import './ScreenBottomFade.css'

/**
 * A screen-level veil that progressively softens content toward the bottom of
 * the viewport. It is decorative only: all underlying content stays in the
 * DOM, focusable and selectable. The veil eases out as a page footer arrives.
 */
export function ScreenBottomFade() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const veil = ref.current
    if (!veil) return

    let frame = 0

    const update = () => {
      frame = 0
      const footer = document.querySelector('footer')
      if (!footer) {
        veil.style.opacity = '1'
        return
      }

      // Fade across the height of the veil: fully visible while the footer is
      // still below the viewport, fully off once it covers the fade zone.
      const distanceIntoView = window.innerHeight - footer.getBoundingClientRect().top
      const veilHeight = Math.max(veil.getBoundingClientRect().height, 1)
      const progress = Math.min(1, Math.max(0, distanceIntoView / veilHeight))
      veil.style.opacity = String(1 - progress)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    // Footers mount lazily on route changes, so watch for them as well as scroll.
    const observer = new MutationObserver((records) => {
      if (
        records.some((record) =>
          [...record.addedNodes, ...record.removedNodes].some(
            (node) => node instanceof Element && (node.tagName === 'FOOTER' || node.querySelector('footer')),
          ),
        )
      ) {
        schedule()
      }
    })

    update()
    observer.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={ref} className="screen-bottom-fade" aria-hidden="true" />
}
