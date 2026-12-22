import type { PostSearchItem } from '@/models/post-search'

import { normalizeSearchText } from './normalizeSearchText'

const DEFAULT_LIMIT = 6
const MIN_QUERY_LENGTH = 2
const STOPWORDS = new Set([
  'a',
  'as',
  'ao',
  'aos',
  'com',
  'da',
  'das',
  'de',
  'do',
  'dos',
  'e',
  'em',
  'na',
  'nas',
  'no',
  'nos',
  'o',
  'os',
  'para',
  'por',
  'que',
  'se',
  'um',
  'uma',
])

type RankedItem = {
  item: PostSearchItem
  score: number
  matchedTokens: number
}

const tokenizeQuery = (normalizedQuery: string) => {
  return normalizedQuery
    .split(/[^a-z0-9]+/)
    .filter(
      (token) => token.length >= MIN_QUERY_LENGTH && !STOPWORDS.has(token),
    )
}

const fieldContainsToken = (field: string, token: string) => {
  return field.split(/[^a-z0-9]+/).some((word) => word.includes(token))
}

const getTokenScore = (item: PostSearchItem, token: string) => {
  const title = normalizeSearchText(item.title)
  const description = normalizeSearchText(item.description)
  const tags = normalizeSearchText(item.tags.join(' '))
  const text = normalizeSearchText(item.text ?? '')

  let score = 0

  if (fieldContainsToken(title, token)) {
    score += 8
  }

  if (fieldContainsToken(tags, token)) {
    score += 5
  }

  if (fieldContainsToken(description, token)) {
    score += 3
  }

  if (fieldContainsToken(text, token)) {
    score += 1
  }

  return score
}

const getPhraseBonus = (item: PostSearchItem, normalizedQuery: string) => {
  const title = normalizeSearchText(item.title)
  const description = normalizeSearchText(item.description)
  const tags = normalizeSearchText(item.tags.join(' '))
  const text = normalizeSearchText(item.text ?? '')

  let bonus = 0

  if (title.includes(normalizedQuery)) {
    bonus += 20
  }

  if (tags.includes(normalizedQuery)) {
    bonus += 10
  }

  if (description.includes(normalizedQuery)) {
    bonus += 6
  }

  if (text.includes(normalizedQuery)) {
    bonus += 2
  }

  return bonus
}

const rankItems = (
  items: PostSearchItem[],
  normalizedQuery: string,
  tokens: string[],
  requireAllTokens: boolean,
): RankedItem[] => {
  return items
    .map((item) => {
      let score = getPhraseBonus(item, normalizedQuery)
      let matchedTokens = 0

      for (const token of tokens) {
        const tokenScore = getTokenScore(item, token)

        if (tokenScore > 0) {
          matchedTokens += 1
          score += tokenScore
        } else if (requireAllTokens) {
          return { item, score: 0, matchedTokens: 0 }
        }
      }

      if (matchedTokens === 0 && score === 0) {
        return { item, score: 0, matchedTokens: 0 }
      }

      return {
        item,
        score: score + matchedTokens,
        matchedTokens,
      }
    })
    .filter(({ score }) => score > 0)
}

const sortRanked = (left: RankedItem, right: RankedItem) => {
  if (right.matchedTokens !== left.matchedTokens) {
    return right.matchedTokens - left.matchedTokens
  }

  if (right.score !== left.score) {
    return right.score - left.score
  }

  return (
    new Date(right.item.date).getTime() - new Date(left.item.date).getTime()
  )
}

export const searchPosts = (
  items: PostSearchItem[],
  query: string,
  limit = DEFAULT_LIMIT,
) => {
  const normalizedQuery = normalizeSearchText(query)

  if (normalizedQuery.length < MIN_QUERY_LENGTH) {
    return []
  }

  const tokens = tokenizeQuery(normalizedQuery)

  if (tokens.length === 0) {
    return []
  }

  const strictMatches = rankItems(items, normalizedQuery, tokens, true)
  const matches =
    strictMatches.length > 0
      ? strictMatches
      : rankItems(items, normalizedQuery, tokens, false)

  return matches
    .toSorted(sortRanked)
    .slice(0, limit)
    .map(({ item }) => item)
}
