import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { PropCert } from '../data/cv'
import { useCV } from '../i18n/useCV'
import { getLenis } from '../lib/smoothScroll'
import { SectionHeader } from './SectionHeader'
import { gsap, MQ, useGSAP } from './motion'

// Ảnh chứng chỉ (đã nén sang webp): <tên>.webp bản lớn, <tên>-thumb.webp bản nhỏ cho lưới
const files = import.meta.glob<string>('../assets/certs/*.webp', { eager: true, import: 'default' })
const img = (name: string, thumb = false) => files[`../assets/certs/${name}${thumb ? '-thumb' : ''}.webp`]

const MARKET_COLOR: Record<PropCert['market'], string> = { forex: '#7fb4ff', futures: '#f5b86b' }

function CertCard({
  c,
  i,
  active,
  onOpen,
  onHover,
  marketLabel,
  openLabel,
  dup,
}: {
  c: PropCert
  i: number
  active: boolean
  onOpen: () => void
  onHover: (i: number | null) => void
  marketLabel: string
  openLabel: string
  /** bản sao để dải trôi vòng lặp liền mạch: ẩn với trình đọc màn hình và phím Tab */
  dup?: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = ref.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    gsap.to(el, { rotateY: (x - 0.5) * 14, rotateX: (0.5 - y) * 14, duration: 0.5, ease: 'power3.out' })
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const onLeave = () => {
    onHover(null)
    if (ref.current) gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
  }

  return (
    <li className="cert-cell" aria-hidden={dup || undefined} data-i={i}>
      <button
        ref={ref}
        type="button"
        tabIndex={dup ? -1 : undefined}
        className={`cert-card${active ? ' is-lit' : ''}`}
        style={{ '--c': MARKET_COLOR[c.market] } as CSSProperties}
        onClick={(e) => {
          // vừa kéo dải bằng chuột thì không mở ảnh
          if ((e.currentTarget.closest('.cert-track') as HTMLElement | null)?.dataset.dragged) return
          onOpen()
        }}
        onPointerEnter={() => onHover(i)}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onFocus={() => onHover(i)}
        onBlur={() => onHover(null)}
        aria-label={`${openLabel}: ${c.firm}, ${c.title}, ${c.dateLabel}`}
      >
        <span className="cert-glare" aria-hidden />
        <span className="cert-screen">
          <img src={img(c.image, true)} alt="" loading="lazy" decoding="async" />
          <span className="cert-scan" aria-hidden />
        </span>
        <span className="cert-meta">
          <span className="cert-top">
            <span className="cert-market">{marketLabel}</span>
            <span className="cert-date">{c.dateLabel}</span>
          </span>
          <span className="cert-firm">{c.firm}</span>
          <span className="cert-title">{c.title}</span>
          <span className="cert-account">{c.account}</span>
          {c.note && <span className="cert-note">{c.note}</span>}
        </span>
      </button>
    </li>
  )
}

export function Certificates() {
  const root = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const { propCerts: certs, ui } = useCV()
  const t = ui.certs
  const [hover, setHover] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)

  const firms = new Set(certs.map((c) => c.firm)).size

  // Mở / đóng hộp xem ảnh lớn; dừng cuộn mượt khi đang xem
  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open !== null && !d.open) {
      d.showModal()
      getLenis()?.stop()
    } else if (open === null && d.open) {
      d.close()
    }
  }, [open])
  useEffect(() => {
    const d = dialog.current
    if (!d) return
    const onClose = () => {
      getLenis()?.start()
      setOpen(null)
    }
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [])

  // ---- Dải lướt ngang tự trôi ----
  const track = useRef<HTMLDivElement>(null)
  const [centre, setCentre] = useState(0)
  const pauseRef = useRef({ hover: false, hold: false, focus: false, until: 0, visible: false })
  const dialogOpen = open !== null

  useEffect(() => {
    const t = track.current
    if (!t) return
    const p = pauseRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const SPEED = 28 // px mỗi giây
    const loopLen = () => {
      const items = t.querySelectorAll<HTMLElement>('.cert-cell')
      return items.length > certs.length ? items[certs.length].offsetLeft - items[0].offsetLeft : t.scrollWidth
    }
    let pos = t.scrollLeft
    let last = performance.now()
    let frame = 0
    let raf = 0
    let lastCentre = -1

    const wrap = () => {
      const L = loopLen()
      if (t.scrollLeft >= L) t.scrollLeft -= L
      else if (t.scrollLeft <= 0 && L > 0) t.scrollLeft += L
    }
    const onScroll = () => {
      wrap()
      pos = t.scrollLeft
    }
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const paused = p.hover || p.hold || p.focus || now < p.until || !p.visible || reduce.matches || dialog.current?.open
      if (!paused) {
        pos += (SPEED * dt) / 1000
        const L = loopLen()
        if (pos >= L) pos -= L
        t.scrollLeft = pos
      }
      // thẻ đang ở giữa dải -> sáng điểm tương ứng trên dòng thời gian
      if (++frame % 12 === 0) {
        const mid = t.scrollLeft + t.clientWidth / 2
        let best = 0
        let bestD = Infinity
        t.querySelectorAll<HTMLElement>('.cert-cell').forEach((el) => {
          const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid)
          if (d < bestD) {
            bestD = d
            best = Number(el.dataset.i)
          }
        })
        if (best !== lastCentre) setCentre((lastCentre = best))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const io = new IntersectionObserver(([e]) => (p.visible = e.isIntersecting))
    io.observe(t)

    // Kéo bằng chuột trên desktop (cảm ứng dùng cuộn gốc của trình duyệt)
    let dragX: number | null = null
    let startLeft = 0
    const resumeLater = (ms: number) => (p.until = performance.now() + ms)
    const down = (e: globalThis.PointerEvent) => {
      p.hold = true
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      dragX = e.clientX
      startLeft = t.scrollLeft
      delete t.dataset.dragged
    }
    const move = (e: globalThis.PointerEvent) => {
      if (dragX === null) return
      const dx = e.clientX - dragX
      if (Math.abs(dx) > 5) {
        t.dataset.dragged = '1'
        t.classList.add('is-dragging')
      }
      if (t.dataset.dragged) t.scrollLeft = startLeft - dx
    }
    const up = () => {
      p.hold = false
      dragX = null
      t.classList.remove('is-dragging')
      resumeLater(2500)
      setTimeout(() => delete t.dataset.dragged, 0)
    }
    const enter = (e: globalThis.PointerEvent) => e.pointerType === 'mouse' && (p.hover = true)
    const leave = () => {
      p.hover = false
      resumeLater(800)
    }
    const fin = () => (p.focus = true)
    const fout = () => {
      p.focus = false
      resumeLater(1500)
    }
    const wheel = () => resumeLater(2500)
    t.addEventListener('scroll', onScroll, { passive: true })
    t.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    t.addEventListener('pointerenter', enter)
    t.addEventListener('pointerleave', leave)
    t.addEventListener('focusin', fin)
    t.addEventListener('focusout', fout)
    t.addEventListener('wheel', wheel, { passive: true })
    t.addEventListener('touchstart', wheel, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      t.removeEventListener('scroll', onScroll)
      t.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      t.removeEventListener('pointerenter', enter)
      t.removeEventListener('pointerleave', leave)
      t.removeEventListener('focusin', fin)
      t.removeEventListener('focusout', fout)
      t.removeEventListener('wheel', wheel)
      t.removeEventListener('touchstart', wheel)
    }
  }, [certs.length])

  const cardStep = () => {
    const el = track.current?.querySelector<HTMLElement>('.cert-cell')
    return el ? el.offsetWidth + parseFloat(getComputedStyle(el.parentElement!).columnGap || '0') : 300
  }
  const slide = (dir: number) => {
    const t = track.current
    if (!t) return
    pauseRef.current.until = performance.now() + 3000
    t.scrollBy({ left: dir * cardStep(), behavior: 'smooth' })
  }
  const goTo = (i: number) => {
    const t = track.current
    const el = t?.querySelector<HTMLElement>(`.cert-cell[data-i="${i}"]`)
    if (!t || !el) return
    pauseRef.current.until = performance.now() + 4000
    t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
  }
  void dialogOpen

  const step = (dir: number) => setOpen((o) => (o === null ? o : (o + dir + certs.length) % certs.length))
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.full, () => {
        // Dải chứng chỉ trượt vào từ phía xa bên phải, các thẻ xoay dần về mặt phẳng
        gsap.fromTo(
          '.cert-strip',
          { x: 520, rotateY: -28, z: -500, opacity: 0 },
          {
            x: 0,
            rotateY: 0,
            z: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.cert-rail', start: 'top 100%', end: 'top 45%', scrub: 1 },
          },
        )
        gsap.fromTo(
          '.cert-line-fill',
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.cert-timeline', start: 'top 85%', end: 'top 45%', scrub: true } },
        )
        gsap.fromTo(
          '.cert-dot',
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            stagger: 0.06,
            ease: 'back.out(1.7)',
            scrollTrigger: { trigger: '.cert-timeline', start: 'top 85%', end: 'top 45%', scrub: true },
          },
        )
      })
      mm.add(`${MQ.full}, ${MQ.lite}`, () => {
        gsap.fromTo(
          '.cert-stat',
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.cert-stats', start: 'top 88%' },
          },
        )
      })
      mm.add(MQ.lite, () => {
        gsap.fromTo(
          '.cert-strip',
          { x: 160, opacity: 0 },
          { x: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.cert-rail', start: 'top 90%' } },
        )
      })
    },
    { scope: root },
  )

  const cur = open !== null ? certs[open] : null

  return (
    <section className="cv-section certs" id="certs" ref={root} aria-labelledby="certs-title">
      <SectionHeader index="05" {...ui.heads.certs} id="certs-title" />

      <dl className="cert-stats">
        <div className="cert-stat">
          <dd>{certs.length}</dd>
          <dt>{t.stats.certs}</dt>
        </div>
        <div className="cert-stat">
          <dd>{firms}</dd>
          <dt>{t.stats.firms}</dt>
        </div>
        <div className="cert-stat">
          <dd>$50K</dd>
          <dt>{t.stats.largest}</dt>
        </div>
        <div className="cert-stat">
          <dd>2</dd>
          <dt>{t.stats.markets}</dt>
        </div>
      </dl>

      <div className="cert-rail">
        <div className="cert-track" ref={track}>
          <ol className="cert-strip">
            {[...certs, ...certs].map((c, k) => {
              const i = k % certs.length
              return (
                <CertCard
                  key={k}
                  c={c}
                  i={i}
                  dup={k >= certs.length}
                  active={hover === i}
                  onOpen={() => setOpen(i)}
                  onHover={setHover}
                  marketLabel={t.markets[c.market]}
                  openLabel={t.open}
                />
              )
            })}
          </ol>
        </div>
      </div>

      <div className="cert-nav-row">
        <button type="button" className="cert-slide prev" onClick={() => slide(-1)} aria-label={t.prev}>
          ←
        </button>
        <div className="cert-timeline">
          <div className="cert-line">
            <div className="cert-line-fill" />
          </div>
          {certs.map((c, i) => (
            <button
              type="button"
              key={c.image}
              tabIndex={-1}
              aria-hidden
              onClick={() => goTo(i)}
              className={`cert-dot${(hover ?? centre) === i ? ' is-lit' : ''}${i % 2 ? ' is-low' : ''}`}
              style={
                { left: `${(i / (certs.length - 1)) * 100}%`, '--c': MARKET_COLOR[c.market] } as CSSProperties
              }
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            >
              <i />
              <b>{c.dateLabel}</b>
            </button>
          ))}
        </div>
        <button type="button" className="cert-slide next" onClick={() => slide(1)} aria-label={t.next}>
          →
        </button>
      </div>

      <p className="cert-disclaimer">{t.disclaimer}</p>

      <dialog
        ref={dialog}
        className="cert-dialog"
        aria-labelledby="cert-dialog-title"
        onKeyDown={onKey}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
      >
        {cur && (
          <figure>
            <img src={img(cur.image)} alt={`${cur.firm}: ${cur.title}, ${cur.dateLabel}`} />
            <figcaption>
              <span id="cert-dialog-title">
                <strong>{cur.firm}</strong> · {cur.title}
              </span>
              <span className="cert-dialog-sub">
                {cur.account} · {cur.dateLabel}
                {cur.note && ` · ${cur.note}`}
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="cert-nav prev" onClick={() => step(-1)} aria-label={t.prev}>
          ←
        </button>
        <button type="button" className="cert-nav next" onClick={() => step(1)} aria-label={t.next}>
          →
        </button>
        <button type="button" className="cert-close" onClick={() => setOpen(null)} aria-label={t.close}>
          ✕
        </button>
      </dialog>
    </section>
  )
}
