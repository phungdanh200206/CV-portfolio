import { useRef, useState } from 'react'
import './sections.css'
import { About } from './About'
import { Skills } from './Skills'
import { Projects } from './Projects'
import { Experience } from './Experience'
import { Certificates } from './Certificates'
import { Contact } from './Contact'
import { gsap, ScrollTrigger, useGSAP } from './motion'
import { useCV } from '../i18n/useCV'

const STOPS = ['about', 'skills', 'projects', 'experience', 'certs', 'contact'] as const

/** Toàn bộ phần CV sau Hero. App chỉ cần render <CVSections />. */
export function CVSections() {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(-1)
  const { ui } = useCV()

  useGSAP(
    () => {
      // Thanh tiến độ hành trình
      gsap.to('.journey-fill', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'bottom bottom', scrub: true },
      })
      STOPS.forEach((s, i) =>
        ScrollTrigger.create({
          trigger: `#${s}`,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
          onLeaveBack: () => i === 0 && setActive(-1),
        }),
      )
      // Tiêu đề section hiện lên
      gsap.utils.toArray<HTMLElement>('.sec-head').forEach((h) =>
        gsap.from(h.children, {
          y: 40,
          opacity: 0,
          stagger: 0.1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: h, start: 'top 85%' },
        }),
      )
      // Ảnh layout thay đổi sau khi font tải xong
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <div className="cv" ref={root}>
      <nav className={`journey${active >= 0 ? ' is-on' : ''}`} aria-label={ui.sectionsAria}>
        <div className="journey-track" aria-hidden>
          <div className="journey-fill" />
        </div>
        <ol>
          {STOPS.map((s, i) => (
            <li key={s} className={i === active ? 'is-active' : i < active ? 'is-past' : ''}>
              <a href={`#${s}`}>
                <span className="journey-dot" aria-hidden />
                <span className="journey-label">{ui.nav[s]}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Certificates />
      <Contact />
    </div>
  )
}
