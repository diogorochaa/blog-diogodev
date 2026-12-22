# Example demand

Request: "quero filtrar projetos por tecnologia na página /projects"

File: `docs/demands/2026-12-22-filtro-projetos-tecnologia.md`

```markdown
# Filtrar projetos por tecnologia

- Status: pronta
- Tipo: feature
- Data: 2026-12-22
- Pedido original: quero filtrar projetos por tecnologia na página /projects

## Resultado

Em `/projects`, a pessoa escolhe uma tecnologia e vê só os projetos do Prismic que a possuem. Sem filtro, a lista atual permanece.

## Contexto

Projetos já expõem `technologies` no modelo `ProjectContent`. A listagem vive em `src/app/projects`.

## Camadas

- [x] `src/app`
- [ ] `src/lib`
- [ ] `src/services`
- [ ] `src/models`
- [x] `src/components`
- [ ] `src/slices`
- [ ] `src/utils`
- [ ] `src/config`
- [ ] `customtypes`
- [x] `test`
- [ ] docs / CI

## Arquivos prováveis

- `src/app/projects/projects.data.ts`
- `src/app/projects/ProjectsPageContent.tsx`
- `test/unit/app/projects/projects.data.spec.ts`

## Critérios de aceite

- [ ] Sem query, `/projects` mostra a lista atual
- [ ] Com uma tecnologia existente, só entram projetos que a contenham
- [ ] Tecnologia inexistente mostra empty state em pt-BR
- [ ] Repositórios do GitHub continuam visíveis e não somem com o filtro de projetos Prismic

## Testes

- Unitário: `test/unit/app/projects/projects.data.spec.ts`
- E2E: não se aplica se a data layer cobrir o filtro; adicionar E2E só se a interação de UI for o comportamento principal
- Story: não

## Impactos

- SEO / URLs: filtro por query string não cria URL canônica nova
- Cache / revalidate: inalterado, `revalidate = 60`
- Conteúdo opcional / empty state: lista vazia usa o empty state retro já existente
- Acessibilidade / pt-BR: controle do filtro com label visível

## Fora de escopo

- Filtro de repositórios GitHub
- Novo custom type
- Busca full-text

## Riscos

- Query string pode ser indexada: manter canonical em `/projects`

## Definition of done

- [ ] Critérios de aceite atendidos
- [ ] Testes combinados passando
- [ ] `npm run check`
- [ ] Docs atualizadas se a mudança alterar rota, serviço, CMS ou qualidade
```
