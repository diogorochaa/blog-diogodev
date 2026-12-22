import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Reveal } from '@/components/Reveal/Reveal'

describe('Reveal', () => {
  it('renders its children and never hides content without scroll support', () => {
    render(
      <Reveal delay={120}>
        <p>Conteúdo</p>
      </Reveal>,
    )

    const content = screen.getByText('Conteúdo')

    expect(content).toBeVisible()
    expect(content.parentElement?.dataset.state).toBeUndefined()
    expect(
      content.parentElement?.style.getPropertyValue('--reveal-delay'),
    ).toBe('120ms')
  })
})
