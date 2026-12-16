import { useEffect } from 'react'
import { initSmoothScroll } from './lib/smoothScroll'
import SpaceBackground from './space/SpaceBackground'
import Hero from './hero/Hero'
import { CVSections } from './sections'

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <>
      <SpaceBackground />
      <main className="app-content">
        <Hero />
        <CVSections />
      </main>
    </>
  )
}
