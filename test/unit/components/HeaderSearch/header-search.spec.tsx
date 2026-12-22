import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { HeaderSearch } from '@/components/HeaderSearch/header-search'
import { SearchSuggestions } from '@/components/HeaderSearch/search-suggestions'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

const items = [
  {
    slug: 'rate-limiting',
    title: 'Rate Limiting',
    description: 'Como limitar',
    tags: ['backend'],
    date: '2026-01-02',
    readingTime: 4,
  },
]

describe('HeaderSearch', () => {
  it('opens suggestions and the mobile search panel', async () => {
    render(<HeaderSearch items={items} />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir busca' }))
    const input = screen.getAllByLabelText('Procurar artigos')[1]
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'rate' } })

    await waitFor(() => {
      expect(screen.getAllByText('Rate Limiting').length).toBeGreaterThan(0)
    })
  })
})

describe('SearchSuggestions', () => {
  it('shows an empty state and selectable results', () => {
    const onSelect = vi.fn()
    const onHover = vi.fn()

    const { rerender } = render(
      <SearchSuggestions
        id="search"
        items={[]}
        activeIndex={-1}
        onSelect={onSelect}
        onHover={onHover}
      />,
    )
    expect(screen.getByText('Nenhum artigo encontrado.')).toBeInTheDocument()

    rerender(
      <SearchSuggestions
        id="search"
        items={items}
        activeIndex={0}
        onSelect={onSelect}
        onHover={onHover}
      />,
    )
    fireEvent.mouseEnter(screen.getByRole('option'))
    fireEvent.click(screen.getByRole('option'))
    expect(onHover).toHaveBeenCalled()
    expect(onSelect).toHaveBeenCalledWith('rate-limiting')
  })
})
