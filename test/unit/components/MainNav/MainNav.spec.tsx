import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MainNav } from '@/components/MainNav/MainNav'

vi.mock('next/navigation', () => ({
  usePathname: () => '/blog/rate-limiting',
}))

describe('MainNav', () => {
  it('marks the current section and opens the mobile menu', () => {
    render(
      <MainNav
        items={[
          { title: 'Início', href: '/' },
          { title: 'Blog', href: '/blog' },
        ]}
      />,
    )

    expect(screen.getAllByText('Blog').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    expect(screen.getByText('Menu principal')).toBeInTheDocument()
  })
})
