import { cache } from 'react'

import type { GithubProfile, GithubStats, Repo } from '@/models'

import {
  GITHUB_API_BASE_URL,
  GITHUB_RECENT_REPOS_LIMIT,
  GITHUB_TOP_LANGUAGES_LIMIT,
  GITHUB_USER,
  githubFetchOptions,
  profileFallback,
} from './github-service.constants'

const GITHUB_USERNAME_PATTERN =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/

const GITHUB_HTML_URL_PATTERN = /^https:\/\/github\.com\//i
const GITHUB_AVATAR_URL_PATTERN =
  /^https:\/\/avatars\.githubusercontent\.com\//i

export const resolveGithubUsername = (user?: string) => {
  const candidate = user?.trim() ?? ''
  return GITHUB_USERNAME_PATTERN.test(candidate) ? candidate : GITHUB_USER
}

const asNullableString = (value: unknown) => {
  if (value === undefined || value === null) {
    return null
  }

  return typeof value === 'string' ? value : undefined
}

const toGithubProfile = (value: unknown): GithubProfile | null => {
  if (!value || typeof value !== 'object') {
    return null
  }

  const profile = value as Record<string, unknown>
  const name = asNullableString(profile.name)
  const company = asNullableString(profile.company)
  const location = asNullableString(profile.location)
  const bio = asNullableString(profile.bio)

  if (
    typeof profile.avatar_url !== 'string' ||
    name === undefined ||
    company === undefined ||
    location === undefined ||
    bio === undefined ||
    typeof profile.public_repos !== 'number' ||
    typeof profile.followers !== 'number'
  ) {
    return null
  }

  return {
    avatar_url: GITHUB_AVATAR_URL_PATTERN.test(profile.avatar_url)
      ? profile.avatar_url
      : '',
    name: name ?? '',
    company,
    location,
    bio,
    public_repos: profile.public_repos,
    followers: profile.followers,
  }
}

const isRepoArray = (value: unknown): value is Repo[] => {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      if (!item || typeof item !== 'object') {
        return false
      }

      const repo = item as Record<string, unknown>

      return (
        typeof repo.id === 'number' &&
        typeof repo.name === 'string' &&
        typeof repo.html_url === 'string' &&
        GITHUB_HTML_URL_PATTERN.test(repo.html_url)
      )
    })
  )
}

const fetchProfile = cache(
  async (user: string = GITHUB_USER): Promise<GithubProfile | null> => {
    const resolvedUser = resolveGithubUsername(user)

    try {
      const response = await fetch(
        `${GITHUB_API_BASE_URL}/users/${encodeURIComponent(resolvedUser)}`,
        githubFetchOptions,
      )

      if (!response.ok) {
        return null
      }

      const data: unknown = await response.json()

      return toGithubProfile(data)
    } catch {
      return null
    }
  },
)

/** One request feeds both the recent repos list and the aggregated stats. */
const fetchOwnedRepos = cache(
  async (user: string = GITHUB_USER): Promise<Repo[] | null> => {
    const resolvedUser = resolveGithubUsername(user)

    try {
      const response = await fetch(
        `${GITHUB_API_BASE_URL}/users/${encodeURIComponent(resolvedUser)}/repos?type=owner&sort=updated&per_page=100`,
        githubFetchOptions,
      )

      if (!response.ok) {
        return null
      }

      const data: unknown = await response.json()

      return isRepoArray(data) ? data : null
    } catch {
      return null
    }
  },
)

export const buildGithubStats = (
  profile: GithubProfile | null,
  repos: Repo[] | null,
): GithubStats => {
  const sourceRepos = (repos ?? []).filter((repo) => !repo.fork)
  const languageCount = new Map<string, number>()

  for (const repo of sourceRepos) {
    if (repo.language) {
      languageCount.set(
        repo.language,
        (languageCount.get(repo.language) ?? 0) + 1,
      )
    }
  }

  return {
    isAvailable: profile !== null,
    publicRepos: profile?.public_repos ?? 0,
    followers: profile?.followers ?? 0,
    totalStars: sourceRepos.reduce(
      (total, repo) => total + (repo.stargazers_count ?? 0),
      0,
    ),
    totalForks: sourceRepos.reduce(
      (total, repo) => total + (repo.forks_count ?? 0),
      0,
    ),
    topLanguages: Array.from(languageCount, ([name, count]) => ({
      name,
      repos: count,
    }))
      .sort(
        (first, second) =>
          second.repos - first.repos || first.name.localeCompare(second.name),
      )
      .slice(0, GITHUB_TOP_LANGUAGES_LIMIT),
  }
}

export const GithubService = {
  getProfile: async (user?: string): Promise<GithubProfile> => {
    return (await fetchProfile(resolveGithubUsername(user))) ?? profileFallback
  },
  getRepos: async (
    user?: string,
    limit = GITHUB_RECENT_REPOS_LIMIT,
  ): Promise<Repo[]> => {
    const repos = await fetchOwnedRepos(resolveGithubUsername(user))
    const normalizedLimit = Math.max(1, Math.trunc(limit))

    return (repos ?? []).slice(0, normalizedLimit)
  },
  getStats: async (user?: string): Promise<GithubStats> => {
    const resolvedUser = resolveGithubUsername(user)
    const [profile, repos] = await Promise.all([
      fetchProfile(resolvedUser),
      fetchOwnedRepos(resolvedUser),
    ])

    return buildGithubStats(profile, repos)
  },
  getProfileUrl: (user?: string) =>
    `https://github.com/${resolveGithubUsername(user)}`,
}
