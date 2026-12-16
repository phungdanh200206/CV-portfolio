import { useRef } from 'react'
import { useCV } from '../i18n/useCV'
import { SectionHeader } from './SectionHeader'
import { gsap, MQ, useGSAP } from './motion'

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span className="word" key={i}>
          {w}{' '}
        </span>
      ))}
    </>
  )
}

export function About() {
  const root = useRef<HTMLElement>(null)
  const { profile, ui } = useCV()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`${MQ.full}, ${MQ.lite}`, () => {
        // Chữ "sáng dần" theo tiến độ cuộn
        gsap.fromTo(
          '.about-text .word',
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: { trigger: '.about-text', start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        )
        // Bộ đếm số liệu
        gsap.utils.toArray<HTMLElement>('.stat-value').forEach((el) => {
          const target = Number(el.dataset.value)
          const decimals = Number(el.dataset.decimals)
          const obj = { v: 0 }
          gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
            onUpdate: () => (el.textContent = obj.v.toFixed(decimals)),
          })
        })
        gsap.from('.stat', {
          y: 40,
          opacity: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.about-stats', start: 'top 85%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="cv-section about" id="about" ref={root} aria-labelledby="about-title">
      <SectionHeader index="01" {...ui.heads.about} id="about-title" />
      <div className="about-grid">
        <div className="about-text">
          {profile.about.map((p, i) => (
            <p key={i}>
              <Words text={p} />
            </p>
          ))}
        </div>
        <aside className="about-side">
          <dl className="about-stats">
            {profile.stats.map((s) => (
              <div className="stat" key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <span className="stat-value" data-value={s.value} data-decimals={s.decimals}>
                    {s.value.toFixed(s.decimals)}
                  </span>
                  <span className="stat-suffix">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="about-meta">
            <p className="meta-label">{ui.languages}</p>
            <ul className="chips">
              {profile.languages.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p className="meta-label">{ui.certifications}</p>
            <ul className="chips">
              {profile.certifications.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}
