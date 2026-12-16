import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Điều kiện dùng chung cho gsap.matchMedia() */
export const MQ = {
  full: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
  lite: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

/**
 * Chạy hiệu ứng GSAP trong một gsap.context gắn với `scope`, tự dọn khi unmount
 * (an toàn với StrictMode). Thay cho @gsap/react để không thêm dependency.
 */
export function useGSAP(
  fn: () => void,
  { scope, dependencies = [] }: { scope: RefObject<HTMLElement | null>; dependencies?: DependencyList },
) {
  useLayoutEffect(() => {
    const ctx = gsap.context(fn, scope.current ?? undefined)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)
}

export { gsap, ScrollTrigger }
