---
name: create-demand
description: Creates a structured project demand from a feature, bug, CMS, UI, quality, docs, or infra request, mapped to this repository architecture. Use this skill whenever the user asks to create a demanda, ticket, issue, spec, task, história, backlog item, or implementation brief, even if they do not say "demand".
---

# Create demand

Turn a request into one demand file that respects `AGENTS.md` and `docs/ARCHITECTURE.md`. Do not implement the change unless the user also asked to implement it.

## Workflow

1. Read `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/DEMANDS.md`, and `docs/demands/TEMPLATE.md`.
2. Inspect the code, routes, services, and tests that the request actually touches. Do not invent layers the repo does not have.
3. If an existing file in `docs/demands/` already covers the same outcome, update that file instead of creating a duplicate.
4. Classify the demand: `feature`, `bug`, `content`, `ui`, `quality`, `docs`, or `infra`.
5. Choose the smallest set of layers that solves the request. A page change usually touches `src/app` data/Content, not a new service. A CMS field change touches `customtypes`, the service mapper, the model, and the UI.
6. Write `docs/demands/YYYY-MM-DD-slug.md` from the template. Fill every section. Use checkboxes for layers, acceptance criteria, and definition of done.
7. Set status to `pronta` only when acceptance criteria are testable and out of scope is explicit. Otherwise keep `rascunho`.
8. Reply with the file path, the type, the layers, and the acceptance criteria. Do not start coding.

## Architecture constraints to encode in the demand

- Routes keep `page.tsx` / `*.data.ts` / `*Content.tsx`.
- Prismic and GitHub access stay in `src/services`.
- `home` and `about` stay required. Portfolio types stay optional with empty states.
- Tests live in `test/unit` mirroring `src/`, or in `test/e2e` when the change is a user flow.
- New public UI needs pt-BR copy, design-system tokens, and a story when the component is public.
- Lint/format stay on Oxc. Quality gate stays at 90% coverage and 80% mutation.

## Quality bar

A good demand can be implemented by another agent without asking what "done" means. Prefer observable criteria such as "`/projects` lists featured projects" or "`npm run test:run` covers the mapper" over vague goals such as "melhorar a página".

See [examples.md](examples.md) for a filled demand.
