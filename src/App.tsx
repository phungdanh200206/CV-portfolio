import { useEffect } from 'react'
import { initSmoothScroll } from './lib/smoothScroll'
import SpaceBackground from './space/SpaceBackground'
import Hero from './hero/Hero'

// <CVSections /> (src/sections) sẽ được thêm sau <Hero /> khi PR các section CV vào main.
export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <>
      <SpaceBackground />
      <main className="app-content">
        <Hero />
      </main>
    </>
  )
}
