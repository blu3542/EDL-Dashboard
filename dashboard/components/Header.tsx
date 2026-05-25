import Image from 'next/image'
import { HeaderTabs } from './HeaderTabs'

export function Header({ weekEnding }: { weekEnding: string }) {
  const date = new Date(weekEnding + 'T00:00:00')
  const formatted = date.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  return (
    <header className="bg-warm-white border-b border-warm-border">
      <div className="max-w-screen-2xl mx-auto px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="/logo.jpeg"
            alt="évolution Design Lab"
            width={56}
            height={56}
            className="object-contain"
          />
          <div className="border-l border-warm-border pl-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-text-muted font-sans">
              Retail Analytics
            </p>
            <h1 className="font-serif text-xl font-semibold text-charcoal leading-tight">
              Sell-Through Dashboard
            </h1>
            <HeaderTabs />
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-text-muted font-sans">
            Week Ending
          </p>
          <p className="font-serif text-lg font-semibold text-charcoal">
            {formatted}
          </p>
        </div>
      </div>
    </header>
  )
}
