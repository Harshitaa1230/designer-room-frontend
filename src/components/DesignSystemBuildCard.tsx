import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import './DesignSystemBuildCard.css'

const content = {
  heading: 'Your design system, built end to end.',
  description: 'Color, type, spacing and components, defined once and ready to ship as code.',
  accessibleDescription: 'Animation: a design system is built step by step, color, typography, spacing, components, then exported as code.',
  tabs: ['Color system', 'Type scale', 'Spacing', 'Components', 'Export'],
  steps: ['Color', 'Type', 'Spacing', 'Assemble', 'Export'],
  chips: ['System tokens', 'Developer-ready', 'Consistent across screens', 'Ready for AI handoff'],
  colors: ['#FFF3EB', '#FFE1CC', '#FFC399', '#FFA466', '#FF8533', '#FF5A00', '#D94C00', '#B33F00', '#8C3100', '#662400'],
  colorSteps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'],
  colorPreview: {
    title: 'Palette preview',
    eyebrow: 'DESIGNERS ROOM',
    action: 'Explore',
    token: 'Brand / Primary',
    hex: '#FF5A00',
    scaleLabel: 'ORANGE · 10 STEPS',
    rolesLabel: 'Semantic roles',
    contrast: 'AA 4.8:1',
  },
  roles: [
    { label: 'Surface', index: 0, order: 0 },
    { label: 'Primary', index: 5, order: 1 },
    { label: 'Hover', index: 6, order: 2 },
    { label: 'Text', index: 9, order: 3 },
  ],
  typeRows: [
    { sample: 'Design faster', size: '40 / 48', className: 'h1' },
    { sample: 'Build with a system', size: '28 / 36', className: 'h2' },
    { sample: 'Reusable components', size: '20 / 28', className: 'h3' },
    { sample: 'Consistent across every screen', size: '14 / 22', className: 'body' },
    { sample: 'Helper text', size: '11 / 16', className: 'caption' },
  ],
  typeSample: 'Aa',
  typeLabels: ['Sora · Heading', 'Manrope · Heading'],
  typePreview: {
    eyebrow: 'STUDIO NOTES · 01',
    sora: 'Make room for good ideas.',
    manrope: 'Make room for good ideas.',
    description: 'A considered type scale brings clarity to every screen.',
    specimenLabel: 'DISPLAY / 48',
    bodyLabel: 'BODY / 16',
  },
  spacing: [4, 8, 16, 24, 40],
  componentTags: ['color.primary', 'type.h1', 'radius.md', 'space.16', 'color.focus'],
  code: [
    ':root {',
    '  --color-primary: #FF5A00;',
    '  --font-heading: "Sora";',
    '  --space-4: 16px;',
    '  --radius-md: 12px;',
    '}',
  ],
  exported: 'Exported ✓',
  assemble: {
    signUp: 'Sign up',
    title: 'Ship your design system',
    primaryAction: 'Get started',
    secondaryAction: 'Explore',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
  },
}

const stageDurations = [3000, 3000, 3000, 4000, 3000]
const loopDuration = stageDurations.reduce((sum, duration) => sum + duration, 0)
const accentPalettes = {
  orange: {
    '--c50': '#FFF3EB', '--c100': '#FFE1CC', '--c200': '#FFC399', '--c300': '#FFA466', '--c400': '#FF8533',
    '--c500': '#FF5A00', '--c600': '#D94C00', '--c700': '#B33F00', '--c800': '#8C3100', '--c900': '#662400',
    '--ink': '#14171F', '--muted': '#8A8A8A', '--ok': '#2FBF71',
  },
} as const

type StageMachine = { elapsed: number; stage: number; outgoingStage: number | null }
type DesignSystemBuildCardProps = { accent?: keyof typeof accentPalettes }

function stageAt(elapsed: number) {
  let remaining = elapsed % loopDuration
  for (let stage = 0; stage < stageDurations.length; stage += 1) {
    if (remaining < stageDurations[stage]) return stage
    remaining -= stageDurations[stage]
  }
  return 0
}

function CheckMark() {
  return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.2 2.8 2.7 6.2-6.3" /></svg>
}

function CodeLine({ line, index }: { line: string; index: number }) {
  const style = { animationDelay: `${400 + index * 110}ms` }
  const property = line.match(/^(\s*)(--[^:]+)(:)(.*?)(;?)$/)
  if (!property) return <code style={style}>{line}{'\n'}</code>
  return <code style={style}><span className="ds-code-punctuation">{property[1]}</span><span className="ds-code-property">{property[2]}{property[3]}</span><span className="ds-code-value">{property[4]}</span><span className="ds-code-punctuation">{property[5]}</span>{'\n'}</code>
}

function MiniInterface({ exportMode = false }: { exportMode?: boolean }) {
  return <div className={`ds-mini-ui${exportMode ? ' ds-mini-ui--export' : ''}`}>
    <div className="ds-mini-nav" data-part="0">
      <span className="ds-mini-logo" />
      <i /><i /><i />
      <b>{content.assemble.signUp}</b><small>{content.componentTags[0]}</small>
    </div>
    <div className="ds-mini-hero" data-part="1">
      <h3>{content.assemble.title}</h3>
      <i /><i />
      <small>{content.componentTags[1]}</small>
    </div>
    <div className="ds-mini-actions" data-part="2">
      <span>{content.assemble.primaryAction}</span><span>{content.assemble.secondaryAction}</span>
      <small>{content.componentTags[2]}</small>
    </div>
    <div className="ds-mini-cards" data-part="3">
      <article><i /><b /><span /><span /></article><article><i /><b /><span /><span /></article>
      <small>{content.componentTags[3]}</small>
    </div>
    <div className="ds-mini-input" data-part="4">{content.assemble.emailLabel}<span>{content.assemble.emailPlaceholder}</span><small>{content.componentTags[4]}</small></div>
  </div>
}

function ColorScene() {
  return <div className="ds-color-scene">
    <div className="ds-base-swatch" />
    <div className="ds-color-specimen">
      <div className="ds-color-specimen__header"><span>{content.colorPreview.title}</span><i>↗</i></div>
      <div className="ds-color-specimen__surface">
        <div className="ds-color-specimen__brand"><i />{content.colorPreview.eyebrow}</div>
        <strong>Make it yours.</strong>
        <div className="ds-color-specimen__lines"><i /><i /></div>
        <span className="ds-color-specimen__button">{content.colorPreview.action}<b>→</b></span>
      </div>
      <div className="ds-color-specimen__token"><span>{content.colorPreview.token}</span><b>{content.colorPreview.hex}</b></div>
    </div>
    <div className="ds-palette-heading"><div><strong>Orange</strong><span>{content.colorPreview.scaleLabel}</span></div><i>10 tones</i></div>
    <div className="ds-swatch-row">
      {content.colors.map((color, index) => <div className="ds-color-step" key={color} style={{ '--step-color': color, '--step-index': index } as CSSProperties} />)}
    </div>
    <div className="ds-color-step-labels">{content.colorSteps.map((step) => <span key={step}>{step}</span>)}</div>
    <div className="ds-role-heading">{content.colorPreview.rolesLabel}<span>4 mapped</span></div>
    <div className="ds-role-row">
      {content.roles.map((role) => <span className="ds-role" key={role.label} style={{ '--role-index': role.index, '--role-order': role.order } as CSSProperties}>{role.label}<i /></span>)}
    </div>
    <div className="ds-aa-badge"><CheckMark /> {content.colorPreview.contrast}</div>
    <div className="ds-color-bar" />
  </div>
}

function TypeScene() {
  return <div className="ds-type-scene">
    <div className="ds-type-tile">
      <div className="ds-type-tile__top"><span className="ds-type-tile__mark">DR</span><span>{content.typePreview.eyebrow}</span><i>↗</i></div>
      <div className="ds-type-tile__display"><span className="ds-aa-sora">{content.typeSample}</span><span className="ds-aa-manrope">{content.typeSample}</span></div>
      <div className="ds-type-tile__copy">
        <small className="ds-type-tile__sora-label">{content.typeLabels[0]} · {content.typePreview.specimenLabel}</small>
        <small className="ds-type-tile__manrope-label">{content.typeLabels[1]} · {content.typePreview.specimenLabel}</small>
        <strong className="ds-type-tile__sora-title">{content.typePreview.sora}</strong>
        <strong className="ds-type-tile__manrope-title">{content.typePreview.manrope}</strong>
        <p>{content.typePreview.description}</p>
      </div>
      <div className="ds-type-tile__footer"><span>{content.typePreview.bodyLabel}</span><span>Aa&nbsp; Bb&nbsp; Cc</span></div>
    </div>
    <div className="ds-type-ladder">
      {content.typeRows.map((row, index) => <div className={`ds-type-row ds-type-row--${row.className}`} key={row.sample} style={{ '--row-index': index } as CSSProperties}>
        <span>{row.sample}</span><small>{row.size}</small><i />
      </div>)}
    </div>
  </div>
}

function SpacingScene() {
  return <div className="ds-spacing-scene">
    <div className="ds-spacing-grid" />
    <div className="ds-spacing-baseline" />
    <div className="ds-spacing-items">
      {content.spacing.map((value, index) => <div className="ds-space-item" key={value} style={{ '--space-index': index, '--space-size': value } as CSSProperties}>
        <div className="ds-dimension"><svg viewBox="0 0 64 8" aria-hidden="true"><path d="M1 7V1H63V7" /></svg><span>{value}px</span></div>
        <div className="ds-space-block" />
        <b>{value}</b>
      </div>)}
    </div>
    <div className="ds-space-token">space-5 = 40px</div>
  </div>
}

function ExportScene() {
  return <div className="ds-export-scene">
    <MiniInterface exportMode />
    <div className="ds-code-panel">
      <pre>{content.code.map((line, index) => <CodeLine line={line} index={index} key={line} />)}<i /></pre>
      <div className="ds-exported">{content.exported}</div>
    </div>
  </div>
}

function StageScene({ stage }: { stage: number }) {
  if (stage === 0) return <ColorScene />
  if (stage === 1) return <TypeScene />
  if (stage === 2) return <SpacingScene />
  if (stage === 3) return <MiniInterface />
  return <ExportScene />
}

export function DesignSystemBuildCard({ accent = 'orange' }: DesignSystemBuildCardProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible')
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [machine, setMachine] = useState<StageMachine>({ elapsed: 0, stage: 0, outgoingStage: null })
  const stage = reducedMotion ? 3 : machine.stage
  const progress = reducedMotion ? 0.75 : (machine.elapsed % loopDuration) / loopDuration
  const variables = useMemo(() => accentPalettes[accent], [accent])

  useEffect(() => {
    if (!stageRef.current) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(stageRef.current)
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
    const timer = window.setInterval(() => {
      setMachine((previous) => {
        const nextElapsed = (previous.elapsed + 50) % loopDuration
        const nextStage = stageAt(nextElapsed)
        if (nextStage !== previous.stage) {
          return { elapsed: nextElapsed, stage: nextStage, outgoingStage: previous.stage }
        }
        return { ...previous, elapsed: nextElapsed }
      })
    }, 50)
    return () => window.clearInterval(timer)
  }, [inView, hovered, tabVisible, reducedMotion])

  const litChips = reducedMotion ? 4 : Math.max(0, stage)

  return <article className="platform-highlights__right ds-build-card" aria-labelledby="ds-build-card-title" style={variables as CSSProperties} data-accent={accent}>
    <p className="ds-sr-only">{content.accessibleDescription}</p>
    <div className={`ds-stage${hovered || !tabVisible || !inView ? ' is-paused' : ''}${reducedMotion ? ' is-static' : ''}`} ref={stageRef} aria-hidden="true" onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
      <div className="ds-canvas" style={{ '--timeline-progress': progress } as CSSProperties}>
        <div className="ds-window-frame">
          <div className="ds-tabs" aria-hidden="true">
            {content.tabs.map((tab, index) => <span className={stage === index ? 'is-active' : ''} key={tab}>{tab}</span>)}
          </div>
          <div className="ds-stepper" aria-hidden="true">
            <div className="ds-stepper-track"><i /></div>
            {content.steps.map((label, index) => <div className={`ds-step${stage === index ? ' is-active' : ''}${stage > index ? ' is-done' : ''}`} data-first={index === 0} key={label} style={{ '--step-index': index } as CSSProperties}>
              <i /><span>{label}</span>
            </div>)}
          </div>
          <div className="ds-toolbar" aria-hidden="true"><i>⌂</i><i>ϟ</i><i>%</i><i>＋</i></div>
          <div className="ds-content" aria-hidden="true">
            {machine.outgoingStage !== null && machine.outgoingStage !== stage && <div className="ds-scene ds-scene--out" key={`out-${machine.outgoingStage}`} onAnimationEnd={() => setMachine((previous) => ({ ...previous, outgoingStage: null }))}><StageScene stage={machine.outgoingStage} /></div>}
            <div className="ds-scene ds-scene--in" key={`in-${stage}`}><StageScene stage={stage} /></div>
          </div>
        </div>
        <div className="ds-chip-row" aria-hidden="true">
          {content.chips.map((chip, index) => <span className={index < litChips ? 'is-lit' : ''} key={chip}><CheckMark />{chip}</span>)}
        </div>
      </div>
    </div>
    <div className="ds-heading-block">
      <h2 id="ds-build-card-title">{content.heading}</h2>
      <p>{content.description}</p>
    </div>
  </article>
}
