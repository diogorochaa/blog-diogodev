import type { RichTextField } from '@prismicio/client'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RichText } from '@/components/RichText/RichText'

afterEach(() => {
  cleanup()
})

const tableField = [
  {
    type: 'paragraph',
    text: 'Comparativo de estado',
    spans: [],
  },
  {
    type: 'table',
    head: [
      {
        cells: [
          {
            type: 'header',
            content: [{ type: 'paragraph', text: 'Context API', spans: [] }],
          },
          {
            type: 'header',
            content: [{ type: 'paragraph', text: 'Zustand', spans: [] }],
          },
        ],
      },
    ],
    body: [
      {
        cells: [
          {
            type: 'data',
            content: [
              { type: 'paragraph', text: 'Necessita Provider', spans: [] },
            ],
          },
          {
            type: 'data',
            content: [{ type: 'paragraph', text: 'Não', spans: [] }],
          },
        ],
      },
    ],
  },
] as unknown as RichTextField

describe('RichText', () => {
  it('renders Prismic table blocks responsively', () => {
    render(<RichText field={tableField} />)

    const table = screen.getByRole('table')

    expect(screen.getByText('Comparativo de estado')).toBeInTheDocument()
    expect(
      within(table).getByRole('columnheader', { name: 'Context API' }),
    ).toBeInTheDocument()
    expect(
      within(table).getByRole('columnheader', { name: 'Zustand' }),
    ).toBeInTheDocument()
    expect(within(table).getByText('Necessita Provider')).toBeInTheDocument()
    expect(within(table).getByText('Não')).toBeInTheDocument()
  })

  it('renders markdown table text as a responsive table', () => {
    render(
      <RichText
        field={
          [
            {
              type: 'paragraph',
              text: [
                '| Context API | Zustand |',
                '| --- | --- |',
                '| API nativa | API minimalista |',
              ].join('\n'),
              spans: [],
            },
          ] as unknown as RichTextField
        }
      />,
    )

    const table = screen.getByRole('table')

    expect(
      within(table).getByRole('columnheader', { name: 'Context API' }),
    ).toBeInTheDocument()
    expect(
      within(table).getByRole('columnheader', { name: 'Zustand' }),
    ).toBeInTheDocument()
    expect(within(table).getByText('API minimalista')).toBeInTheDocument()
  })

  it('renders images and keeps animated GIFs untouched', () => {
    render(
      <RichText
        field={
          [
            {
              type: 'image',
              url: 'https://images.prismic.io/blog/demo.gif?auto=format%2Ccompress&w=600',
              alt: 'Demo animada',
              copyright: 'Fonte: teste',
              dimensions: { width: 600, height: 300 },
            },
            {
              type: 'image',
              url: 'javascript:alert(1)',
              alt: 'bad',
              dimensions: { width: 1, height: 1 },
            },
            {
              type: 'image',
              url: 'https://evil.example/tracker.gif',
              alt: 'tracker',
              dimensions: { width: 1, height: 1 },
            },
          ] as unknown as RichTextField
        }
      />,
    )

    const image = screen.getByRole('img', { name: 'Demo animada' })

    expect(image.getAttribute('src')).toBe(
      'https://images.prismic.io/blog/demo.gif?w=600',
    )
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(screen.getByText('Fonte: teste')).toBeInTheDocument()
    expect(screen.queryByAltText('bad')).not.toBeInTheDocument()
    expect(screen.queryByAltText('tracker')).not.toBeInTheDocument()
  })

  it('does not inject embed HTML from the CMS', () => {
    render(
      <RichText
        field={
          [
            {
              type: 'embed',
              oembed: {
                embed_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                title: 'Video seguro',
                provider_name: 'YouTube',
                html: '<iframe src="https://evil.example"></iframe><script>alert(1)</script>',
              },
            },
            {
              type: 'embed',
              oembed: {
                embed_url: 'javascript:alert(1)',
                title: 'Embed ruim',
                html: '<img src=x onerror=alert(1)>',
              },
            },
          ] as unknown as RichTextField
        }
      />,
    )

    expect(screen.getByRole('link', { name: 'Video seguro' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    )
    expect(screen.queryByTitle('Video seguro')).not.toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(document.querySelector('script')).toBeNull()
    expect(screen.queryByText('Embed ruim')).not.toBeInTheDocument()
  })

  it('renders note labels as block callouts outside paragraphs', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <RichText
        field={
          [
            {
              type: 'paragraph',
              text: 'cuidado com isso',
              spans: [
                {
                  type: 'label',
                  start: 0,
                  end: 16,
                  data: { label: 'note' },
                },
              ],
            },
            {
              type: 'paragraph',
              text: 'Antes nota depois',
              spans: [
                {
                  type: 'label',
                  start: 6,
                  end: 10,
                  data: { label: 'note' },
                },
              ],
            },
          ] as unknown as RichTextField
        }
      />,
    )

    expect(screen.getAllByText('Nota').length).toBeGreaterThan(0)
    expect(screen.getByText('cuidado com isso')).toBeInTheDocument()
    expect(screen.getByText(/Antes/)).toBeInTheDocument()
    expect(screen.getByText(/depois/)).toBeInTheDocument()
    expect(document.querySelector('p div, p p')).toBeNull()
    expect(
      consoleError.mock.calls.some((args) =>
        String(args[0]).includes('cannot'),
      ),
    ).toBe(false)

    consoleError.mockRestore()
  })
})
