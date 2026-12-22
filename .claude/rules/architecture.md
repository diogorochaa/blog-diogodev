# Arquitetura

Siga `AGENTS.md` e `docs/ARCHITECTURE.md`.

- Rotas: `page.tsx` orquestra, `*.data.ts` busca e prepara, `*Content.tsx` apresenta.
- Prismic e GitHub só em `src/services`. UI recebe dados normalizados.
- `home` e `about` são obrigatórios. `profile`, `project`, `career`, `interest` e `page` são opcionais.
- Testes em `test/unit` espelhando `src/`, com import `@/`.
- Lint e format: Oxlint e Oxfmt. Rode `npm run check` depois de mudar código.
- Textos fixos da UI em pt-BR. Tokens em `styles/tailwind-theme.css`.
- Pedido de demanda, ticket, spec ou issue: use a skill `create-demand` e grave em `docs/demands/`.
- Não commitar secrets. Não commitar sem pedido.

```tsx
// page.tsx — orquestra
const data = await getAboutPageData()
return <AboutPageContent {...data} />
```
