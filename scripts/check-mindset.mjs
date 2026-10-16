import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const require = createRequire(import.meta.url)
const directory = await mkdtemp(join(tmpdir(), 'dua-mindset-'))
try {
  const names = ['mindsetLessons', 'mindsetExamples', 'MindsetVisual', 'routeModel']
  for (const name of names) {
    const source = await readFile(new URL(`../src/${name}.${name === 'MindsetVisual' ? 'tsx' : 'ts'}`, import.meta.url), 'utf8')
    let compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
    for (const dependency of ['react/jsx-runtime', 'react']) {
      const target = JSON.stringify(require.resolve(dependency))
      compiled = compiled.replaceAll(`from "${dependency}"`, `from ${target}`).replaceAll(`from '${dependency}'`, `from ${target}`)
    }
    for (const dependency of names) compiled = compiled.replaceAll(`'./${dependency}'`, `'./${dependency}.mjs'`)
    await writeFile(join(directory, `${name}.mjs`), compiled)
  }
  const load = name => import(pathToFileURL(join(directory, `${name}.mjs`)).href)
  const { mindsetLessons } = await load('mindsetLessons')
  const { simpsonExample, simpsonRates, pilotValue, paretoLosses, mindsetRevenue } = await load('mindsetExamples')
  const { parseRoute, routePath } = await load('routeModel')
  const { default: Visual } = await load('MindsetVisual')
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} != ${b}`)
  assert.equal(mindsetLessons.length, 15)
  assert.equal(new Set(mindsetLessons.map(lesson => lesson.id)).size, 15)
  const groups = [...new Set(mindsetLessons.map(lesson => lesson.category))]
  assert.deepEqual(groups.map(group => mindsetLessons.filter(lesson => lesson.category === group).length), [3, 3, 3, 3, 3])
  for (const [index, lesson] of mindsetLessons.entries()) {
    assert.ok(lesson.sections.length >= 4 && lesson.flow.length === 4 && lesson.sources.length, lesson.id)
    if (lesson.table) for (const row of lesson.table.rows) assert.equal(row.length, lesson.table.columns.length)
    const html = renderToStaticMarkup(createElement(Visual, { index, lesson }))
    assert.ok(html.includes('<figure') && html.includes('<figcaption') && !html.includes('NaN'))
  }
  // Simpson reversal: each group improves, but observed aggregate falls.
  for (const row of simpsonExample) assert.ok(row.after.buyers / row.after.customers > row.before.buyers / row.before.customers)
  near(simpsonRates(false)[0], .45)
  near(simpsonRates(false)[1], 105 / 550)
  assert.ok(simpsonRates(false)[1] < simpsonRates(false)[0])
  near(simpsonRates(true)[1], .51)
  // Choice switches at the break-even probability; information cannot have negative value.
  near(pilotValue(1 / 3).value, 0)
  near(pilotValue(.4).value, 2)
  near(pilotValue(.4).informationValue, 6)
  near(pilotValue(0).informationValue, 0)
  near(pilotValue(1).informationValue, 0)
  for (let p = 0; p <= 100; p++) assert.ok(pilotValue(p / 100).informationValue >= -1e-10)
  assert.equal(paretoLosses.reduce((sum, value) => sum + value, 0), 100)
  assert.equal(paretoLosses[0] + paretoLosses[1], 72)
  const before = mindsetRevenue.reduce((sum, row) => sum + row.beforeOrders * row.aov, 0)
  const after = mindsetRevenue.reduce((sum, row) => sum + row.afterOrders * row.aov, 0)
  assert.equal(before, 200000000)
  assert.equal(after, 160000000)
  near((after - before) / before, -.2)
  assert.equal(parseRoute('/theory/data-mindset').language, 'data-mindset')
  assert.equal(parseRoute('/theory/data-mindset/').section, 'knowledge')
  assert.equal(routePath({ section: 'knowledge', language: 'data-mindset' }), '/theory/data-mindset')
  assert.equal(routePath({ section: 'practice', language: 'data-mindset' }), '/practice/python')
  const page = await readFile(new URL('../src/MindsetLab.tsx', import.meta.url), 'utf8')
  assert.ok(!page.includes('Tự kiểm tra'))
  console.log('Data Mindset checks passed: 15 lessons, 5 categories, tables, 15 diagrams, Simpson reversal, decision thresholds, information value, Pareto, revenue reconciliation and routes.')
} finally {
  await rm(directory, { recursive: true, force: true })
}
