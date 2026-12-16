import { useEffect, useRef } from 'react'
import { gsap } from '../lib/smoothScroll'
import './cursor.css'

/**
 * Con trỏ "đốm sáng": lõi sáng bám đúng vị trí chuột, quầng sáng trôi theo sau,
 * để lại vệt bụi sao khi di chuyển. Rê vào link/nút thì quầng nở thành vòng quỹ đạo.
 * Chỉ bật với chuột thật (không bật trên cảm ứng).
 */
const HOVER = 'a, button, [role="button"], [tabindex]:not([tabindex="-1"]), .rail-comet, .rail-track, .cert-track, label, summary'
const COLORS = ['255,226,176', '245,184,107', '127,180,255', '236,232,223']

type Dust = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: string }

export default function Cursor() {
  const core = useRef<HTMLDivElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const html = document.documentElement
    html.classList.add('has-glow-cursor')

    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    let dpr = 1
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = innerWidth * dpr
      cv.height = innerHeight * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const lag = { x: pos.x, y: pos.y }
    let last = { ...pos }
    let seen = false
    const dust: Dust[] = []

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pos.x = e.clientX
      pos.y = e.clientY
      if (!seen) {
        seen = true
        lag.x = last.x = pos.x
        lag.y = last.y = pos.y
        html.classList.add('glow-cursor-on')
      }
      const t = e.target as Element | null
      html.classList.toggle('glow-cursor-hover', !!t?.closest?.(HOVER))
    }
    const onDown = () => html.classList.add('glow-cursor-down')
    const onUp = () => html.classList.remove('glow-cursor-down')
    const onLeave = () => html.classList.remove('glow-cursor-on')
    const onEnter = () => seen && html.classList.add('glow-cursor-on')

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerenter', onEnter)

    const tick = (_t: number, dt: number) => {
      const k = reduced ? 1 : 1 - Math.pow(0.82, dt / 16.7)
      lag.x += (pos.x - lag.x) * k
      lag.y += (pos.y - lag.y) * k
      core.current!.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      halo.current!.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      if (reduced) return

      // Rải bụi sao theo quãng đường chuột đi được
      const dx = pos.x - last.x
      const dy = pos.y - last.y
      const dist = Math.hypot(dx, dy)
      const n = Math.min(8, Math.floor(dist / 5))
      for (let i = 0; i < n && dust.length < 220; i++) {
        const f = Math.random()
        dust.push({
          x: last.x + dx * f + (Math.random() - 0.5) * 4,
          y: last.y + dy * f + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.35 - dx * 0.004,
          vy: (Math.random() - 0.5) * 0.35 - dy * 0.004 + 0.05,
          life: 0,
          max: 700 + Math.random() * 700,
          r: 0.8 + Math.random() * 1.7,
          c: COLORS[(Math.random() * COLORS.length) | 0],
        })
      }
      last = { ...pos }

      ctx.globalCompositeOperation = 'lighter'
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]
        d.life += dt
        if (d.life >= d.max) {
          dust.splice(i, 1)
          continue
        }
        d.x += d.vx * (dt / 16.7)
        d.y += d.vy * (dt / 16.7)
        const a = 1 - d.life / d.max
        const r = d.r * (0.6 + a * 0.6)
        ctx.fillStyle = `rgba(${d.c},${(a * 0.9).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2)
        ctx.fill()
        // tia lấp lánh nhỏ cho vài hạt lớn
        if (d.r > 1.7 && a > 0.5) {
          ctx.fillStyle = `rgba(${d.c},${(a * 0.35).toFixed(3)})`
          ctx.fillRect(d.x - r * 3, d.y - 0.4, r * 6, 0.8)
          ctx.fillRect(d.x - 0.4, d.y - r * 3, 0.8, r * 6)
        }
      }
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerenter', onEnter)
      html.classList.remove('has-glow-cursor', 'glow-cursor-on', 'glow-cursor-hover', 'glow-cursor-down')
    }
  }, [])

  return (
    <div className="glow-cursor" aria-hidden>
      <canvas className="glow-cursor-dust" ref={canvas} />
      <div className="glow-cursor-halo" ref={halo}>
        <span />
      </div>
      <div className="glow-cursor-core" ref={core}>
        <span />
      </div>
    </div>
  )
}
