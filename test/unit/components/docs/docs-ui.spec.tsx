import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PostWithToc } from '@/components/docs/post-with-toc'
import { ReadingProgress } from '@/components/docs/reading-progress'
import { TableOfContents } from '@/components/docs/table-of-contents'

const items = [
  { id: 'intro', text: 'Introdução', level: 2 },
  { id: 'uso', text: 'Uso', level: 2 },
]

describe('article reading UI', () => {
  it('renders the table of contents and reader mode toggle', () => {
    render(
      <PostWithToc items={items}>
        <p>Artigo</p>
      </PostWithToc>,
    )

    expect(screen.getByText('Artigo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Modo leitor' }))
    expect(screen.getByRole('button', { name: 'Modo leitor' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('opens the mobile contents drawer', () => {
    render(<TableOfContents items={items} />)

    fireEvent.click(screen.getByRole('button', { name: /Nesta página/ }))
    expect(screen.getByRole('button', { name: 'Fechar índice' })).toBeVisible()
  })

  it('exposes reading progress', () => {
    render(
      <div id="post-content">
        <p>Texto</p>
      </div>,
    )
    render(<ReadingProgress />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
