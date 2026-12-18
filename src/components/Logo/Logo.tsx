import Link from 'next/link'

import { PixelSprite } from '@/components/PixelSprite'

export const Logo = () => {
  return (
    <Link
      href="/"
      aria-label="Diogo FC — página inicial"
      className="group inline-flex min-h-11 min-w-0 items-center gap-3"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface transition-transform duration-500 ease-(--ease-apple) group-hover:scale-105 motion-reduce:transition-none">
        <PixelSprite name="crest" scale={3} />
      </span>
      <span className="truncate text-base font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
        Diogo <span className="text-accent">FC</span>
      </span>
    </Link>
  )
}
