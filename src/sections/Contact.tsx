import { useRef, useState, type PointerEvent } from 'react'
import { useCV } from '../i18n/useCV'
import { gsap, MQ, useGSAP } from './motion'

export function Contact() {
  const root = useRef<HTMLElement>(null)
  const btn = useRef<HTMLAnchorElement>(null)
  const [copied, setCopied] = useState(false)
  const { contact, profile, ui } = useCV()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`${MQ.full}, ${MQ.lite}`, () => {
        gsap.from('.contact-headline .ch', {
          yPercent: 110,
          rotate: 8,
          opacity: 0,
          stagger: 0.03,
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: { trigger: '.contact-headline', start: 'top 85%' },
        })
        gsap.from('.contact-body > *', {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.contact-body', start: 'top 90%' },
        })
      })
    },
    { scope: root },
  )

  // Nút "hút" theo con trỏ như có trọng lực
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    gsap.to(e.currentTarget, {
      x: (e.clientX - r.left - r.width / 2) * 0.25,
      y: (e.clientY - r.top - r.height / 2) * 0.35,
      duration: 0.4,
      ease: 'power3.out',
    })
  }
  const onLeave = () => btn.current && gsap.to(btn.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* trình duyệt chặn clipboard: vẫn còn link mailto */
    }
  }

  return (
    <section className="cv-section contact" id="contact" ref={root} aria-labelledby="contact-title">
      <div className="beacon" aria-hidden>
        <span />
        <span />
        <span />
        <i />
      </div>

      <header className="sec-head">
        <p className="sec-kicker">
          <span className="sec-index">05</span>
          <span className="sec-line" aria-hidden />
          {ui.heads.contact.kicker}
        </p>
        <h2 className="contact-headline" id="contact-title" aria-label={contact.headline}>
          {contact.headline.split(' ').map((word, wi) => (
            <span className="ch-word" key={wi} aria-hidden>
              {word.split('').map((c, i) => (
                <span className="ch-wrap" key={i}>
                  <span className="ch">{c}</span>
                </span>
              ))}
            </span>
          ))}
        </h2>
      </header>

      <div className="contact-body">
        <p className="contact-note">{contact.note}</p>
        <div className="contact-actions">
          <a
            ref={btn}
            className="btn-signal"
            href={`mailto:${contact.email}`}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
          >
            {contact.email}
          </a>
          <button className="btn-ghost" onClick={copy} aria-live="polite">
            {copied ? ui.copied : ui.copy}
          </button>
        </div>
        <ul className="contact-links">
          {contact.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer">
                {l.label} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="cv-footer">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>{profile.location}</span>
      </footer>
    </section>
  )
}
