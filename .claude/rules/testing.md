---
paths:
  - 'test/**'
  - 'src/**'
---

# Testes

- Unitário novo: `test/unit/<mesmo caminho de src>/arquivo.spec.ts(x)`.
- Importe o módulo com `@/`, não com caminho relativo longo até `src`.
- E2E fica em `test/e2e`. Relatórios ficam em `test/`, não na raiz.
- Mudança de comportamento precisa de teste que falharia sem a mudança.
- Cobertura mínima 90%. Não esconder páginas ou componentes do coverage para passar o gate.
- Guia: `test/TESTING.md`.
