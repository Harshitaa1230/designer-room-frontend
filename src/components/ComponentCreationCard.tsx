import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './ComponentCreationCard.css'

const content = {
  heading: 'Components, built live.',
  description: 'Buttons, cards and inputs, designed once and reused everywhere.',
  accessibleDescription: 'Animation: a button is drawn, styled, shown in hover, pressed and disabled states, then turned into a card component.',
  status: {
    frame: 'Frame',
    default: 'Button · Default',
    hover: 'Button · Hover',
    pressed: 'Button · Pressed',
    disabled: 'Button · Disabled',
    card: 'Card',
  },
  inspector: { radius: 'Radius', fill: 'Fill', size: 'Size', emptyFill: '—', emptySize: '0 × 0', buttonSize: '200 × 56' },
  buttonLabel: 'Get started',
  cardTitle: 'Starter plan',
  props: ['variant: primary', 'size: md'],
  componentTag: 'Card',
}

const stageNames = ['frame', 'style', 'variants', 'card'] as const
const stageDurations = [2000, 2000, 2000, 3000]
const loopDuration = 9000
const variants = [
  { key: 'default', label: content.status.default, fill: '#FF5A00' },
  { key: 'hover', label: content.status.hover, fill: '#FF8533' },
  { key: 'pressed', label: content.status.pressed, fill: '#D94C00' },
  { key: 'disabled', label: content.status.disabled, fill: '#E5E5E5' },
] as const

function stageAt(time: number) {
  let remaining = time
  for (let index = 0; index < stageDurations.length; index += 1) {
    if (remaining < stageDurations[index]) return { index, elapsed: remaining }
    remaining -= stageDurations[index]
  }
  return { index: 0, elapsed: 0 }
}

function easeInOut(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function cursorPosition(stage: number, elapsed: number) {
  if (stage === 0) {
    if (elapsed < 200) return { x: 480, y: 230 }
    if (elapsed < 800) {
      const progress = easeInOut((elapsed - 200) / 600)
      return { x: 480 + (160 - 480) * progress, y: 230 + (97 - 230) * progress }
    }
    if (elapsed < 1700) {
      const progress = easeInOut((elapsed - 800) / 900)
      return { x: 160 + 200 * progress, y: 97 + 56 * progress }
    }
    return { x: 360, y: 153 }
  }
  if (stage === 1) {
    if (elapsed < 600) {
      const progress = easeInOut(elapsed / 600)
      return { x: 360 + (174 - 360) * progress, y: 153 + (111 - 153) * progress }
    }
    if (elapsed < 1200) {
      const progress = easeInOut((elapsed - 600) / 600)
      return { x: 174 + 20 * progress, y: 111 + 20 * progress }
    }
    return { x: 194, y: 131 }
  }
  if (stage === 2) {
    if (elapsed < 150) return { x: 194 + 66 * easeInOut(elapsed / 150), y: 131 - 6 * easeInOut(elapsed / 150) }
    if (elapsed < 1500) return { x: 260, y: 125 }
    const progress = easeInOut((elapsed - 1500) / 200)
    return { x: 260 + (440 - 260) * progress, y: 125 + (215 - 125) * progress }
  }
  return { x: 440, y: 215 }
}

function Cursor() {
  return <svg className="component-ghost-cursor" viewBox="0 0 18 22" aria-hidden="true">
    <path d="M2 1.5v16l4.2-4.4 3.1 6.2 3-1.5-3.1-6.2h6.1L2 1.5Z" fill="#14171F" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
}

function Sparkle() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="m12 2 2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2Z" fill="#fff"/><path d="m19 2 .8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8L19 2Z" fill="#fff"/></svg>
}

export function ComponentCreationCard() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [elapsed, setElapsed] = useState(0)
  const [inView, setInView] = useState(() => typeof window === 'undefined' || !('IntersectionObserver' in window))
  const [hovered, setHovered] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible')
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const node = stageRef.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onVisibilityChange = () => setTabVisible(document.visibilityState === 'visible')
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotionChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    document.addEventListener('visibilitychange', onVisibilityChange)
    media.addEventListener('change', onMotionChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      media.removeEventListener('change', onMotionChange)
    }
  }, [])

  useEffect(() => {
    if (!inView || hovered || !tabVisible || reducedMotion) return
    const timer = window.setInterval(() => setElapsed((time) => (time + 50) % loopDuration), 50)
    return () => window.clearInterval(timer)
  }, [inView, hovered, tabVisible, reducedMotion])

  const timeline = reducedMotion ? { index: 3, elapsed: 0 } : stageAt(elapsed)
  const stage = stageNames[timeline.index]
  const variantIndex = Math.min(3, Math.floor(timeline.elapsed / 500))
  const variant = variants[variantIndex]
  const status = stage === 'frame'
    ? content.status.frame
    : stage === 'style'
      ? timeline.elapsed >= 1800 ? content.status.default : content.status.frame
      : stage === 'variants'
        ? variant.label
        : content.status.card
  const radius = stage === 'frame' ? 0 : stage === 'style' ? Math.round(14 * Math.min(1, timeline.elapsed / 600)) : 14
  const fill = stage === 'variants'
    ? variant.fill
    : stage === 'style' && timeline.elapsed >= 900
      ? '#FF5A00'
      : stage === 'card'
        ? '#FF5A00'
        : content.inspector.emptyFill
  const size = stage === 'frame' && timeline.elapsed < 800 ? content.inspector.emptySize : content.inspector.buttonSize
  const cursor = reducedMotion ? { x: 0, y: 0 } : cursorPosition(timeline.index, timeline.elapsed)
  const style = {
    '--c100': '#FFE1CC', '--c400': '#FF8533', '--c500': '#FF5A00', '--c600': '#D94C00',
    '--ink': '#14171F', '--muted': '#8A8A8A', '--ok': '#2FBF71',
    '--cursor-x': cursor.x, '--cursor-y': cursor.y,
  } as CSSProperties

  return <article className="platform-highlight-card platform-highlight-card--component" aria-labelledby="component-creation-heading">
    <div className="component-creation__heading">
      <h3 id="component-creation-heading">{content.heading}</h3>
      <p>{content.description}</p>
    </div>
    <p className="component-creation__sr-only">{content.accessibleDescription}</p>
    <div className="component-creation__stage-wrap" onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
      <div
        className={`component-stage${hovered || !tabVisible || !inView ? ' is-paused' : ''}${reducedMotion ? ' is-static' : ''}`}
        data-stage={stage}
        data-variant={variant.key}
        ref={stageRef}
        style={style}
        aria-hidden="true"
      >
        <div className="component-stage__content">
          <div className="component-status"><i /><span>{status}</span></div>
          <div className="component-inspector">
            <div><span>{content.inspector.radius}</span><b>{radius}</b></div>
            <div><span>{content.inspector.fill}</span><b><i style={{ background: fill.startsWith('#') ? fill : '#eee' }} />{fill}</b></div>
            <div><span>{content.inspector.size}</span><b>{size}</b></div>
          </div>

          {stage === 'frame' && <div className="component-frame-scene">
            <div className="component-empty-frame" />
            <div className="component-shape component-shape--draw" />
            <div className="component-size-pill">{content.inspector.buttonSize}</div>
            <div className="component-handles"><i /><i /><i /><i /></div>
          </div>}

          {stage === 'style' && <div className="component-style-scene">
            <div className="component-shape component-shape--style">
              <span>{content.buttonLabel}</span>
            </div>
            <div className="component-handles"><i /><i /><i /><i /></div>
            <div className="component-radius-handle" />
          </div>}

          {stage === 'variants' && <div className="component-variants-scene">
            <div className="component-shape component-shape--variant"><span>{content.buttonLabel}</span><i className="component-ripple" /></div>
          </div>}

          {stage === 'card' && <div className="component-card-scene">
            <div className={`component-shape component-shape--morph${reducedMotion ? ' is-card' : ''}`}>
              <span className="component-morph-label">{content.buttonLabel}</span>
              <div className="component-card-content">
                <div className="component-card-image"><Sparkle /></div>
                <b>{content.cardTitle}</b>
                <i className="component-card-line component-card-line--long" />
                <i className="component-card-line component-card-line--short" />
                <span className="component-card-button">{content.buttonLabel}</span>
              </div>
            </div>
            <svg className="component-prop-connector" viewBox="0 0 24 74" aria-hidden="true"><path d="M0 16h10v42h14" /></svg>
            <div className="component-props"><span>{content.props[0]}</span><span>{content.props[1]}</span></div>
            <div className="component-tag"><i />{content.componentTag}</div>
          </div>}

          {!reducedMotion && <Cursor />}
        </div>
      </div>
    </div>
  </article>
}
