# Demandas

Uma demanda é o contrato de uma mudança neste repositório. Ela existe para o agente e para quem revisa entenderem o problema, o recorte da arquitetura e o critério de pronto antes de implementar.

Template: [`demands/TEMPLATE.md`](demands/TEMPLATE.md). Arquitetura: [`ARCHITECTURE.md`](ARCHITECTURE.md). Regras do agente: [`../AGENTS.md`](../AGENTS.md).

## Quando criar

Crie uma demanda quando o pedido for feature, bug, ajuste de conteúdo/CMS, mudança de UI, qualidade, docs ou infra, e ainda não houver um arquivo em `docs/demands/` cobrindo o mesmo recorte.

Não crie demanda para uma pergunta pontual, leitura de código ou um comando isolado.

## Onde gravar

```
docs/demands/YYYY-MM-DD-slug.md
```

- `slug` em kebab-case, curto e específico: `2026-12-22-busca-projetos.md`
- Uma demanda por arquivo
- Status no topo: `rascunho`, `pronta`, `em andamento`, `concluída` ou `cancelada`
- Skill: `create-demand` no Cursor e no Claude

## Tipos

| Tipo      | Quando usar                                      |
| --------- | ------------------------------------------------ |
| `feature` | Capacidade nova de produto                       |
| `bug`     | Comportamento errado com evidência               |
| `content` | Custom type, slice, campo ou navegação editorial |
| `ui`      | Componente, página visual ou design system       |
| `quality` | Teste, cobertura, mutação, CI, lint              |
| `docs`    | README, arquitetura, Storybook, guia             |
| `infra`   | Env, build, deploy, webhook, cache               |

## O que a demanda precisa decidir

1. Resultado observável para quem usa o site ou o repositório
2. Tipo e status
3. Camadas afetadas (`app`, `lib`, `services`, `models`, `components`, `slices`, `utils`, `config`, `test`, `docs`, CI)
4. Arquivos que provavelmente mudam
5. Critérios de aceite verificáveis
6. Testes: unitário, story, E2E ou nenhum, com justificativa
7. Impacto em SEO, cache, tipos opcionais e URLs antigas
8. Fora de escopo
9. Definition of done: `npm run check` e os testes combinados

## Recorte arquitetural

A demanda escolhe o menor conjunto de camadas que resolve o pedido.

- Página nova: rota + data + Content + serviço existente ou novo + modelos + testes + sitemap/SEO se for pública
- Campo novo em tipo existente: `customtypes` + mapper do serviço + modelo + UI + teste do mapper
- Slice novo: `src/slices` + registro + SliceRenderer se necessário + teste
- Só visual: componente/Content + story se for UI pública + teste de comportamento se houver lógica
- Bug: evidência, causa provável, camada da correção e teste que falharia antes do fix

## Pronto para implementar

A demanda está `pronta` quando os critérios de aceite são testáveis, o fora de escopo está explícito e as camadas não contradizem `docs/ARCHITECTURE.md`. Implementar é um passo separado, salvo pedido explícito para já executar.

## Depois de implementar

Atualize o status, marque os critérios atendidos e registre os comandos que passaram. Se a mudança alterar arquitetura, rotas, serviços ou qualidade, atualize também `README.md`, `docs/ARCHITECTURE.md`, `AGENTS.md` e o Storybook quando o catálogo visual mudar.
