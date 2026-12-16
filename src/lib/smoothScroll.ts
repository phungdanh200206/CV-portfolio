import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/**
 * Bật Lenis và đồng bộ với GSAP ScrollTrigger (một vòng ticker duy nhất).
 * Bỏ qua khi người dùng chọn giảm chuyển động. Trả về hàm dọn dẹp.
 */
export function initSmoothScroll(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)

  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** Lenis hiện tại (null nếu tắt), dùng cho nút cuộn tới section. */
export const getLenis = () => lenis

export { gsap, ScrollTrigger }
