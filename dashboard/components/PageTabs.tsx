'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/', label: 'Dashboard' },
  { href: '/tasks', label: 'Tasks' },
]

export function PageTabs() {
  const pathname = usePathname()

  return (
    <div className="bg-warm-white border-b border-warm-border">
      <div className="max-w-screen-2xl mx-auto px-8">
        <ul className="flex justify-center">
          {TABS.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={[
                    'block font-sans text-xs uppercase tracking-[0.12em] px-6 py-3 border-b-2 transition-colors',
                    isActive
                      ? 'border-gold text-charcoal font-semibold'
                      : 'border-transparent text-text-muted hover:text-charcoal hover:border-warm-border',
                  ].join(' ')}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
