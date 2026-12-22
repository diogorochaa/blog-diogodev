# AGENTS.md

Instruções para agentes de código neste repositório. A arquitetura completa está em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Demandas seguem [`docs/DEMANDS.md`](docs/DEMANDS.md) e o template [`docs/demands/TEMPLATE.md`](docs/demands/TEMPLATE.md).

## O que é o projeto

Portfolio e blog **Diogo FC: Career Mode**: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4 e conteúdo no Prismic. A UI é um jogo de futebol 16-bit original. Textos fixos da interface ficam em pt-BR.

## Como trabalhar

1. Leia este arquivo e `docs/ARCHITECTURE.md` antes de alterar código.
2. Se o pedido for uma demanda (feature, bug, issue, spec, ticket), use a skill `create-demand` e grave o arquivo em `docs/demands/`.
3. Implemente só o que a demanda delimita. Preserve o split de camadas abaixo.
4. Teste o que mudar. Espelhe o caminho de `src/` em `test/unit/`.
5. Rode `npm run check`. Se a mudança tocar comportamento, rode também `npm run test:run`.
6. Pedido de limpeza, código sujo, lint ou arquivos mortos: use a skill `repo-hygiene`.
7. Não faça commit nem push sem pedido explícito.
8. Não leia, imprima nem commite `.env`, tokens ou secrets. Use `.env.example` como contrato.

## Camadas

Dependência permitida (de cima para baixo):

```
src/app  →  src/lib  →  src/services  →  src/models
   ↓           ↓              ↓
src/components / src/slices / src/utils / src/config
```

| Pasta            | Responsabilidade                                 | Não fazer                                                                        |
| ---------------- | ------------------------------------------------ | -------------------------------------------------------------------------------- |
| `src/app`        | Rotas, metadata, SEO de página, orquestração     | Fetch direto ao Prismic/GitHub; JSX de seção inteira em `page.tsx`               |
| `src/lib`        | Composição entre rotas (`player`, `seo`, `blog`) | Conhecer detalhes de HTTP                                                        |
| `src/services`   | I/O e mapeamento Prismic/GitHub                  | Renderizar UI                                                                    |
| `src/models`     | Contratos internos                               | Importar Next, React ou clients                                                  |
| `src/components` | UI reutilizável                                  | Buscar dados, salvo wrappers já existentes (`Header`, `Footer`, `SliceRenderer`) |
| `src/slices`     | Blocos da Slice Zone                             | Queries livres ou CSS arbitrário vindos do CMS                                   |
| `src/utils`      | Funções puras                                    | I/O                                                                              |
| `src/config`     | Constantes de site e navegação fixa              | Dados editoriais                                                                 |
| `customtypes`    | Modelos Prismic versionados                      | Criar tipo novo sem rota, serviço e fallback                                     |

Alias de import: `@/` aponta para `src/`. Serviços entram por `@/services`.

## Split de rota

Cada rota pública usa:

- `page.tsx` — resolve params, chama data layer, `notFound()` quando couber, renderiza o Content
- `*.data.ts` — busca e prepara dados, metadata e JSON-LD
- `*Content.tsx` — apresentação com props prontas
- `*.constants.ts` / `*.types.ts` — constantes e contratos locais quando existirem

`page.tsx` não busca dados na mão e não monta a página inteira. Exemplo: `src/app/about/page.tsx` + `about.data.ts` + `AboutPageContent.tsx`.

Rotas com conteúdo usam `export const revalidate = 60`. Conteúdo Prismic em produção usa a tag `prismic`. Webhook: `POST /api/revalidate`.

## Conteúdo

- `home` e `about` são obrigatórios. Falha se não existirem.
- `profile`, `project`, `career`, `interest` e `page` são opcionais. Sem o documento, a seção some ou mostra estado vazio. O build continua.
- Posts: `/blog/<uid>`. Páginas editoriais: `/pages/<uid>`. URLs antigas de post redirecionam com 308.
- Rich text do Prismic renderiza em `src/components/RichText`. Slice Zone renderiza em `SliceRenderer`.
- `GithubService` é a única integração com a API do GitHub. Componentes recebem dados já normalizados.
- Links externos passam por `toSafeHref`.

## UI

- Tokens em `styles/tailwind-theme.css`. Não espalhar hex solto.
- Componentes base do design system: `PixelButton`, `RetroBadge`, `GameSection`, `PixelSprite`, `PlayerCard`, `ScoreBoard`, `MatchCard`, `CareerTimeline`, `TrophyCard`, `StageNav`, `Breadcrumbs`, `GameOver`.
- Novo componente: `Name.tsx`, `Name.types.ts`, `index.ts`, e `Name.stories.tsx` quando for UI pública.
- Animações usam `steps()` e respeitam `prefers-reduced-motion`.
- `font-pixel` (Jersey 10) só em labels, menus e placares.

## Testes e qualidade

- Unitários: `test/unit/**` espelhando `src/`. Import com `@/`.
- E2E: `test/e2e/`. Relatórios, temps e o incremental do Stryker ficam em `test/`, não na raiz.
- Cobertura mínima: 90% em lines, branches, functions e statements.
- Mutation mínima: 60%. E2E e unitários: 100% de passagem.
- Lint: Oxlint. Format: Oxfmt. Não reintroduzir Biome.

```bash
npm run check          # typecheck + oxlint + oxfmt --check
npm run test:run
npm run test:e2e
npm run build
```

Mudança de UI: conferir a rota no browser, incluindo empty state quando a demanda tocar conteúdo opcional.

## Demandas

Grave cada demanda em `docs/demands/YYYY-MM-DD-slug.md` usando o template. A demanda precisa dizer o tipo, as camadas afetadas, os arquivos, os critérios de aceite, os testes e o que fica de fora. Não implemente uma demanda só porque ela foi escrita, a menos que o pedido seja implementar.

## Docs a manter alinhadas

- `README.md` — setup, rotas, CMS e comandos
- `docs/ARCHITECTURE.md` — camadas e decisões
- `docs/DEMANDS.md` — ciclo de demanda
- `test/TESTING.md` — testes e quality gate
- `src/storybook/docs/` — catálogo visual do Storybook

