'use client'

import { useEffect, useState } from 'react'

type ReadingProgressProps = {
  containerId?: string
}

const clamp = (value: number) => Math.min(100, Math.max(0, value))

export const ReadingProgress = ({
  containerId = 'post-content',
}: ReadingProgressProps) => {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const container = document.getElementById(containerId)

      if (!container) {
        return
      }

      const rect = container.getBoundingClientRect()
      const total = rect.height - window.innerHeight

      setProgress(total <= 0 ? 100 : clamp((-rect.top / total) * 100))
    }

    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) {
        window.cancelAnimationFrame(frame)
      }
    }
  }, [containerId])

  return (
    <div
      role="progressbar"
      aria-label="Progresso de leitura"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 bg-transparent"
    >
      <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
    </div>
  )
}
