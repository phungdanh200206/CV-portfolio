import { useRef, type CSSProperties, type PointerEvent } from 'react'
import type { Project } from '../data/cv'
import { useCV } from '../i18n/useCV'
import { SectionHeader } from './SectionHeader'
import { gsap, MQ, useGSAP } from './motion'

const MAX_TILT = 10 // độ

function TiltCard({ p, i, tools }: { p: Project; i: number; tools: string }) {
  const card = useRef<HTMLElement>(null)

  // Nghiêng chỉ bật khi có chuột thật và người dùng không tắt chuyển động
  const canTilt = () =>
    window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = card.current
    if (!el || !canTilt()) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    gsap.to(el, {
      rotateY: (x - 0.5) * 2 * MAX_TILT,
      rotateX: (0.5 - y) * 2 * MAX_TILT,
      duration: 0.5,
      ease: 'power3.out',
    })
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const onLeave = () => {
    if (!card.current) return
    gsap.to(card.current, { rotateX: 0, rotateY: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
  }

  return (
    <div className="tilt-wrap">
      <article
        ref={card}
        className="project-card"
        style={{ '--c': p.accent } as CSSProperties}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div className="card-glare" aria-hidden />
        <div className="card-layer card-top">
          <span className="card-index">M-{String(i + 1).padStart(2, '0')}</span>
          <span className="card-date">{p.date}</span>
        </div>
        <h3 className="card-layer card-title">{p.title}</h3>
        <p className="card-layer card-context">
          {p.context} · <strong>{p.role}</strong>
        </p>
        <div className="card-layer card-metric">
          <span className="metric-value">{p.metric.value}</span>
          <span className="metric-label">{p.metric.label}</span>
        </div>
        <ul className="card-bullets">
          {p.bullets.map((b, bi) => (
            <li key={bi}>{b}</li>
          ))}
        </ul>
        <ul className="chips card-layer card-stack" aria-label={tools}>
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {p.links && (
          <div className="card-links">
            {p.links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            ))}
          </div>
        )}
      </article>
    </div>
  )
}

export function Projects() {
  const root = useRef<HTMLElement>(null)
  const { projects, ui } = useCV()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.full, () => {
        // Thẻ bay ra từ chiều sâu không gian
        gsap.utils.toArray<HTMLElement>('.tilt-wrap').forEach((w, i) => {
          gsap.fromTo(
            w,
            { z: -900, rotateY: i % 2 ? -35 : 35, opacity: 0 },
            {
              z: 0,
              rotateY: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: '.project-grid', start: 'top 95%', end: 'top 35%', scrub: 1 },
            },
          )
        })
      })
      mm.add(MQ.lite, () => {
        gsap.utils.toArray<HTMLElement>('.tilt-wrap').forEach((w) => {
          gsap.from(w, {
            y: 60,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: w, start: 'top 88%' },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="cv-section projects" id="projects" ref={root} aria-labelledby="projects-title">
      <SectionHeader index="03" {...ui.heads.projects} id="projects-title" />
      <div className="project-grid">
        {projects.map((p, i) => (
          <TiltCard key={p.title} p={p} i={i} tools={ui.tools} />
        ))}
      </div>
    </section>
  )
}
