import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import './WorkflowSection.css'

const CONTENT = {
  title: 'Design, build, develop and validate in one flow',
  description: 'One connected flow from the first sketch to a validated product. Plan it, ship it and prove it works, all in one place.',
  action: 'Start Building',
  phases: [
    { title: 'Design', description: 'Wireframes to polished UI', icon: 'chat', avatar: 'https://randomuser.me/api/portraits/women/44.jpg', avatarAlt: 'Design team member' },
    { title: 'Build', description: 'Systems, components and tokens', icon: 'build', avatar: 'https://randomuser.me/api/portraits/men/32.jpg', avatarAlt: 'Build team member' },
    { title: 'Develop', description: 'From design to code', icon: 'check', avatar: 'https://randomuser.me/api/portraits/women/65.jpg', avatarAlt: 'Development team member' },
    { title: 'Validate', description: 'Prove it matches the design', icon: 'check', avatar: 'https://randomuser.me/api/portraits/men/75.jpg', avatarAlt: 'Quality team member' },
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
    { cls: 'design', x: 40, y: 40, w: 230, h: 92 },
    { cls: 'build', x: 270, y: 250, w: 235, h: 92 },
    { cls: 'develop', x: 520, y: 40, w: 230, h: 92 },
    { cls: 'validate', x: 740, y: 250, w: 220, h: 92 },
  ]
  return <div className="workflow-v2-wrap"><div className={`workflow-v2-canvas${visible ? ' is-visible' : ''}${reduced ? ' is-static' : ''}`} role="img" aria-label="Design, Build, Develop, Validate workflow">
    <div className="workflow-v2-grid" aria-hidden="true"/>
    <svg className="workflow-v2-lines" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
      <path className="workflow-v2-line" d="M155 132 C155 184 387.5 198 387.5 250" pathLength="1" style={{'--line-delay':'450ms'} as CSSProperties}/>
      <path className="workflow-v2-line workflow-v2-line--pink" d="M505 296 C548 296 592 132 635 132" pathLength="1" style={{'--line-delay':'900ms'} as CSSProperties}/>
      <path className="workflow-v2-line" d="M750 86 C810 86 790 250 850 250" pathLength="1" style={{'--line-delay':'1350ms'} as CSSProperties}/>
    </svg>
    <div className="workflow-v2-flow">
      {phases.map((phase,index)=>{
        const content = CONTENT.phases[index]
        return <div key={phase.cls} className={`workflow-v2-stage workflow-v2-stage--${phase.cls}`}>
          <div className={`workflow-v2-card workflow-v2-card--${phase.cls}`} style={{left:`calc(var(--u) * ${phase.x})`,top:`calc(var(--u) * ${phase.y})`,width:`calc(var(--u) * ${phase.w})`,height:`calc(var(--u) * ${phase.h})`,'--node-delay':`${index*150}ms`} as CSSProperties} role="group" aria-label={`${content.title} workflow stage`}>
            {index===0 ? <span className="workflow-v2-chat"><svg viewBox="0 0 24 24" fill="none"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"/></svg></span> : index===1 ? <span className="workflow-v2-build-icon"><i/></span> : <span className="workflow-v2-check"><Check/></span>}
            <span className="workflow-v2-card-copy">{index===1 ? <><span className="workflow-v2-card-heading"><strong>{content.title}</strong><small className="workflow-v2-step">Step 02</small></span><small>{content.description}</small></> : <><strong>{content.title}</strong><small>{content.description}</small></>}</span>
            <img className="workflow-v2-avatar" src={content.avatar} alt={content.avatarAlt} loading="lazy" referrerPolicy="no-referrer"/>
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
    <WorkflowDiagram visible={visible} reduced={reduced}/>
    <div className="workflow-v2-copy"><h2 id="workflow-v2-title">{CONTENT.title}</h2><p>{CONTENT.description}</p><Link to="/login" className="workflow-v2-action">{CONTENT.action}</Link></div>
  </section>
}
