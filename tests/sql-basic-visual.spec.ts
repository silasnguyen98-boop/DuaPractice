import { mockEnrolledLearner } from './enrolled-fixture'
import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
const visuals = JSON.parse(readFileSync(new URL('../src/sqlBasicVisuals.json', import.meta.url), 'utf8'))

test.beforeEach(async({page})=>mockEnrolledLearner(page))

test('all 36 basic visuals match the current runnable examples and datasets', async ({ page }) => {
  await page.goto('/theory/sql')
  const actual = await page.evaluate(async () => {
    const topicsPath = '/src/knowledgeTopics.ts', runtimePath = '/src/sqlRuntime.ts', tablesPath = '/src/theoryDatasets.ts'
    const { knowledgeTopics } = await import(/* @vite-ignore */ topicsPath)
    const { executeSqlExample } = await import(/* @vite-ignore */ runtimePath)
    const { theoryTables } = await import(/* @vite-ignore */ tablesPath)
    const result: Record<string, unknown> = {}
    for (const t of knowledgeTopics.filter((t: {language: string}) => t.language === 'sql')) result[t.id] = {code: t.example, results: await executeSqlExample(t.example, theoryTables(t.id))}
    return result
  }) as Record<string, {code: string; results: {columns: string[];values: unknown[][]}[]}>
  expect(Object.keys(actual)).toHaveLength(36)
  expect(Object.keys(visuals)).toHaveLength(36)
  for (const [id, value] of Object.entries(actual)) {
    const steps = visuals[id].steps
    expect(steps.length).toBeGreaterThanOrEqual(3)
    expect(steps.at(-1).code).toBe(value.code)
    expect(steps.at(-1).tables.map((t: {columns: string[];rows: unknown[][]}) => ({columns:t.columns,values:t.rows}))).toEqual(value.results)
  }
  expect(visuals.aggregation.steps[2].tables[0].rows).toEqual([['Website',550],['Ứng dụng',200]])
  expect(visuals['sorting-limit'].steps.at(-1).tables[0].rows).toEqual([[1,80],[2,80],[3,50]])
  expect(visuals.join.steps.at(-1).tables[0].rows).toHaveLength(5)
  expect(visuals['sql-pattern'].steps[0].tables[0].rows).toHaveLength(4)
  expect(visuals['sql-pattern'].steps.at(-1).tables[0].rows).toHaveLength(3)
  expect(visuals['sql-union'].steps.at(-1).tables[0].rows).toHaveLength(4)
})
for (const width of [1440,390]) test(`basic SQL playback and reset at ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:900})
  await page.goto('/theory/sql?lesson=sql-intro')
  const visual = page.getByRole('region',{name:'Minh họa SQL cơ bản trên dữ liệu'})
  await expect(visual).toBeVisible()
  await expect(page.locator('#knowledge-demo')).toHaveCount(1)
  await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
  await expect(visual.locator('tbody tr')).toHaveCount(2)
  await visual.getByRole('button',{name:'Về đầu minh họa'}).click()
  await visual.getByRole('combobox').selectOption('700')
  await visual.getByRole('button',{name:'Chạy minh họa',exact:true}).click()
  await expect(visual.getByRole('button',{name:'Phát lại',exact:true})).toBeVisible()
  await expect(visual.locator('tbody')).toContainText('500')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await visual.screenshot({path:`/tmp/sql-basic-visual-${width}.png`})
})

for (const width of [1440, 390]) test(`beginner SQL splits concepts and highlights keywords and values at ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:1000})
  await page.goto('/theory/sql?lesson=select')
  await expect(page.locator('h1')).toHaveText('SELECT: chọn cột từ một bảng')
  await expect(page.locator('#knowledge-concepts h2')).toHaveCount(0)
  await expect(page.locator('#knowledge-concepts .tok-keyword').first()).toBeVisible()
  await expect(page.getByRole('link',{name:'Minh họa',exact:true})).toBeVisible()
  await page.getByRole('button',{name:/Bài tiếp theo/}).click()
  await expect(page.locator('h1')).toHaveText('AS: đặt tên cột trong kết quả')
  await expect(page).toHaveURL(/lesson=select-as/)
  await expect(page.locator('#knowledge-concepts .tok-number').first()).toHaveCSS('color','rgb(164, 82, 24)')
  await expect(page.locator('#knowledge-concepts .tok-keyword').first()).toHaveCSS('color','rgb(129, 53, 160)')
  await page.getByRole('button',{name:/Bài tiếp theo/}).click()
  await expect(page.locator('h1')).toHaveText('Tính toán trên từng dòng')
  await page.getByRole('button',{name:/Bài tiếp theo/}).click()
  await expect(page.locator('h1')).toHaveText('DISTINCT: bỏ giá trị trùng')
  await expect(page.locator('#knowledge-concepts .tok-string').first()).toHaveCSS('color','rgb(35, 112, 68)')
  const visual=page.getByRole('region',{name:'Minh họa SQL cơ bản trên dữ liệu'})
  await expect(visual.locator('thead th')).toHaveCount(2)
  await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
  await expect(visual.locator('tbody tr')).toHaveCount(4)
  await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
  await expect(visual.locator('tbody tr')).toHaveCount(2)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.locator('.knowledge-article').screenshot({path:`/tmp/sql-sublessons-${width}.png`})
})

test('existing SQL lesson links remain available without completing new sublessons',async({page})=>{
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'learner',name:'An',email:'an@example.test',role:'guest'}}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/sql',status:'approved',enrolledAt:1}]}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[{course:'theory/sql',lesson:'select',completed:true,updatedAt:100}]}}))
  await page.goto('/theory/sql?lesson=select-as')
  await expect(page.locator('h1')).toHaveText('AS: đặt tên cột trong kết quả')
  await expect(page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true})).toBeEnabled()
  const topicsPath='/src/knowledgeTopics.ts'
  const ids=await page.evaluate(async(path)=>{const {knowledgeTopics}=await import(/* @vite-ignore */ path);return knowledgeTopics.filter((t:{language:string})=>t.language==='sql').map((t:{id:string})=>t.id)},topicsPath)
  for(const id of ['sql-intro','select','sql-filter','sql-pattern','sql-null','sorting','sql-cleaning','sql-dates','sql-case','aggregation','sql-kpi','join','sql-union','cte','sql-exists']) expect(ids).toContain(id)
})
