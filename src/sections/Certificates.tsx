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
          <img src={img(c.image, true)} alt="" decoding="async" draggable={false} />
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
  // Dải di chuyển bằng transform (không dùng scrollLeft) để trôi mượt từng phần nhỏ của pixel.
  // Rê chuột vào: tốc độ giảm êm về 0. Đưa chuột ra: tăng êm lại ngay.
  const track = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLOListElement>(null)
  const [centre, setCentre] = useState(0)
  const ctl = useRef({ x: 0, nudge: (_d: number) => {}, goTo: (_i: number) => {} })

  useEffect(() => {
    const t = track.current
    const st = strip.current
    if (!t || !st) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const SPEED = 32 // px mỗi giây
    const s = { x: 0, vel: 0, fling: 0, hover: false, focus: false, drag: false, tween: false, visible: false, holdUntil: 0 }

    // Đo một lần (và khi đổi kích thước) thay vì đọc layout mỗi khung hình
    let loop = 1
    let centres: number[] = []
    let padLeft = 0
    const measure = () => {
      const cells = st.querySelectorAll<HTMLElement>('.cert-cell')
      loop = Math.max(1, cells[certs.length].offsetLeft - cells[0].offsetLeft)
      centres = [...cells].slice(0, certs.length).map((el) => el.offsetLeft + el.offsetWidth / 2)
      padLeft = parseFloat(getComputedStyle(t).paddingLeft) || 0
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(t)

    const wrap = (x: number) => ((x % loop) + loop) % loop
    let lastCentre = -1
    const render = () => {
      st.style.transform = `translate3d(${-s.x}px,0,0)`
      const mid = s.x + t.clientWidth / 2 - padLeft
      let best = 0
      let bestD = Infinity
      centres.forEach((c, i) => {
        const d = Math.min(Math.abs(c - mid), Math.abs(c + loop - mid))
        if (d < bestD) {
          bestD = d
          best = i
        }
      })
      if (best !== lastCentre) setCentre((lastCentre = best))
    }

    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (s.visible) {
        const paused =
          s.hover || s.focus || s.drag || s.tween || now < s.holdUntil || reduce.matches || !!dialog.current?.open
        const target = paused ? 0 : SPEED
        s.vel += (target - s.vel) * Math.min(1, dt * 5) // tăng / giảm tốc êm
        if (!s.drag && Math.abs(s.fling) > 1) {
          s.x += s.fling * dt
          s.fling *= Math.pow(0.04, dt) // quán tính sau khi thả tay
        }
        if (!s.drag && !s.tween) s.x += s.vel * dt
        s.x = wrap(s.x)
        render()
      }
      raf = requestAnimationFrame(tick)
    }
    let raf = requestAnimationFrame(tick)

    const io = new IntersectionObserver(([e]) => (s.visible = e.isIntersecting))
    io.observe(t)

    // Kéo bằng chuột hoặc vuốt ngang; vuốt dọc vẫn cuộn trang (touch-action: pan-y)
    let startX = 0
    let startPos = 0
    let lastMoveX = 0
    let lastMoveT = 0
    let pid: number | null = null
    const down = (e: globalThis.PointerEvent) => {
      if (e.button !== 0) return
      pid = e.pointerId
      startX = lastMoveX = e.clientX
      lastMoveT = performance.now()
      startPos = s.x
      s.fling = 0
      delete t.dataset.dragged
    }
    const move = (e: globalThis.PointerEvent) => {
      if (pid !== e.pointerId) return
      const dx = e.clientX - startX
      if (!s.drag && Math.abs(dx) > 6) {
        s.drag = true
        t.dataset.dragged = '1'
        t.classList.add('is-dragging')
        t.setPointerCapture(e.pointerId)
      }
      if (!s.drag) return
      const now = performance.now()
      const v = -(e.clientX - lastMoveX) / Math.max(1, now - lastMoveT) // px/ms
      s.fling = v * 1000
      lastMoveX = e.clientX
      lastMoveT = now
      s.x = wrap(startPos - dx)
    }
    const up = (e: globalThis.PointerEvent) => {
      if (pid !== e.pointerId) return
      pid = null
      if (s.drag) {
        s.drag = false
        t.classList.remove('is-dragging')
        if (e.pointerType !== 'mouse') s.holdUntil = performance.now() + 1500
        setTimeout(() => delete t.dataset.dragged, 0)
      }
    }
    const enter = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse') s.hover = true
    }
    const leave = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse') s.hover = false
    }
    // Chỉ cuộn ngang bằng trackpad mới tác động; cuộn dọc trang không làm dải khựng
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      s.x = wrap(s.x + e.deltaX)
    }
    // Trình duyệt có thể tự cuộn khung khi focus bằng Tab: trả về 0 và đưa thẻ vào giữa
    const nativeScroll = () => {
      if (t.scrollLeft !== 0) t.scrollLeft = 0
    }
    const fin = (e: FocusEvent) => {
      s.focus = true
      const cell = (e.target as HTMLElement).closest<HTMLElement>('.cert-cell')
      if (cell) goTo(Number(cell.dataset.i))
    }
    const fout = () => (s.focus = false)

    const animateBy = (dist: number) => {
      const p = { v: 0 }
      let prev = 0
      s.tween = true
      s.fling = 0
      gsap.to(p, {
        v: dist,
        duration: 0.8,
        ease: 'power3.inOut',
        onUpdate: () => {
          s.x = wrap(s.x + p.v - prev)
          prev = p.v
        },
        onComplete: () => {
          s.tween = false
          s.holdUntil = performance.now() + 1200
        },
      })
    }
    const step = () => (certs.length > 1 ? centres[1] - centres[0] : 300)
    const goTo = (i: number) => {
      const mid = s.x + t.clientWidth / 2 - padLeft
      let d = centres[i] - mid
      d = ((d % loop) + loop * 1.5) % loop - loop / 2 // đường ngắn nhất
      animateBy(d)
    }
    ctl.current.nudge = (dir: number) => animateBy(dir * step())
    ctl.current.goTo = goTo

    t.addEventListener('pointerdown', down)
    t.addEventListener('pointermove', move)
    t.addEventListener('pointerup', up)
    t.addEventListener('pointercancel', up)
    t.addEventListener('pointerenter', enter)
    t.addEventListener('pointerleave', leave)
    t.addEventListener('wheel', wheel, { passive: false })
    t.addEventListener('scroll', nativeScroll)
    t.addEventListener('focusin', fin)
    t.addEventListener('focusout', fout)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      t.removeEventListener('pointerdown', down)
      t.removeEventListener('pointermove', move)
      t.removeEventListener('pointerup', up)
      t.removeEventListener('pointercancel', up)
      t.removeEventListener('pointerenter', enter)
      t.removeEventListener('pointerleave', leave)
      t.removeEventListener('wheel', wheel)
      t.removeEventListener('scroll', nativeScroll)
      t.removeEventListener('focusin', fin)
      t.removeEventListener('focusout', fout)
    }
  }, [certs.length])

  const slide = (dir: number) => ctl.current.nudge(dir)
  const goTo = (i: number) => ctl.current.goTo(i)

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
          '.cert-fly',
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
          '.cert-fly',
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
        <div className="cert-fly">
        <div className="cert-track" ref={track}>
          <ol className="cert-strip" ref={strip}>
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
