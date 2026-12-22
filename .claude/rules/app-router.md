---
paths:
  - 'src/app/**'
---

# App Router

- `page.tsx` resolve params, chama a data layer, usa `notFound()` ou redirect, e renderiza o Content.
- Metadata e JSON-LD nascem em `*.data.ts`, com helpers de `src/lib/seo` e `JsonLd`.
- Páginas com CMS exportam `revalidate = 60`.
- Não buscar Prismic ou GitHub dentro de `*Content.tsx`.
- Rota pública nova entra no sitemap quando fizer sentido e preserva redirects 308 das URLs antigas de post.

```tsx
export default async function AboutPage() {
  const data = await getAboutPageData()
  return <AboutPageContent {...data} />
}
```
