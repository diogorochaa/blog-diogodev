---
paths:
  - 'src/services/**'
  - 'src/slices/**'
  - 'customtypes/**'
  - 'src/models/**'
---

# Conteúdo

- Modele o documento no serviço e exponha o modelo interno. Componentes não consomem o shape cru do Prismic.
- `ContentService` cuida de `home`, `about` e `page`. `PortfolioService` cuida dos tipos opcionais. `PostService` cuida de posts. `GithubService` é o único client GitHub.
- Slice novo: `model.json`, `index.tsx`, registro em `src/slices/index.ts`. Sem query livre nem CSS arbitrário vindo do CMS.
- Tipo ou campo novo precisa de fallback se o conteúdo for opcional. `home` e `about` continuam obrigatórios.
- Custom types versionados em `customtypes/`.
