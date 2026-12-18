import { GitHubProjectCard } from '@/components/GitHubProjectCard'
import { SectionHeading } from '@/components/SectionHeading'
import type { Repo } from '@/models'
import { GithubService } from '@/services'
import { toSafeHref } from '@/utils'

import type { PrismicSlice } from '../slice.types'
import { getTextField } from '../slice.types'

type GitHubProjectsProps = {
  slice: PrismicSlice
  repos: Repo[]
  githubUrl?: string
}

export const GitHubProjects = ({
  slice,
  repos,
  githubUrl = GithubService.getProfileUrl(),
}: GitHubProjectsProps) => {
  const primary = slice.primary
  const heading = getTextField(primary, 'heading', 'Projetos em destaque')
  const emptyText = getTextField(
    primary,
    'empty_text',
    'Nenhum repositório disponível no momento.',
  )
  const githubLinkLabel = getTextField(
    primary,
    'github_link_label',
    'Visite meu GitHub',
  )
  const layout = getTextField(primary, 'layout', 'grid')
  const safeGithubUrl = toSafeHref(githubUrl, '')

  return (
    <section className="flex flex-col gap-8">
      {heading ? <SectionHeading title={heading} /> : null}

      {repos.length > 0 ? (
        <div
          className={
            layout === 'list'
              ? 'grid grid-cols-1 gap-4'
              : 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
          }
        >
          {repos.map((repo) => (
            <GitHubProjectCard key={repo.id} repo={repo} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted">
          {emptyText}{' '}
          {safeGithubUrl ? (
            <a
              href={safeGithubUrl}
              className="font-semibold text-accent-soft underline decoration-2 underline-offset-4 hover:text-accent"
              rel="noopener noreferrer"
              target="_blank"
            >
              {githubLinkLabel}
            </a>
          ) : null}
        </p>
      )}
    </section>
  )
}

export default GitHubProjects
