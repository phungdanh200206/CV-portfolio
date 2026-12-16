import { useEffect } from 'react'
import { initSmoothScroll } from './lib/smoothScroll'

/**
 * Khung trang. Các thread khác thay phần placeholder bằng:
 *   import SpaceBackground from './space/SpaceBackground' // canvas fixed, z-index 0
 *   import Hero from './hero/Hero'
 *   import { CVSections } from './sections'
 * rồi render: <SpaceBackground /> + <main className="app-content"><Hero /><CVSections /></main>
 */
export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <>
      {/* <SpaceBackground /> */}
      <main className="app-content">
        {/* <Hero /> */}
        <section className="placeholder" id="hero">
          <div>
            <span className="tag">Portfolio · 2026</span>
            <h1>Phùng Thế Danh</h1>
            <p>Data Analyst Intern — Fintech &amp; Digital Finance</p>
          </div>
        </section>
        {/* <CVSections /> */}
      </main>
    </>
  )
}
