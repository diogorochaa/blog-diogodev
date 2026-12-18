'use client'

import { BookOpen } from '@phosphor-icons/react'

type ReaderModeToggleProps = {
  active: boolean
  onToggle: () => void
}

export const ReaderModeToggle = ({
  active,
  onToggle,
}: ReaderModeToggleProps) => {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      title="Esconde o índice lateral; ele reaparece ao passar o mouse na borda esquerda"
      className={`pixel-label inline-flex min-h-11 items-center gap-2 border-2 px-4 text-[10px] transition-colors motion-reduce:transition-none ${
        active
          ? 'border-accent bg-accent text-bg'
          : 'border-line-strong bg-surface text-ink hover:border-accent hover:text-accent'
      }`}
    >
      <BookOpen size={18} aria-hidden />
      Modo leitor
    </button>
  )
}
