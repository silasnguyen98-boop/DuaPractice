import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import ts from 'typescript'
import katex from 'katex'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const require = createRequire(import.meta.url)
const directory = await mkdtemp(join(tmpdir(), 'dua-ml-tests-'))
try {
  for (const name of ['mlMath', 'mlLessons', 'routeModel', 'MlVisual']) {
    const source = await readFile(new URL(`../src/${name}.${name === 'MlVisual' ? 'tsx' : 'ts'}`, import.meta.url), 'utf8')
    let compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
    for (const dependency of ['react/jsx-runtime', 'react', 'lucide-react']) {
      const target = JSON.stringify(require.resolve(dependency))
      compiled = compiled.replaceAll(`from "${dependency}"`, `from ${target}`).replaceAll(`from '${dependency}'`, `from ${target}`)
    }
    compiled = compiled.replaceAll("'./mlMath'", "'./mlMath.mjs'")
    await writeFile(join(directory, `${name}.mjs`), compiled)
  }
  const load = name => import(pathToFileURL(join(directory, `${name}.mjs`)).href)
  const { mlLessons } = await load('mlLessons')
  const { classificationMetrics, regressionMetrics, kmeansStep, clusterPoints } = await load('mlMath')
  const { parseRoute, routePath } = await load('routeModel')
  const { default: Visual } = await load('MlVisual')
  assert.equal(mlLessons.length, 16)
  assert.equal(new Set(mlLessons.map(item => item.id)).size, 16)
  assert.deepEqual([...new Set(mlLessons.map(item => item.category))].map(category => mlLessons.filter(item => item.category === category).length), [3, 3, 4, 3, 3])
  for (const lesson of mlLessons) {
    assert.ok(lesson.sections.length >= 3 && lesson.worked.steps.length >= 4 && lesson.exercise && lesson.answer && lesson.sources.length, lesson.id)
  }
  for (const lesson of mlLessons) {
    for (const section of lesson.sections) {
      if (section.formula) katex.renderToString(section.formula.math, { displayMode: true, throwOnError: true })
      if (section.table) for (const row of section.table.rows) assert.equal(row.length, section.table.columns.length, lesson.id)
    }
  }
  // Independently verify the hand-worked OLS and gradient-descent example.
  const x = [1, 2, 3], y = [2, 3, 5]
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length
  const slope = x.reduce((sum, value, i) => sum + (value - mean(x)) * (y[i] - mean(y)), 0) / x.reduce((sum, value) => sum + (value - mean(x)) ** 2, 0)
  const intercept = mean(y) - slope * mean(x)
  assert.equal(slope, 1.5)
  assert.ok(Math.abs(intercept - 1 / 3) < 1e-10)
  assert.ok(Math.abs(regressionMetrics(y, x.map(value => intercept + slope * value)).rmse ** 2 - 1 / 18) < 1e-10)
  const sigmoid = z => 1 / (1 + Math.exp(-z))
  assert.ok(Math.abs(-Math.log(sigmoid(.25)) - .5759394198788437) < 1e-10)
  assert.ok(Math.abs((1 - (.25 ** 2 + .75 ** 2)) - .375) < 1e-10)
  for (let i = 0; i <= 20; i++) {
    const metrics = classificationMetrics(i / 20)
    assert.equal(metrics.tp + metrics.fp + metrics.fn + metrics.tn, 10)
    assert.equal(metrics.tp + metrics.fn, 5)
  }
  const matrix = classificationMetrics(.5)
  assert.deepEqual([matrix.tp, matrix.fp, matrix.fn, matrix.tn], [3, 2, 2, 3])
  assert.equal(classificationMetrics(1).precision, null)
  assert.equal(classificationMetrics(0).recall, 1)
  const regression = regressionMetrics([10, 20, 30], [12, 18, 34])
  assert.ok(Math.abs(regression.mae - 8 / 3) < 1e-10)
  assert.ok(Math.abs(regression.rmse - Math.sqrt(8)) < 1e-10)
  assert.equal(regression.r2, .88)
  assert.equal(regressionMetrics([1, 1], [1, 1]).r2, null)
  let centers = [{ x: 1, y: 1 }, { x: 6, y: 5 }]
  for (let i = 0; i < 5; i++) centers = kmeansStep(clusterPoints, centers).centers
  assert.deepEqual(centers, [{ x: 2, y: 2 }, { x: 8, y: 8 }])
  assert.deepEqual(kmeansStep(clusterPoints, centers).centers, centers)
  assert.equal(parseRoute('/theory/machine-learning').language, 'machine-learning')
  assert.equal(parseRoute('/theory/machine-learning/').section, 'knowledge')
  assert.equal(routePath({ section: 'practice', language: 'machine-learning' }), '/practice/python')
  for (let i = 0; i < 16; i++) {
    const html = renderToStaticMarkup(createElement(Visual, { lesson: i }))
    assert.ok(html.includes('<figure') && html.includes('<figcaption'), `Visual ${i + 1}`)
    assert.ok(!html.includes('NaN'), `Numbers in visual ${i + 1}`)
  }
  console.log('ML checks passed: syllabus, numerical examples, edge cases, K-means convergence, routes and 16 visual renders.')
} finally {
  await rm(directory, { recursive: true, force: true })
}
