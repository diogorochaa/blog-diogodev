---
name: repo-hygiene
description: Audits dirty code, runs lint and check, and removes confirmed dead files in this repository. Use this skill whenever the user asks to clean the repo, find dead files, remove unused code, check dirty code, run hygiene, lint leftovers, or repeat the cleanup routine, even if they do not say "hygiene".
---

# Repo hygiene

Limpa o repositório sem mudar regra de negócio. Siga `AGENTS.md`. Não leia `.env`. Não faça commit.

## Quando usar

O usuário pediu higiene: código sujo, arquivos mortos, lint, check, leftover de migração, ou para repetir essa rotina.

## Passos

Copie e marque:

```
- [ ] 1. Ler AGENTS.md
- [ ] 2. Inventário git e leftovers
- [ ] 3. npm run check
- [ ] 4. Caçar arquivos mortos e código sujo
- [ ] 5. Remover só o que estiver confirmado
- [ ] 6. npm run check de novo
- [ ] 7. npm run test:run se código ou docs de comportamento mudaram
- [ ] 8. Relatar o que saiu, o que ficou e o resultado do check
```

### 1. Ler o contrato

Leia `AGENTS.md` e `docs/ARCHITECTURE.md`. Preserve o split de rotas, serviços e testes em `test/`.

### 2. Inventário

```bash
git status --short
git status --ignored --short
```

Procure leftover na raiz: `coverage/`, `mutation-report/`, `e2e/`, `playwright.config.ts`, `biome.json`, `eslint`, `prettier` config, pastas vazias, `.gitkeep` em pasta já populada.

Relatórios em `test/` são artefato local. Não apague `test/e2e`, `test/unit` nem configs de teste.

### 3. Check

```bash
npm run check
```

Se falhar, corrija lint, typecheck ou format antes de apagar arquivo. `npm run lint:fix` e `npm run format` só quando o check apontar problema.

### 4. Arquivos mortos e código sujo

Um arquivo só é morto depois de confirmar que nada importa o módulo e que ele não é entrada do framework.

Entradas vivas, não apagar:

- `src/app/**/page.tsx`, `layout.tsx`, `route.ts`, `sitemap.ts`, `robots.ts`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`, `twitter-image.tsx`, `not-found.tsx`, `error.tsx`
- `src/prismicio.ts`, `src/slices/**` (incluindo `model.json` e screenshots do Slice Machine)
- `*.stories.tsx`, `.storybook/**`, `src/storybook/**`
- `customtypes/**`, `scripts/**`, configs da raiz

Como confirmar:

1. Busque o caminho `@/` e o relativo (`./Nome`, `./pasta`) em `src`, `test`, `.storybook` e scripts.
2. Import multilinha conta. Barrel `index.ts` conta se alguém importa a pasta.
3. Arquivo usado só por teste ainda pode ser código de produção se a rota ou o serviço o chama. Confira os dois lados.
4. Teste órfão: `test/unit/.../foo.spec.ts` sem `src/.../foo.ts(x)` correspondente, exceto specs de cobertura (`branch-*`, `*-coverage`).

Código sujo típico:

- prop `@deprecated` sem caller
- componente ou helper citado em docs e inexistente no código
- config de ferramenta já removida
- pasta vazia ou `.gitkeep` inútil

Não trate como morto: mock de Storybook, tipo `*.types.ts` importado pelo componente, constante de rota, fallback de CMS.

### 5. Remover

Apague só o confirmado. Atualize o import, o barrel e a doc que apontavam para o arquivo.

Não apague:

- `.env`, tokens, `node_modules`, `.next`
- conteúdo Prismic, slices, models
- teste que ainda protege comportamento
- arquivo com dúvida; liste a dúvida no relatório

### 6–7. Validar

```bash
npm run check
```

Se alterou `src/` ou teste:

```bash
npm run test:run
```

Mudança de UI: conferir a rota no browser.

### 8. Relatório

Responda com:

- check/lint: passou ou o que falhou
- arquivos removidos
- código sujo corrigido
- itens suspeitos que ficaram, com o motivo
