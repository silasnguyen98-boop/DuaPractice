import { test, expect, type Page } from '@playwright/test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pythonVisualizationLessons as lessons, pythonVisualizationTracks as tracks } from '../src/pythonVisualizationLessons'
import { practiceCatalog } from '../src/practiceCatalog'
import { learningCourses } from '../src/learningCourses'
import { parseRoute, routePath } from '../src/routeModel'

async function setup(page: Page, progress: object[] = []) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'viz-student', name: 'Học viên', email: 'student@example.test', role: 'student' } } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress } }))
  await page.route('**/api/auth/access', route => route.fulfill({ json: { allowed: true } }))
}

test('visualization curriculum has 100 chart exercises, references, datasets and distinct routes', () => {
  expect(lessons).toHaveLength(100)
  expect(tracks).toHaveLength(10)
  expect(new Set(lessons.map(l => l.id)).size).toBe(100)
  expect(tracks.map(t => lessons.filter(l => l.track === t.id).length)).toEqual([10,10,12,8,10,10,12,10,10,8])
  for (const lesson of lessons) {
    expect(lesson.plotting).toBe(true)
    expect(lesson.tests.length).toBeGreaterThanOrEqual(4)
    expect(existsSync(resolve('public', lesson.expectedChart!.slice(1)))).toBe(true)
    expect(existsSync(resolve('public', lesson.datasetUrl!.slice(1)))).toBe(true)
  }
  expect(practiceCatalog.find(c => c.id === 'python-visualization')?.lessons).toHaveLength(100)
  expect(learningCourses.find(c => c.id === 'practice/python-visualization')?.lessons).toHaveLength(100)
  const route = parseRoute('/practice/python-visualization/')
  expect(routePath(route)).toBe('/practice/python-visualization')
  expect(routePath({ ...route, language: 'sql' })).toBe('/practice/sql')
})

for (const width of [1440,390]) test(`visualization reference, editor and results work at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 1000 })
  await page.goto('/practice?subject=python')
  await page.getByRole('link', { name: 'Trực quan hóa dữ liệu bằng Python · 100 bài học', exact: true }).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Biểu đồ đầu tiên')
  await expect(page.locator('.plot-panel')).toContainText('Biểu đồ của bạn')
  const groups = page.locator(width > 850 ? '.track-link' : '.track-tabs button')
  await expect(groups).toHaveCount(10)
  for (let i=0;i<tracks.length;i++) {
    await groups.nth(i).click()
    await expect(page.locator('.lesson-panel h1')).toHaveText(lessons.find(l => l.track === tracks[i].id)!.title)
    await expect.poll(() => page.locator('.chart-reference img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
  }
  await page.getByRole('button', { name: 'Bài tiếp', exact: true }).click()
  await page.reload()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Cơ cấu sản phẩm trong doanh thu')
  await expect(page.locator('.lesson-count')).toContainText('/ 100')
  await expect(page.locator('.chart-data-download')).toHaveAttribute('download','')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: `/tmp/python-visualization-${width}.png`, fullPage: true })
})

test('visualization progress resumes separately from other Python courses', async ({ page }) => {
  const lesson=lessons.find(l => l.id==='py-viz-scatter-01')!
  await setup(page,[
    { course:'practice/python-thinking',lesson:'py-thinking-prefix-01',completed:true,updatedAt:500 },
    { course:'practice/python-visualization',lesson:lesson.id,completed:false,code:lesson.answer,updatedAt:100 },
  ])
  await page.goto('/practice?subject=python')
  const link=page.getByRole('link',{name:'Trực quan hóa dữ liệu bằng Python · 100 bài học',exact:true})
  await expect(link).toHaveAttribute('href',`/practice/python-visualization?lesson=${lesson.id}`)
  await link.click()
  await expect(page.locator('.lesson-panel h1')).toHaveText(lesson.title)
  await expect(page.getByRole('textbox', { name: 'Mã Python', exact: true })).toContainText('ax.scatter')
  await page.goto('/practice/python-thinking')
  await expect(page.locator('.lesson-panel h1')).toHaveText('Mảng tổng tiền tố')
  await page.goBack()
  await expect(page.locator('.lesson-panel h1')).toHaveText(lesson.title)
})

test('browser renders and grades Matplotlib, Seaborn and multiple axes, then clears chart on navigation', async ({ page }) => {
  test.setTimeout(240000)
  await setup(page)
  if (process.env.PYODIDE_ASSET_PATH) await page.route('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/**', async route => {
    const file=resolve(process.env.PYODIDE_ASSET_PATH!,new URL(route.request().url()).pathname.split('/').pop()!)
    if (!existsSync(file)) return route.continue()
    await route.fulfill({path:file,contentType:file.endsWith('.js')?'application/javascript':file.endsWith('.wasm')?'application/wasm':file.endsWith('.json')?'application/json':'application/octet-stream',headers:{'Access-Control-Allow-Origin':'*'}})
  })
  const writes: {course:string;lesson:string;completed:boolean}[]=[]
  await page.route('**/api/learning/progress',route => {
    if (route.request().method()==='PUT') { writes.push(route.request().postDataJSON()); return route.fulfill({json:{ok:true}}) }
    return route.fulfill({json:{progress:[]}})
  })
  await page.goto('/practice/python-visualization')
  await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
  await expect(page.locator('.test-score')).toBeVisible({timeout:150000})
  await expect(page.locator('.success-banner')).toHaveCount(0)
  for (const id of ['py-viz-fundamentals-01','py-viz-seaborn-05','py-viz-layout-05']) {
    const lesson=lessons.find(l => l.id===id)!
    await page.locator('.track-link').nth(tracks.findIndex(t => t.id===lesson.track)).click()
    await page.locator('.track-lesson-list .lesson-link').filter({hasText:lesson.title}).click()
    const editor=page.getByRole('textbox', { name: 'Mã Python', exact: true })
    await editor.click()
    await editor.press('ControlOrMeta+A')
    await page.keyboard.insertText(lesson.answer)
    await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
    await expect(page.locator('.success-banner, .output-error')).toBeVisible({timeout:150000})
    await expect(page.locator('.output-error')).toHaveCount(0)
    await expect(page.locator('.success-banner')).toBeVisible()
    await expect(page.locator('.plot-panel img')).toBeVisible()
    expect(await page.locator('.plot-panel img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(100)
    await expect(page.locator('.plot-panel a')).toHaveAttribute('download',`chart-${id}-1.png`)
    await expect.poll(()=>writes.some(w=>w.course==='practice/python-visualization' && w.lesson===id && w.completed)).toBe(true)
  }
  await page.screenshot({path:'/tmp/python-visualization-result.png',fullPage:true})
  await page.getByRole('button',{name:'Bài tiếp',exact:true}).click()
  await expect(page.locator('.plot-panel img')).toHaveCount(0)
  await expect(page.locator('.plot-panel')).toContainText('Viết code rồi bấm Chạy thử')
})
