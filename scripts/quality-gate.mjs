#!/usr/bin/env node

/**
 * Quality Gate — evaluates test, coverage, and mutation reports against
 * configurable thresholds. Exits 0 (pass) or 1 (fail).
 *
 * Usage: node scripts/quality-gate.mjs [--strict]
 *   --strict: treat missing reports as failures (default: warn only)
 */

import { existsSync, readFileSync } from 'node:fs'

const STRICT = process.argv.includes('--strict')

// ── Thresholds ──────────────────────────────────────────────────
const THRESHOLDS = {
  unit: { testsPass: true },
  coverage: { lines: 90, branches: 90, functions: 90, statements: 90 },
  mutation: { score: 60 },
  e2e: { testsPass: true },
}

const results = []
let failed = false

function check(category, metric, actual, expected, unit = '%') {
  const pass =
    typeof expected === 'boolean' ? actual === expected : actual >= expected
  const status = pass ? 'pass' : 'FAIL'
  if (!pass) failed = true
  results.push({ category, metric, actual, expected, unit, status })
}

function warn(message) {
  results.push({ category: 'warn', metric: message, status: 'WARN' })
  if (STRICT) failed = true
}

// ── Unit tests ──────────────────────────────────────────────────
const testResultsPath = 'test/test-results/results.json'
if (existsSync(testResultsPath)) {
  const data = JSON.parse(readFileSync(testResultsPath, 'utf-8'))
  check('Unit tests', 'All passed', data.success, true, '')
  check('Unit tests', 'Total tests', data.numTotalTests, 1, ' tests')
  check('Unit tests', 'Failed', data.numFailedTests === 0, true, '')
} else {
  warn('Unit test results not found (test/test-results/results.json)')
}

// ── Coverage ────────────────────────────────────────────────────
const coveragePath = 'test/coverage/coverage-summary.json'
if (existsSync(coveragePath)) {
  const data = JSON.parse(readFileSync(coveragePath, 'utf-8'))
  const total = data.total
  check('Coverage', 'Lines', total.lines.pct, THRESHOLDS.coverage.lines)
  check(
    'Coverage',
    'Branches',
    total.branches.pct,
    THRESHOLDS.coverage.branches,
  )
  check(
    'Coverage',
    'Functions',
    total.functions.pct,
    THRESHOLDS.coverage.functions,
  )
  check(
    'Coverage',
    'Statements',
    total.statements.pct,
    THRESHOLDS.coverage.statements,
  )
} else {
  warn('Coverage report not found (test/coverage/coverage-summary.json)')
}

// ── Mutation testing ────────────────────────────────────────────
const mutationPath = 'test/mutation-report/mutation-report.json'
if (existsSync(mutationPath)) {
  const data = JSON.parse(readFileSync(mutationPath, 'utf-8'))
  let killed = 0
  let survived = 0
  let timeout = 0
  let noCoverage = 0

  for (const file of Object.values(data.files)) {
    for (const mutant of file.mutants) {
      if (mutant.status === 'Killed') killed++
      else if (mutant.status === 'Survived') survived++
      else if (mutant.status === 'Timeout') timeout++
      else if (mutant.status === 'NoCoverage') noCoverage++
    }
  }

  const total = killed + survived
  const score = total > 0 ? (killed / total) * 100 : 0
  check(
    'Mutation',
    'Score',
    Math.round(score * 10) / 10,
    THRESHOLDS.mutation.score,
  )
  results.push({
    category: 'Mutation',
    metric: 'Detail',
    actual: `${killed} killed, ${survived} survived, ${timeout} timeout, ${noCoverage} no coverage`,
    status: 'info',
  })
} else {
  warn('Mutation report not found (test/mutation-report/mutation-report.json)')
}

// ── E2E tests ───────────────────────────────────────────────────
const e2ePath = 'test/e2e-results/results.json'
if (existsSync(e2ePath)) {
  const data = JSON.parse(readFileSync(e2ePath, 'utf-8'))
  const stats = data.stats || {}
  const allPassed = (stats.unexpected || 0) === 0 && (stats.flaky || 0) === 0
  check('E2E', 'All passed', allPassed, true, '')
  check('E2E', 'Total', stats.expected || 0, 1, ' tests')
} else {
  warn('E2E results not found (test/e2e-results/results.json)')
}

// ── Output ──────────────────────────────────────────────────────
console.log('')
console.log('╔══════════════════════════════════════════════════════╗')
console.log('║              Quality Gate Report                     ║')
console.log('╠══════════════════════════════════════════════════════╣')

for (const r of results) {
  if (r.status === 'info') {
    console.log(`║  ${r.category.padEnd(12)} ${r.actual}`)
    continue
  }
  if (r.status === 'WARN') {
    console.log(`║  ⚠  ${r.metric}`)
    continue
  }

  const icon = r.status === 'pass' ? '✅' : '❌'
  const expected =
    typeof r.expected === 'boolean'
      ? ''
      : ` (threshold: ${r.expected}${r.unit})`
  const actual =
    typeof r.actual === 'boolean'
      ? r.actual
        ? 'yes'
        : 'no'
      : `${r.actual}${r.unit}`
  console.log(
    `║  ${icon} ${r.category.padEnd(12)} ${r.metric.padEnd(14)} ${actual}${expected}`,
  )
}

console.log('╠══════════════════════════════════════════════════════╣')
console.log(
  failed
    ? '║  ❌  QUALITY GATE: FAILED                             ║'
    : '║  ✅  QUALITY GATE: PASSED                             ║',
)
console.log('╚══════════════════════════════════════════════════════╝')
console.log('')

// ── GitHub Actions output ───────────────────────────────────────
if (process.env.GITHUB_OUTPUT) {
  const output = `quality-gate-result=${failed ? 'fail' : 'pass'}\n`
  const { appendFileSync } = await import('node:fs')
  appendFileSync(process.env.GITHUB_OUTPUT, output)
}

process.exit(failed ? 1 : 0)
