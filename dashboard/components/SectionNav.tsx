'use client'

import { useEffect, useRef, useState } from 'react'

const SECTIONS = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'performance', label: 'Performance' },
  { id: 'style-detail', label: 'Style Detail' },
]

export function SectionNav() {
  const [active, setActive] = useState<string>('briefing')
  const observerRef = useRef<IntersectionObserver | null>(null)

  useEffect(() => {
    const sectionEls = SECTIONS.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[]

    observerRef.current = new IntersectionObserver(
      (entries) => {
        // Find the topmost visible section
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActive(visible[0].target.id)
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    )

    sectionEls.forEach((el) => observerRef.current!.observe(el))
    return () => observerRef.current?.disconnect()
  }, [])

  function scrollTo(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    const offset = 96 // header (~72px) + nav (~40px) + breathing room
    const top = el.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <nav className="sticky top-0 z-40 bg-warm-white border-b border-warm-border">
      <div className="max-w-screen-2xl mx-auto px-8">
        <ul className="flex gap-0 justify-center">
          {SECTIONS.map(({ id, label }) => {
            const isActive = active === id
            return (
              <li key={id}>
                <button
                  onClick={() => scrollTo(id)}
                  className={[
                    'font-sans text-xs uppercase tracking-[0.12em] px-5 py-3 border-b-2 transition-colors',
                    isActive
                      ? 'border-gold text-charcoal font-semibold'
                      : 'border-transparent text-text-muted hover:text-charcoal hover:border-warm-border',
                  ].join(' ')}
                >
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
