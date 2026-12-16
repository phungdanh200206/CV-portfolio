import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { waypoints } from '../data/cv'
import { SectionHeader } from './SectionHeader'
import { gsap, MQ, ScrollTrigger, useGSAP } from './motion'

const DEPTH = 1400 // khoảng cách (px) giữa hai mốc trong đường hầm
const RING_GAP = 320
const KIND_LABEL = { work: 'Markets', education: 'Education', project: 'Project', award: 'Award', next: 'Next' }

export function Experience() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const n = waypoints.length
  const total = n * DEPTH
  const camEnd = total - 150

  const rings = useMemo(() => Array.from({ length: Math.ceil(total / RING_GAP) + 4 }, (_, k) => k), [total])
  const dust = useMemo(
    () =>
      Array.from({ length: 70 }, () => ({
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.5) * 1100,
        z: -Math.random() * total,
      })),
    [total],
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.full, () => {
        const section = root.current!
        section.classList.add('is-warp')

        const cards = gsap.utils.toArray<HTMLElement>('.wp-card')
        const ringEls = gsap.utils.toArray<HTMLElement>('.wh-ring')
        const dustEls = gsap.utils.toArray<HTMLElement>('.wh-dust')

        type Item = { el: HTMLElement; z: number; kind: 'card' | 'ring' | 'dust' }
        const items: Item[] = []
        cards.forEach((el, i) => {
          const z = -(i + 1) * DEPTH
          const last = i === n - 1 // đích đến nằm giữa đường hầm, ngay trong vùng sáng
          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: last ? 0 : `${i % 2 ? 17 : -17}vw`,
            y: last ? 0 : (i % 3) * 30 - 30,
            z,
          })
          items.push({ el, z, kind: 'card' })
        })
        ringEls.forEach((el, k) => {
          const z = -k * RING_GAP + 400
          gsap.set(el, { xPercent: -50, yPercent: -50, x: Math.sin(k * 0.45) * 90, y: Math.cos(k * 0.3) * 50, z })
          items.push({ el, z, kind: 'ring' })
        })
        dustEls.forEach((el, k) => {
          const d = dust[k]
          gsap.set(el, { x: d.x, y: d.y, z: d.z })
          items.push({ el, z: d.z, kind: 'dust' })
        })

        const cam = { z: 0 }
        const render = () => {
          for (const it of items) {
            const ze = it.z + cam.z // vị trí so với "camera"
            let o: number
            if (it.kind === 'card') {
              o = ze > 0 ? 1 - ze / 350 : 1 - -ze / (DEPTH * 2.2)
            } else if (it.kind === 'ring') {
              o = ze > 500 ? 0 : ze > 0 ? 1 - ze / 500 : 1 - -ze / 5200
            } else {
              o = ze > 600 ? 0 : 0.9 - -ze / 4000
            }
            o = Math.max(0, Math.min(1, o))
            it.el.style.opacity = String(o)
            it.el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
          }
        }

        gsap.to(cam, {
          z: camEnd,
          ease: 'none',
          scrollTrigger: {
            trigger: '.wh-viewport',
            start: 'top top',
            end: () => `+=${n * window.innerHeight * 0.9}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => setActive(Math.min(n - 1, Math.round(self.progress * (n - 1)))),
          },
          onUpdate: () => {
            gsap.set('.wh-tunnel', { z: cam.z })
            render()
          },
        })
        render()

        return () => section.classList.remove('is-warp')
      })
    },
    { scope: root, dependencies: [] },
  )

  const jumpTo = (i: number) => {
    const st = ScrollTrigger.getAll().find((t) => t.pin && root.current?.contains(t.trigger as Node))
    if (!st) return
    const y = st.start + ((st.end - st.start) * i) / (n - 1)
    window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <section className="cv-section experience" id="experience" ref={root} aria-labelledby="exp-title">
      <SectionHeader index="04" kicker="Through the wormhole" title="Experience & journey" id="exp-title" />

      <div className="wh-viewport">
        <div className="wh-scene" aria-hidden="false">
          <div className="wh-light" aria-hidden />
          <div className="wh-tunnel">
            {rings.map((k) => (
              <div className="wh-ring" key={k} aria-hidden style={{ '--k': k } as CSSProperties} />
            ))}
            {dust.map((_, k) => (
              <span className="wh-dust" key={k} aria-hidden />
            ))}
            <ol className="wp-list">
              {waypoints.map((w, i) => (
                <li className={`wp-card kind-${w.kind}`} key={i}>
                  <p className="wp-meta">
                    <span className="wp-period">{w.period}</span>
                    <span className="wp-kind">{KIND_LABEL[w.kind]}</span>
                  </p>
                  <h3 className="wp-title">{w.title}</h3>
                  <p className="wp-org">{w.org}</p>
                  <p className="wp-summary">{w.summary}</p>
                  <ul className="chips">
                    {w.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <nav className="wh-rail" aria-label="Journey timeline">
          {waypoints.map((w, i) => (
            <button
              key={i}
              className={i === active ? 'is-active' : ''}
              onClick={() => jumpTo(i)}
              aria-current={i === active ? 'step' : undefined}
            >
              <span className="rail-dot" aria-hidden />
              <span className="rail-label">{w.period}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  )
}
