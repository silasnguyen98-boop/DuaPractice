import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const lessons = JSON.parse(readFileSync(new URL('../src/pl300Lessons.json', import.meta.url), 'utf8'))
assert.equal(lessons.length, 20)
assert.equal(new Set(lessons.map(lesson => lesson.id)).size, 20)
for (const lesson of lessons) {
  assert.ok(lesson.steps.length >= 4, lesson.id)
  assert.ok(lesson.expected && lesson.concepts.length >= 2 && lesson.sources.length >= 2, lesson.id)
  for (const source of lesson.sources) assert.ok(source.url.startsWith('https://learn.microsoft.com/'), source.url)
  for (const question of lesson.quiz) {
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, lesson.id)
    assert.ok(question.explanation, lesson.id)
  }
}
function csv(name) {
  const [header, ...rows] = readFileSync(new URL(`../public/datasets/pl300/${name}.csv`, import.meta.url), 'utf8').trim().split('\n').map(line => line.split(','))
  return rows.map(row => Object.fromEntries(header.map((column, index) => [column, row[index]])))
}
const sales = csv('Sales')
const products = csv('Products')
const regions = csv('Regions')
assert.equal(sales.length, 6)
assert.equal(new Set(products.map(row => row.ProductID)).size, products.length)
assert.equal(new Set(regions.map(row => row.Region)).size, regions.length)
for (const row of sales) {
  assert.ok(products.some(item => item.ProductID === row.ProductID))
  assert.ok(regions.some(item => item.Region === row.Region))
  assert.ok(new Date(row.ShipDate) >= new Date(row.OrderDate))
}
const revenue = row => Number(row.Quantity) * Number(row.UnitPrice) * (1 - Number(row.DiscountRate))
const sum = rows => rows.reduce((total, row) => total + revenue(row), 0)
assert.equal(sum(sales), 1430)
assert.equal(sales.reduce((sum, row) => sum + Number(row.Quantity), 0), 11)
for (const [region, value] of [['North', 800], ['South', 630]]) assert.equal(sum(sales.filter(row => row.Region === region)), value)
for (const [product, value] of [['P01', 500], ['P02', 480], ['P03', 450]]) assert.equal(sum(sales.filter(row => row.ProductID === product)), value)
for (const [month, value, shipped] of [['2025-01', 380, 200], ['2025-02', 600, 780], ['2025-03', 450, 450]]) {
  assert.equal(sum(sales.filter(row => row.OrderDate.startsWith(month))), value)
  assert.equal(sum(sales.filter(row => row.ShipDate.startsWith(month))), shipped)
}
assert.equal(sum(sales.filter(row => row.OrderDate.startsWith('2025-01') || row.OrderDate.startsWith('2025-02'))), 980)
const inventory = csv('Inventory').sort((a,b) => a.SnapshotDate.localeCompare(b.SnapshotDate))
assert.equal(Number(inventory.at(-1).Stock), 25)
assert.equal(inventory.reduce((sum, row) => sum + Number(row.Stock), 0), 75)
for (const [region, value] of [['North', 1050], ['South', 900]]) {
  const row = csv('TargetsWide').find(row => row.Region === region)
  assert.equal(['2025-01', '2025-02', '2025-03'].reduce((sum, month) => sum + Number(row[month]), 0), value)
}
assert.equal((Date.UTC(2026,0,1) - Date.UTC(2024,0,1)) / 86400000, 731)
console.log('PL-300: 20 lessons, quiz metadata, CSV keys and all numerical checkpoints verified. DAX/M execution still requires Power BI.')
