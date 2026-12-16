import { useRef, useState, type CSSProperties } from 'react'
import { useCV } from '../i18n/useCV'
import { SectionHeader } from './SectionHeader'
import { gsap, MQ, useGSAP } from './motion'

const RADII = [0.36, 0.62, 0.9] // tỉ lệ so với bán kính khung
const PERIODS = [38, 56, 80] // giây / vòng

export function Skills() {
  const root = useRef<HTMLElement>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const { skillOrbits, ui } = useCV()
  // Vòng ít kỹ năng nằm trong, vòng nhiều kỹ năng nằm ngoài để nhãn không chồng nhau
  const rings = [...skillOrbits].sort((a, b) => a.skills.length - b.skills.length)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.full, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.orbit-stage', start: 'top 85%', end: 'center 55%', scrub: 1 },
        })
        tl.fromTo('.orbit-plane', { rotateX: 62, scale: 0.7 }, { rotateX: 0, scale: 1, ease: 'none' })
          .fromTo('.orbit-ring', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.15, ease: 'power2.out' }, 0)
          .fromTo('.orbit-core', { scale: 0 }, { scale: 1, ease: 'back.out(2)' }, 0)
      })
      mm.add(MQ.lite, () => {
        gsap.from('.skill-group', {
          y: 40,
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.skill-groups', start: 'top 85%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="cv-section skills" id="skills" ref={root} aria-labelledby="skills-title">
      <SectionHeader index="02" {...ui.heads.skills} id="skills-title" />

      <div className={`orbit-stage${focus ? ' has-focus' : ''}`} aria-hidden="true">
        <div className="orbit-plane">
          <div className="orbit-core">
            <span>Fintech</span>
          </div>
          {rings.map((ring, ri) => (
            <div
              key={ring.id}
              className={`orbit-ring${focus === ring.id ? ' is-focus' : ''}`}
              style={
                {
                  '--r': RADII[ri],
                  '--period': `${PERIODS[ri]}s`,
                  '--c': ring.color,
                  '--dir': ri % 2 ? 'reverse' : 'normal',
                } as CSSProperties
              }
            >
              {ring.skills.map((s, si) => (
                <div
                  key={s}
                  className="planet"
                  style={{ '--a': `${(360 / ring.skills.length) * si + ri * 23}deg` } as CSSProperties}
                >
                  <span className="planet-body">
                    <span className="planet-dot" />
                    <span className="planet-label">{s}</span>
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="skill-groups">
        {skillOrbits.map((ring) => (
          <div
            className="skill-group"
            key={ring.id}
            style={{ '--c': ring.color } as CSSProperties}
            onMouseEnter={() => setFocus(ring.id)}
            onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(ring.id)}
            onBlur={() => setFocus(null)}
            tabIndex={0}
          >
            <h3>
              <span className="group-dot" aria-hidden /> {ring.label}
            </h3>
            <ul className="chips">
              {ring.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
