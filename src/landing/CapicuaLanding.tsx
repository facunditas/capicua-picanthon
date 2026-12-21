// src/landing/CapicuaLanding.tsx
import { useEffect, useState } from 'react'
import { LandingNav } from './LandingNav'
import { LandingHeroHow } from './LandingHeroHow'
import { LandingSetupSection } from './LandingSetupSection'
import { LandingFaqFooter } from './LandingFaqFooter'

type SectionId = 'how' | 'setup' | 'faq'

const TRACKED: SectionId[] = ['how', 'setup', 'faq']

/**
 * Tracks which landing section crosses the middle band of the viewport.
 * @returns The id of the section in view, or null when none is (hero, CTA, footer).
 */
function useActiveSection(): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null)
  useEffect(() => {
    const visible = new Set<SectionId>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id as SectionId
          if (e.isIntersecting) visible.add(id)
          else visible.delete(id)
        }
        setActive(TRACKED.find((id) => visible.has(id)) ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const els = TRACKED.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

/**
 * Capicúa landing page: nav, hero with how-it-works, setup and privacy, FAQ, CTA and footer.
 * @returns The full landing page.
 */
export function CapicuaLanding() {
  const activeSection = useActiveSection()
  return (
    <div id="top" className="min-h-dvh bg-cream text-ink">
      <LandingNav activeSection={activeSection} />
      <main>
        <LandingHeroHow />
        <LandingSetupSection />
        <LandingFaqFooter />
      </main>
    </div>
  )
}
