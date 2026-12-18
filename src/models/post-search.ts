export type PostSearchItem = {
  slug: string
  title: string
  description: string
  tags: string[]
  date: string
  readingTime: number
  /** Plain article text. Loaded only when the reader opens search. */
  text?: string
}
