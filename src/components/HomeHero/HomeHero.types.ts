import type { PlayerIdentity } from '@/utils/player-identity'

export type HomeHeroShortcut = {
  label: string
  hint: string
  href: string
}

export type HomeHeroFeatured = {
  title: string
  description: string
  href: string
  readingTime: number
  tag?: string
}

export type HomeHeroProps = {
  identity: PlayerIdentity
  badge: string
  title: string
  subtitle: string
  menuItems: HomeHeroShortcut[]
  featured?: HomeHeroFeatured
}
