import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { gsap, ScrollTrigger, getLenis } from '../lib/smoothScroll'
import { useCV } from '../i18n/useCV'
import './scrollRail.css'

/**
 * Thanh cuộn dọc bên phải kiểu "đồng hồ độ cao" của tàu vũ trụ:
 * sao chổi chạy dọc thanh, đuôi dài ra theo tốc độ cuộn, mỗi section là một hành tinh.
 * Thay cho thanh cuộn mặc định (bị ẩn trong scrollRail.css).
 */
const STOPS = [
  { id: 'top', color: '#ece8df' },
  { id: 'about', color: '#f5b86b' },
  { id: 'skills', color: '#7fb4ff' },
  { id: 'projects', color: '#c79bff' },
  { id: 'experience', color: '#ff8f6b' },
  { id: 'certs', color: '#ffd76b' },
  { id: 'contact', color: '#8ff0c8' },
] as const
type StopId = (typeof STOPS)[number]['id']

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollToY(y: number, smooth: boolean) {
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(y, smooth ? { duration: 1.4 } : { immediate: true })
  else window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' })
}

export default function ScrollRail() {
  const { ui } = useCV()
  const track = useRef<HTMLDivElement>(null)
  const comet = useRef<HTMLDivElement>(null)
  const tail = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const dragging = useRef(false)
  const [marks, setMarks] = useState<number[]>(() => STOPS.map((_, i) => i / (STOPS.length - 1)))
  const [active, setActive] = useState(0)
  const [awake, setAwake] = useState(false)

  // Vị trí các hành tinh = vị trí thật của section trên trang
  useEffect(() => {
    const measure = () => {
      const max = maxScroll()
      setMarks(
        STOPS.map((s) => {
          if (s.id === 'top') return 0
          const el = document.getElementById(s.id)
          if (!el) return 0
          const top = el.getBoundingClientRect().top + window.scrollY
          return Math.min(1, Math.max(0, top / max))
        }),
      )
    }
    measure()
    ScrollTrigger.addEventListener('refresh', measure)
    window.addEventListener('resize', measure)
    return () => {
      ScrollTrigger.removeEventListener('refresh', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Vòng cập nhật: ghi thẳng transform, không render lại React mỗi khung hình
  const marksRef = useRef(marks)
  useEffect(() => {
    marksRef.current = marks
  }, [marks])
  useEffect(() => {
    let lastY = window.scrollY
    let vel = 0
    let lastPct = -1
    let lastActive = -1
    let idle: number | undefined
    const noTail = reduced()

    const tick = () => {
      const t = track.current
      if (!t) return
      const y = window.scrollY
      const p = Math.min(1, Math.max(0, y / maxScroll()))
      const h = t.clientHeight
      vel += (y - lastY - vel) * 0.18
      lastY = y

      const ty = p * h
      comet.current!.style.transform = `translate3d(0, ${ty}px, 0)`
      fill.current!.style.transform = `scaleY(${p})`

      const speed = Math.abs(vel)
      const len = noTail ? 0 : Math.min(160, speed * 2.4)
      tail.current!.style.transform = `translate3d(0, ${ty}px, 0) rotate(${vel >= 0 ? 0 : 180}deg) scaleY(${len / 100})`
      tail.current!.style.opacity = String(Math.min(1, len / 30))

      const pct = Math.round(p * 100)
      if (pct !== lastPct) {
        readout.current!.textContent = `${String(pct).padStart(3, '0')}%`
        lastPct = pct
      }

      let a = 0
      marksRef.current.forEach((m, i) => {
        if (p + 0.002 >= m) a = i
      })
      if (a !== lastActive) {
        lastActive = a
        setActive(a)
      }

      if (speed > 0.6 || dragging.current) {
        setAwake(true)
        window.clearTimeout(idle)
        idle = window.setTimeout(() => setAwake(false), 1100)
      }
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      window.clearTimeout(idle)
    }
  }, [])

  const yFromPointer = (clientY: number) => {
    const r = track.current!.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientY - r.top) / r.height)) * maxScroll()
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.rail-stop')) return
    e.preventDefault()
    const onComet = (e.target as HTMLElement).closest('.rail-comet')
    if (onComet) {
      dragging.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      document.documentElement.classList.add('is-rail-drag')
    } else {
      scrollToY(yFromPointer(e.clientY), !reduced())
    }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) scrollToY(yFromPointer(e.clientY), false)
  }
  const onUp = () => {
    dragging.current = false
    document.documentElement.classList.remove('is-rail-drag')
  }

  const goTo = (id: StopId) => {
    if (id === 'top') return scrollToY(0, !reduced())
    const el = document.getElementById(id)
    if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY, !reduced())
  }

  return (
    <nav className={`rail${awake ? ' is-awake' : ''}`} aria-label={ui.scrollAria}>
      <div
        className="rail-track"
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="rail-line" aria-hidden />
        <div className="rail-fill" ref={fill} aria-hidden />
        <div className="rail-tail" ref={tail} aria-hidden />

        {STOPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`rail-stop${i === active ? ' is-active' : ''}${i < active ? ' is-past' : ''}`}
            style={{ top: `${marks[i] * 100}%`, '--c': s.color } as CSSProperties}
            onClick={() => goTo(s.id)}
            aria-current={i === active ? 'location' : undefined}
          >
            <span className="rail-stop-label">{ui.nav[s.id]}</span>
            <span className="rail-planet" aria-hidden />
          </button>
        ))}

        <div className="rail-comet" ref={comet} aria-hidden>
          <span className="rail-readout" ref={readout}>
            000%
          </span>
          <span className="rail-orbit" />
          <span className="rail-core" />
        </div>
      </div>
    </nav>
  )
}
