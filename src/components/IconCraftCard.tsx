import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './IconCraftCard.css'

const content = {
  heading: 'Icons, drawn by hand.',
  description: 'Every icon is crafted point by point, then brought to life with motion.',
  accessibleDescription: 'Animation: an icon is drawn point by point with the pen tool, filled, then animated as a micro-interaction.',
  status: ['Pen tool', 'Fill', 'Motion'] as const,
  previewTag: 'Micro-interaction',
  icons: [
    {
      key: 'bell', label: 'Bell · Notification', purpose: 'Rings when something new arrives',
      paths: ['M30 70 V46 C30 32 38 24 50 24 C62 24 70 32 70 46 V70 L78 78 H22 Z', 'M43 84 C45 91 55 91 57 84', 'M50 24 V17'],
      anchors: [[30, 70], [30, 46], [50, 24], [70, 46], [70, 70], [78, 78], [22, 78]],
    },
    {
      key: 'cart', label: 'Cart · Add to cart', purpose: 'Confirms an item was added',
      paths: ['M14 22 H28 L38 62 H74 L82 34 H31', 'M44 71 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0', 'M70 71 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0'],
      anchors: [[14, 22], [28, 22], [38, 62], [74, 62], [82, 34]],
    },
    {
      key: 'heart', label: 'Heart · Like', purpose: 'Gives instant feedback on a like',
      paths: ['M50 82 C20 60 12 40 22 28 C32 16 46 20 50 32 C54 20 68 16 78 28 C88 40 80 60 50 82 Z'],
      anchors: [[50, 82], [22, 28], [50, 32], [78, 28]],
    },
  ],
}

const stages = [3000, 2000, 4000, 2000]
const cycle = stages.reduce((sum, duration) => sum + duration, 0)
type Icon = typeof content.icons[number]

function getTimeline(elapsed: number) {
  let rest = elapsed % cycle
  const iconIndex = Math.floor(elapsed / cycle) % content.icons.length
  for (let stage = 0; stage < stages.length; stage += 1) {
    if (rest < stages[stage]) return { iconIndex, stage, time: rest }
    rest -= stages[stage]
  }
  return { iconIndex, stage: 0, time: 0 }
}

function getCursor(icon: Icon, time: number) {
  if (time < 300) return { x: 500, y: 250 }
  const progress = Math.min(0.999, (time - 300) / 2400)
  const index = Math.min(icon.anchors.length - 1, Math.floor(progress * icon.anchors.length))
  const next = Math.min(index + 1, icon.anchors.length - 1)
  const t = Math.max(0, Math.min(1, progress * icon.anchors.length - index))
  const eased = t * t * (3 - 2 * t)
  if (time >= 3000) return { x: 300, y: 235 }
  const [x1, y1] = icon.anchors[index]
  const [x2, y2] = icon.anchors[next]
  return { x: 48 + (x1 + (x2 - x1) * eased) * 1.42, y: 52 + (y1 + (y2 - y1) * eased) * 1.42 }
}

function IconDrawing({ icon, progress = 1, filled = false, className = '' }: { icon: Icon; progress?: number; filled?: boolean; className?: string }) {
  const pathProgress = (index: number) => Math.max(0, Math.min(1, progress * icon.paths.length - index))
  return <svg className={`icon-craft__svg ${className}`} viewBox="0 0 100 100" fill="none" aria-hidden="true">
    {icon.paths.map((path, index) => {
      const amount = pathProgress(index)
      const closed = /Z\s*$/i.test(path)
      return <path key={`${icon.key}-${index}`} d={path} pathLength="1" stroke="var(--c500)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - amount} fill={filled && closed ? 'var(--c100)' : 'none'} className={filled && closed ? 'is-filled' : undefined} />
    })}
  </svg>
}

function PenCursor() {
  return <svg className="icon-craft__cursor" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 1.5v16l4.2-4.4 3.1 6.2 3-1.5-3.1-6.2h6.1L2 1.5Z" fill="#14171F" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
}

export function IconCraftCard() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [elapsed, setElapsed] = useState(0)
  const [inView, setInView] = useState(() => typeof window === 'undefined' || !('IntersectionObserver' in window))
  const [hovered, setHovered] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible')
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const node = rootRef.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const visibilityChange = () => setTabVisible(document.visibilityState === 'visible')
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const motionChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    document.addEventListener('visibilitychange', visibilityChange)
    media.addEventListener('change', motionChange)
    return () => {
      document.removeEventListener('visibilitychange', visibilityChange)
      media.removeEventListener('change', motionChange)
    }
  }, [])

  useEffect(() => {
    if (!inView || hovered || !tabVisible || reducedMotion) return
    const timer = window.setInterval(() => setElapsed((time) => (time + 50) % (cycle * content.icons.length)), 50)
    return () => window.clearInterval(timer)
  }, [inView, hovered, tabVisible, reducedMotion])

  const timeline = reducedMotion ? { iconIndex: 0, stage: 3, time: 0 } : getTimeline(elapsed)
  const icon = content.icons[timeline.iconIndex]
  const stageName = ['draw', 'fill', 'motion', 'label'][timeline.stage]
  const cursor = timeline.stage === 1 ? { x: 300, y: 235 } : getCursor(icon, timeline.time)
  const overallProgress = timeline.stage === 0 ? Math.min(1, timeline.time / 2700) : 1
  const anchorIndex = Math.min(icon.anchors.length - 1, Math.max(0, Math.floor(overallProgress * icon.anchors.length)))
  const [anchorX, anchorY] = icon.anchors[anchorIndex]
  const stageStyle = {
    '--cursor-x': cursor.x,
    '--cursor-y': cursor.y,
    '--motion-progress': `${timeline.stage === 2 ? (timeline.time / stages[2]) * 100 : 0}%`,
    '--fill-progress': timeline.stage === 1 ? Math.max(0, Math.min(1, (timeline.time - 200) / 500)) : timeline.stage >= 2 || reducedMotion ? 1 : 0,
    '--fill-opacity': `${(timeline.stage === 1 ? Math.max(0, Math.min(1, (timeline.time - 200) / 500)) : timeline.stage >= 2 || reducedMotion ? 1 : 0) * 0.55}`,
    '--fill-clip': `${(1 - (timeline.stage === 1 ? Math.max(0, Math.min(1, (timeline.time - 200) / 500)) : timeline.stage >= 2 || reducedMotion ? 1 : 0)) * 100}%`,
    '--scene-opacity': timeline.stage === 3 && timeline.time >= 1400 ? Math.max(0, 1 - (timeline.time - 1400) / 500) : 1,
  } as CSSProperties
  const status = reducedMotion ? icon.label : timeline.stage < 3 ? content.status[timeline.stage] : icon.label
  const showPreview = reducedMotion || timeline.stage > 0
  const showCopies = reducedMotion || (timeline.stage === 1 && timeline.time >= 900) || timeline.stage >= 2

  return <article className="platform-highlight-card icon-craft__card" aria-labelledby="icon-craft-heading">
    <div className="icon-craft__heading">
      <h3 id="icon-craft-heading">{content.heading}</h3>
      <p>{content.description}</p>
    </div>
    <p className="icon-craft__sr-only">{content.accessibleDescription}</p>
    <div className="icon-craft__stage-wrap" ref={rootRef} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
      <div className={`icon-craft__stage${hovered || !tabVisible || !inView ? ' is-paused' : ''}${reducedMotion ? ' is-static' : ''}`} data-stage={stageName} data-icon={icon.key} style={stageStyle} aria-hidden="true">
        <div className="icon-craft__artboard">
          <div className="icon-craft__pixel-grid" />
          <div className="icon-craft__keyline" />
          <IconDrawing icon={icon} progress={reducedMotion || timeline.stage > 0 ? 1 : overallProgress} filled={timeline.stage >= 1 || reducedMotion} className="icon-craft__art-icon" />
          {timeline.stage === 0 && !reducedMotion && <>
            <i className="icon-craft__anchor" style={{ left: `calc(var(--u) * ${48 + anchorX * 1.42})`, top: `calc(var(--u) * ${52 + anchorY * 1.42})` }} />
            <span className="icon-craft__handles" style={{ left: `calc(var(--u) * ${48 + anchorX * 1.42})`, top: `calc(var(--u) * ${52 + anchorY * 1.42})` }}><i /><i /></span>
          </>}
        </div>
        <div className="icon-craft__status"><i />{status}</div>
        <div className="icon-craft__preview-panel">
          <div className={`icon-craft__preview-tile${showPreview ? ' is-visible' : ''}`}>
            {showPreview && <>
              <IconDrawing icon={icon} filled className={`icon-craft__preview-icon icon-craft__motion-${icon.key}`} />
              <i className="icon-craft__badge" />
              <i className="icon-craft__cart-item" />
              <span className="icon-craft__heart-burst">✦</span>
            </>}
          </div>
          <div className={`icon-craft__copies${showCopies ? ' is-visible' : ''}`}>
            {[24, 32, 48].map((size) => <span key={size} style={{ width: `calc(var(--u) * ${size})`, height: `calc(var(--u) * ${size})` }}><IconDrawing icon={icon} filled /></span>)}
          </div>
        </div>
        <div className={`icon-craft__timeline${timeline.stage === 3 || reducedMotion ? ' is-hidden' : ''}`}>
          <div className="icon-craft__track"><i className="icon-craft__playhead" /><i className="icon-craft__keyframe" /><i className="icon-craft__keyframe" /><i className="icon-craft__keyframe" /></div>
          <div className="icon-craft__time-labels"><span>0s</span><span>0.5s</span><span>1s</span></div>
        </div>
        <div className={`icon-craft__caption${timeline.stage === 3 || reducedMotion ? ' is-visible' : ''}`}>
          <p>{icon.purpose}</p><span>{content.previewTag}</span>
        </div>
        {!reducedMotion && timeline.stage < 2 && <PenCursor />}
      </div>
    </div>
  </article>
}
