# Testing Guide

Architecture and agent rules live in [`../AGENTS.md`](../AGENTS.md) and [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md). A behavior change should be described in a demand under [`../docs/demands`](../docs/demands) when the work started as a feature, bug, or ticket.

## Commands

| Command                       | Description                            |
| ----------------------------- | -------------------------------------- |
| `npm test`                    | Run unit tests in watch mode           |
| `npm run test:run`            | Run unit tests once                    |
| `npm run test:ci`             | Run unit tests with coverage (CI mode) |
| `npm run test:coverage`       | Run unit tests with coverage           |
| `npm run test:mutation`       | Run Stryker mutation tests             |
| `npm run test:mutation:full`  | Rebuild the Stryker incremental report |
| `npm run test:e2e`            | Run Playwright E2E tests               |
| `npm run test:e2e:ui`         | Open Playwright UI mode                |
| `npm run test:e2e:headed`     | Run E2E tests in headed browser        |
| `npm run quality-gate`        | Evaluate quality gate thresholds       |
| `npm run quality-gate:strict` | Quality gate (missing reports = fail)  |

## Unit Tests (Vitest)

Unit tests live in `test/unit/**/*.spec.ts` and `test/unit/**/*.spec.tsx`.

```bash
npm test                    # watch mode
npm run test:run            # single run
npm run test:coverage       # with coverage report
```

Coverage reports are generated in `test/coverage/`:

- `test/coverage/index.html` — interactive HTML report
- `test/coverage/coverage-summary.json` — machine-readable summary

### Adding a test

Create a `.spec.ts` or `.spec.tsx` file under `test/unit`, mirroring the source path:

```
src/utils/my-util/myUtil.ts
test/unit/utils/my-util/myUtil.spec.ts
```

Import the module under test with the `@/` alias, for example `@/utils/my-util/myUtil`.

## E2E Tests (Playwright)

E2E tests live in `test/e2e/`.

```bash
npm run test:e2e            # headless
npm run test:e2e:headed     # with visible browser
npm run test:e2e:ui         # Playwright UI mode
```

The dev server starts automatically in local mode. In CI, a production build is used.

### On failure

- **Screenshots** are saved in `test/e2e-results/artifacts/`
- **Videos** are recorded on first retry
- **Traces** are captured on first retry — open with `npx playwright show-trace <trace.zip>`

### Reports

- `test/e2e-results/html-report/` — Playwright HTML report
- `test/e2e-results/results.json` — machine-readable results
- `test/playwright-report/` — local HTML report outside CI

## Mutation Testing (Stryker)

Mutation testing verifies that your tests actually detect code changes. A high mutation score means tests are effective, not just executing lines.

```bash
npm run test:mutation       # incremental when test/stryker-incremental.json exists
npm run test:mutation:full  # ignore the incremental cache and rerun every mutant
```

Stryker mutates only the business-rule files: Prismic helpers, content-service, portfolio mappers, player identity, player card stats, blog archive, search, slugify, pagination and safe hrefs. Presentation helpers such as date, years, TOC and page nav stay in the unit suite and in the 90% coverage gate, but they are outside mutation. The Vitest config used by Stryker loads only the unit tests that cover those files, so UI coverage specs stay out of the mutation dry run. Static mutants are ignored because they force a full environment reload and dominate runtime; they stay visible in the report as ignored and do not count toward the score.

The first run writes `test/stryker-incremental.json`. Later runs reuse killed mutants whose source and tests did not change. CI restores that file from cache. Dependency or Stryker config changes invalidate the cache and force a full mutation pass. After shrinking `mutate`, delete `test/stryker-incremental.json` once so files outside the new scope leave the report.

### How to interpret

- **Killed** — test caught the mutation (good)
- **Survived** — no test caught it (needs better tests)
- **Timeout** — mutation caused infinite loop (usually ok)
- **No coverage** — no test covers this code

Reports:

- `test/mutation-report/index.html` — interactive HTML report
- `test/mutation-report/mutation-report.json` — machine-readable

### Configuration

Edit `test/stryker.config.mjs` to adjust:

- `mutate` — files to mutate
- `thresholds` — score thresholds
- `timeoutMS` — timeout per mutant
- `incrementalFile` — cache of previous mutation results
- `concurrency` — worker count
- `ignoreStatic` — skip mutants that only run at module load time

## Quality Gate

The quality gate (`scripts/quality-gate.mjs`) evaluates all reports against thresholds:

| Indicator          | Current threshold |
| ------------------ | ----------------- |
| Unit tests         | 100% pass         |
| Line coverage      | 90%               |
| Branch coverage    | 90%               |
| Function coverage  | 90%               |
| Statement coverage | 90%               |
| Mutation score     | 60%               |
| E2E tests          | 100% pass         |

Coverage is measured on `src`, without hiding pages or components. The unit suite fails if lines, branches, functions, or statements fall below 90%.

```bash
npm run quality-gate         # warn on missing reports
npm run quality-gate:strict  # fail on missing reports
```

## CI Pipeline

The CI runs on every PR and push to main:

```
lint ──┐
       ├─► test ─────────┐
types ─┼─► mutation ─────┼─► quality-gate ─► report
       ├─► e2e ──────────┤
       └─► build ────────┴─► deploy
```

Mutation starts after lint and typecheck, in parallel with unit tests. E2E and the Next.js build still wait for unit tests.

CI caches:

- npm packages via `setup-node`
- Vitest/Vite transforms in `node_modules/.vite`
- TypeScript `tsconfig.tsbuildinfo`
- Next.js `.next/cache` on build and E2E
- Playwright Chromium in `~/.cache/ms-playwright`
- Stryker incremental results in `test/stryker-incremental.json`

The quality gate runs in strict mode: missing unit, coverage, mutation or E2E reports fail the job.

### Artifacts (14-day retention)

Download from the GitHub Actions run page:

| Artifact              | Contents                                            |
| --------------------- | --------------------------------------------------- |
| `test-results`        | JUnit XML + JSON results                            |
| `coverage-report`     | HTML coverage report + JSON summary                 |
| `mutation-report`     | Stryker HTML + JSON                                 |
| `e2e-results`         | Playwright HTML report, screenshots, videos, traces |
| `allure-results-unit` | Allure test data                                    |

### Quality Report

The CI writes a consolidated Markdown summary to the GitHub Actions run, with:

1. Static analysis status (lint, typecheck, audit)
2. Unit test results (passed, failed, total)
3. Code coverage (lines, branches, functions, statements vs thresholds)
4. E2E test results
5. Mutation testing score
6. Build and quality gate status
7. Links to downloadable artifacts

## Thresholds Configuration

To adjust thresholds, edit:

- `scripts/quality-gate.mjs` — the `THRESHOLDS` object
- `test/stryker.config.mjs` — mutation testing thresholds
- `test/vitest.config.ts` — coverage reporter config
