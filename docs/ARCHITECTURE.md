# Arquitetura

Documento de referência da arquitetura do Blog DiogoDev. Agentes devem seguir [`AGENTS.md`](../AGENTS.md). Demandas devem nascer de [`DEMANDS.md`](DEMANDS.md).

## Visão

O site é um App Router estático/ISR. O Prismic é a fonte de verdade editorial. O GitHub entra só como dado complementar de perfil e repositórios. A apresentação é independente do CMS: serviços mapeiam documentos para modelos internos, a data layer da rota prepara props, e os componentes renderizam.

```
Browser
  → src/app (rota)
    → *.data.ts
      → src/lib (player, seo, blog)
        → src/services (Post, Content, Portfolio, Github)
          → Prismic / GitHub
      → src/models
    → *Content.tsx
      → src/components
      → SliceRenderer → src/slices
```

## Pastas

```
src/app/                 rotas, layouts, API, sitemap, robots
src/components/          UI reutilizável e design system
src/slices/              blocos Prismic (model.json + index.tsx)
src/services/            I/O e mapeamento
src/lib/                 composição de domínio entre rotas
src/models/              contratos internos
src/utils/               funções puras
src/config/              site e navegação fixa
src/storybook/           docs e mocks do Storybook
customtypes/             modelos Prismic
styles/                  Tailwind v4 e tema
test/unit/               Vitest, espelhando src/
test/e2e/                Playwright
docs/                    arquitetura e demandas
```

## Camada de rota

`page.tsx` é orquestrador. Ele:

1. exporta `revalidate` quando a página depende de CMS
2. resolve `params` com o helper tipado do Next (`PageProps<'/rota'>`)
3. chama funções de `*.data.ts`
4. chama `notFound()` ou redirect quando o recurso não existe
5. entrega props prontas para `*Content.tsx`

`*.data.ts` concentra busca, metadata e JSON-LD. `*Content.tsx` não busca dados.

Rotas atuais:

| Rota              | Data layer                  | Content                                            |
| ----------------- | --------------------------- | -------------------------------------------------- |
| `/`               | `src/app/home.data.ts`      | `HomePageContent.tsx`                              |
| `/about`          | `about/about.data.ts`       | `AboutPageContent.tsx`                             |
| `/projects`       | `projects/projects.data.ts` | `ProjectsPageContent.tsx`                          |
| `/projects/[uid]` | `[uid]/project.data.ts`     | `ProjectPageContent.tsx`                           |
| `/career`         | `career/career.data.ts`     | `CareerPageContent.tsx`                            |
| `/blog` e filhos  | `blog/*.data.ts`            | `PostPageContent.tsx` e arquivo                    |
| `/pages/[uid]`    | `pages/[uid]/page.data.ts`  | `EditorialPageContent.tsx`                         |
| `/[slug]`         | —                           | redirect 308 para `/blog/[slug]` se o post existir |

APIs:

- `POST /api/revalidate` — webhook Prismic com `Authorization: Bearer`
- preview e exit-preview — fluxo de preview do Prismic
- `GET /api/search-index` — índice da busca do header

## Serviços

Exportados por `src/services/index.ts`:

| Serviço            | Tipos Prismic / fonte                      | Contrato                                                |
| ------------------ | ------------------------------------------ | ------------------------------------------------------- |
| `PostService`      | `post`                                     | lista, slug, slugs, paginação                           |
| `ContentService`   | `home`, `about`, `page`                    | conteúdo obrigatório de home/about e páginas editoriais |
| `PortfolioService` | `profile`, `project`, `career`, `interest` | tipos opcionais; ausência não derruba o build           |
| `GithubService`    | API REST pública                           | perfil, repositórios, URL do perfil                     |

Regras:

- Mapear `PrismicDocument` para modelo interno dentro do serviço.
- `home` e `about` falham se o documento não existir.
- Tipos opcionais retornam `null` ou lista vazia.
- Retry único para falha de rede no Prismic.
- Em produção, falha de rede com config válida é fail-fast.
- Em desenvolvimento, lista vazia com warning é aceitável para posts.
- Cache de leitura usa `react` `cache` quando a mesma query se repete no request.
- Componentes não importam o client do Prismic nem `fetch` da API do GitHub.

## Lib

- `src/lib/player` — identidade compartilhada: `profile` primeiro, GitHub como fallback de nome/avatar, links do `siteConfig` enquanto o profile não tem redes.
- `src/lib/seo` — metadata, Open Graph e helpers de 404.
- `src/lib/blog` — tags do arquivo e numeração de stages (post mais antigo = Stage 01).

Use `lib` quando duas ou mais rotas precisarem da mesma composição. Se for uma função pura de transformação, ela pertence a `utils`.

## Modelos

`src/models` descreve o que a UI consome: `BlogPost`, `HomeContent`, `PageContent`, `ProfileContent`, `ProjectContent`, `CareerEntry`, `Interest`, stats do GitHub e navegação. Tipos brutos do Prismic ficam ao lado do serviço (`*.types.ts` do serviço), não nos componentes.

## Componentes e slices

Componentes públicos têm pasta própria, types e barrel. Subcomponentes ficam em `components/<Nome>/components/`.

Wrappers async já existentes:

- `Header` busca índice de posts e páginas do header; `HeaderShell` recebe dados prontos.
- `Footer` busca páginas do footer; `FooterShell` recebe links prontos.
- `SliceRenderer` busca `PostService` ou `GithubService` só quando o slice dinâmico precisa.

Slice novo exige:

1. pasta em `src/slices/<Name>/` com `model.json` e `index.tsx`
2. registro em `src/slices/index.ts`
3. uso pelo `SliceRenderer` ou pelas zonas que já renderizam slices
4. teste em `test/unit/slices/` quando houver lógica

O CMS controla texto, ordem, limite, fonte e layout. Ele não executa query livre nem CSS arbitrário.

## Conteúdo e URLs

| Tipo       | Cardinalidade | URL               | Obrigatório |
| ---------- | ------------- | ----------------- | ----------- |
| `home`     | single        | `/`               | sim         |
| `about`    | single        | `/about`          | sim         |
| `profile`  | single        | identidade        | não         |
| `post`     | repeatable    | `/blog/<uid>`     | não         |
| `project`  | repeatable    | `/projects/<uid>` | não         |
| `career`   | repeatable    | `/career`         | não         |
| `interest` | repeatable    | seção da home     | não         |
| `page`     | repeatable    | `/pages/<uid>`    | não         |

`post` e `page` são tipos distintos. Header e footer misturam links fixos de `src/config/nav.ts` com páginas `show_in_header` / `show_in_footer`, ordenadas por `nav_order` / `footer_order` e depois pelo label em pt-BR.

## SEO

- Metadata compartilhada em `src/lib/seo/buildMetadata.ts`
- JSON-LD via `src/components/JsonLd`
- `src/app/sitemap.ts` e `src/app/robots.ts`
- `NEXT_PUBLIC_SITE_URL` obrigatória em produção
- Open Graph e Twitter images nas rotas que já as definem

## Design system

Tema em `styles/tailwind-theme.css`. O `body` é o gramado. Leitura fica em `.pixel-frame` ou `.hud-glass`. Texto sobre a grama usa `.on-pitch`, `.on-pitch-soft` ou `.hud-title`.

Fontes: Manrope (texto), Sora (títulos), Jersey 10 (`font-pixel`) só em labels, menus e placares.

## Qualidade

Pipeline: lint e typecheck em paralelo; em seguida unitários, mutação, E2E e build. A mutação não espera os unitários. Relatórios e caches de teste ficam em `test/`. A CI reusa cache de npm, Vite, Next.js, Playwright e do arquivo incremental do Stryker.

Comandos: `npm run check`, `npm run test:run`, `npm run test:coverage`, `npm run test:e2e`, `npm run build`.

Cobertura mede `src` e exige 90%. Mutação exige 80% e cobre só as regras de negócio listadas em `test/stryker.config.mjs`.

## Decisões que demandas não devem reabrir sem motivo

- Sem CMS além do Prismic para conteúdo editorial.
- Sem segundo client GitHub.
- Sem testes colocados ao lado do source: testes vivem em `test/`.
- Sem Biome: lint e format são Oxc.
- Tipos opcionais do portfólio não podem tornar `home`/`about` opcionais.
- Arte e metáforas de jogo são originais; não usar assets comerciais.
