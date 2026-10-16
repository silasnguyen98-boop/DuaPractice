import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
const topics = JSON.parse(readFileSync(new URL('../src/pythonAnalystTopics.json', import.meta.url), 'utf8')) as { id: string }[]
const visuals = JSON.parse(readFileSync(new URL('../src/pythonAnalystVisuals.json', import.meta.url), 'utf8')) as Record<string, { input: { columns: string[]; rows: string[][] }; output: { columns: string[]; rows: string[][] } }>
import { analystCheatsheets } from '../src/pythonAnalystCheatsheets'

test('every DA basic lesson has its own data tables, explanation and chapter cheatsheet', () => {
  expect(topics).toHaveLength(33)
  expect(Object.keys(visuals)).toHaveLength(topics.length)
  for (const topic of topics) {
    const data = visuals[topic.id as keyof typeof visuals]
    expect(data).toBeTruthy()
    for (const table of [data.input, data.output]) for (const row of table.rows) expect(row).toHaveLength(table.columns.length)
    expect(analystCheatsheets[topic.id.split('-')[3]].length).toBeGreaterThanOrEqual(4)
  }
})

for (const chapter of ['01', '02', '03', '04', '05', '06', '07', '08']) test(`DA chapter ${chapter} animates its lesson tables and shows cheatsheet`, async ({ page }) => {
  await page.route('**/api/auth/session', r => r.fulfill({ json: { configured: true, user: null } }))
  await page.route('**/api/learning/progress', r => r.fulfill({ json: { progress: [] } }))
  const id = `py-da-basic-${chapter}-01`
  await page.goto(`/theory/python-data-analyst?lesson=${id}`)
  await page.locator('#knowledge-demo > summary').click()
  const visual = page.getByRole('region', { name: 'Minh họa phân tích dữ liệu từng bước' })
  await expect(visual).toBeVisible()
  await expect(visual.getByText('Bảng kết quả minh họa', { exact: true })).toHaveCount(0)
  await visual.getByRole('spinbutton').fill(String(visuals[id as keyof typeof visuals].output.rows.length))
  await visual.getByRole('button', { name: 'Kiểm tra dự đoán' }).click()
  await expect(visual.getByRole('status').first()).toContainText('Chính xác')
  await visual.getByRole('combobox').first().selectOption('700')
  await visual.getByRole('button', { name: 'Chạy mô phỏng', exact: true }).click()
  await expect(visual.getByText('Bảng kết quả minh họa', { exact: true })).toBeVisible()
  await expect(visual.getByText(`Cheatsheet · Tra nhanh chương ${Number(chapter)}`, { exact: true })).toBeVisible()
  await visual.getByRole('button', { name: 'Về đầu', exact: true }).click()
  await expect(visual.getByText('Bảng kết quả minh họa', { exact: true })).toHaveCount(0)
})

for (const width of [1440, 390]) test(`DA sandbox changes filter, scope and aggregation at ${width}px`, async ({ page }) => {
  await page.route('**/api/auth/session', r => r.fulfill({ json: { configured: true, user: null } }))
  await page.route('**/api/learning/progress', r => r.fulfill({ json: { progress: [] } }))
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/theory/python-data-analyst?lesson=py-da-basic-06-04')
  await page.locator('#knowledge-demo > summary').click()
  await page.locator('.analyst-sandbox summary').click()
  const sandbox = page.locator('.analyst-sandbox')
  await expect(sandbox.getByRole('status')).toContainText('3 dòng trong phạm vi → 1 dòng kết quả')
  await sandbox.getByRole('checkbox').check()
  await expect(sandbox.getByRole('status')).toContainText('4 dòng trong phạm vi → 2 dòng kết quả')
  await sandbox.getByRole('combobox').selectOption('groupby')
  await expect(sandbox.getByRole('cell', { name: '320', exact: true })).toBeVisible()
  await sandbox.getByRole('checkbox').uncheck()
  await expect(sandbox.getByRole('cell', { name: '320', exact: true })).toHaveCount(0)
  await sandbox.getByRole('combobox').selectOption('dropna')
  await expect(sandbox.getByRole('status')).toContainText('3 dòng trong phạm vi → 2 dòng kết quả')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
