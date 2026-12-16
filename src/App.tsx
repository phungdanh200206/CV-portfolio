import { useEffect, useRef } from 'react'
import { initSmoothScroll, getLenis, ScrollTrigger } from './lib/smoothScroll'
import SpaceBackground from './space/SpaceBackground'
import Hero from './hero/Hero'
import { CVSections } from './sections'
import { useLang, type Lang } from './i18n/lang'
import LangToggle from './ui/LangToggle'
import ScrollRail from './ui/ScrollRail'
import Cursor from './ui/Cursor'

export default function App() {
  const { lang, setLang } = useLang()
  const savedY = useRef<number | null>(null)

  useEffect(() => initSmoothScroll(), [])

  // Đổi ngôn ngữ: làm mờ nội dung, dựng lại các section (để hiệu ứng GSAP bám vào chữ mới),
  // rồi đưa người xem về đúng chỗ đang đọc.
  const switchLang = (l: Lang) => {
    if (l === lang || savedY.current !== null) return
    savedY.current = window.scrollY
    document.documentElement.classList.add('lang-fade')
    window.setTimeout(() => setLang(l), 260)
  }

  useEffect(() => {
    const y = savedY.current
    if (y === null) return
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
      ScrollTrigger.update()
      savedY.current = null
      document.documentElement.classList.remove('lang-fade')
    })
  }, [lang])

  return (
    <>
      <SpaceBackground />
      <main className="app-content" key={lang}>
        <Hero />
        <CVSections />
      </main>
      <LangToggle onSwitch={switchLang} />
      <ScrollRail />
      <Cursor />
    </>
  )
}
