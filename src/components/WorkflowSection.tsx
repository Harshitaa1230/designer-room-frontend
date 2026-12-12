import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import './WorkflowSection.css'

const CONTENT = {
  title: 'A connected design-to-development workflow',
  description:
    "Move from design foundations to reusable components and frontend implementation in one connected workflow. Designer's Room helps designers and developers keep design systems, UI decisions, and code-oriented outputs aligned.",
  action: 'Start building free',
  phases: [
    { title: 'Design', step: 'Step 01', description: 'Define the visual language and design system foundations.', icon: 'design', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=96&h=96&face' },
    { title: 'Build', step: 'Step 02', description: 'Create reusable UI components and shared patterns.', icon: 'build', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=96&h=96&face' },
    { title: 'Develop', step: 'Step 03', description: 'Turn design decisions into React and Tailwind CSS code.', icon: 'develop', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=96&h=96&face' },
    { title: 'Validate', step: 'Step 04', description: 'Review consistency across design and implementation.', icon: 'validate', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=96&h=96&face' },
  ],
} as const

function useVisible(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    const node = ref.current
    if (!node) return () => media.removeEventListener('change', update)
    if (media.matches || !('IntersectionObserver' in window)) { setVisible(true); return () => media.removeEventListener('change', update) }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } }, { threshold: .15 })
    observer.observe(node)
    return () => { observer.disconnect(); media.removeEventListener('change', update) }
  }, [ref])
  return { visible: visible || reduced, reduced }
}

function Check() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> }

function WorkflowDiagram({ visible, reduced }: { visible: boolean; reduced: boolean }) {
  const phases = [
    { cls: 'design', x: 48, y: 48, w: 340, h: 136 },
    { cls: 'build', x: 180, y: 236, w: 340, h: 136 },
    { cls: 'develop', x: 440, y: 48, w: 340, h: 136 },
    { cls: 'validate', x: 612, y: 236, w: 340, h: 136 },
  ]
  return <div className="workflow-v2-wrap"><div className={`workflow-v2-canvas${visible ? ' is-visible' : ''}${reduced ? ' is-static' : ''}`} aria-hidden="true" {...({ inert: '' } as any)}>
    <div className="workflow-v2-grid" aria-hidden="true"/>
    <svg className="workflow-v2-lines" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="workflow-v2-line" d="M218 184 C218 212 350 210 350 236" pathLength="1" style={{'--line-delay':'450ms'} as CSSProperties}/>
      <path className="workflow-v2-line workflow-v2-line--pink" d="M520 304 C575 304 610 250 610 184" pathLength="1" style={{'--line-delay':'900ms'} as CSSProperties}/>
      <path className="workflow-v2-line" d="M780 116 C812 116 782 196 782 236" pathLength="1" style={{'--line-delay':'1350ms'} as CSSProperties}/>
      <circle className="workflow-v2-line-dot" cx="350" cy="236" r="3.5" />
      <circle className="workflow-v2-line-dot workflow-v2-line-dot--pink" cx="610" cy="184" r="3.5" />
      <circle className="workflow-v2-line-dot" cx="782" cy="236" r="3.5" />
    </svg>
    <div className="workflow-v2-flow">
      {phases.map((phase,index)=>{
        const content = CONTENT.phases[index]
        return <div key={phase.cls} className={`workflow-v2-stage workflow-v2-stage--${phase.cls}`}>
          <div className={`workflow-v2-card workflow-v2-card--${phase.cls}`} style={{left:`calc(var(--u) * ${phase.x})`,top:`calc(var(--u) * ${phase.y})`,width:`calc(var(--u) * ${phase.w})`,'--node-delay':`${index*150}ms`} as CSSProperties}>
            <span className="workflow-v2-node-icon" aria-hidden="true">{index === 0 ? <svg viewBox="0 0 24 24" fill="none"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"/></svg> : index === 1 ? <svg viewBox="0 0 24 24" fill="none"><path d="M7 7h10v10H7z"/><path d="M4 9h3M4 15h3M17 9h3M17 15h3M9 4v3M15 4v3M9 17v3M15 17v3"/></svg> : index === 2 ? <svg viewBox="0 0 24 24" fill="none"><path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 8l-2 8"/></svg> : <Check/>}</span>
            <span className="workflow-v2-card-copy">
              <span className="workflow-v2-card-heading"><strong>{content.title}</strong><small className="workflow-v2-step">{content.step}</small></span>
              <small>{content.description}</small>
            </span>
            <img className="workflow-v2-avatar" src={content.avatar} alt="" loading="lazy" referrerPolicy="no-referrer" aria-hidden="true" />
          </div>
        </div>
      })}
    </div>
  </div></div>
}

export function WorkflowSection() {
  const ref = useRef<HTMLElement>(null)
  const { visible, reduced } = useVisible(ref)
  return <section ref={ref} className="workflow-v2-section" aria-labelledby="workflow-v2-title">
    <div className="workflow-v2-inner">
      <WorkflowDiagram visible={visible} reduced={reduced}/>
      <div className="workflow-v2-copy">
        <h2 id="workflow-v2-title">A connected <span className="workflow-v2-title-nowrap">design-to-development</span> workflow</h2>
        <p>{CONTENT.description}</p>
        <Link to="/login" className="site-cta site-cta--primary workflow-v2-action">{CONTENT.action} <span className="site-cta__arrow" aria-hidden="true">&rarr;</span></Link>
      </div>
    </div>
  </section>
}
