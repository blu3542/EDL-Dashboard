'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/', label: 'Dashboard' },
  { href: '/tasks', label: 'Tasks' },
]

export function HeaderTabs() {
  const pathname = usePathname()

  return (
    <ul className="flex">
      {TABS.map(({ href, label }) => {
        const isActive = pathname === href
        return (
          <li key={href}>
            <Link
              href={href}
              className={[
                'block font-sans text-xs uppercase tracking-[0.12em] px-4 py-2 border-b-2 transition-colors',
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
  )
}
