import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import {roadmapStages,roadmapExtensions} from '../src/roadmapContent'
import {roadmapDomains} from '../src/roadmapLearning'

const catalog = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8')) as { id: string; path: string }[]
const lessons = JSON.parse(readFileSync(new URL('../server/ranking-catalog.json', import.meta.url), 'utf8')) as Record<string, string[]>

async function setup(page: Page, signedIn = false,role='guest') {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: signedIn ? { id: 'roadmap-learner', name: 'An', email: 'an@example.test', role } : null } }))
  await page.route('**/api/learning/courses', route => route.fulfill({ json: { courses: catalog } }))
  await page.route('**/api/learning/enrollments', route => route.fulfill({ json: { enrollments: [] } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [
    { course: 'theory/sql-advanced', lesson: lessons['theory/sql-advanced'][0], completed: true, updatedAt: 1 },
    { course: 'practice/sql-advanced', lesson: lessons['practice/sql-advanced'][0], completed: true, updatedAt: 1 },
    { course: 'theory/ai', lesson: lessons['theory/ai'][0], completed: true, updatedAt: 1 },
  ] } }))
}

for (const width of [1440, 390]) test(`roadmap links each stage to available courses at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 1000 })
  await page.goto('/roadmap?track=data-analyst')
  const nodes = page.locator('.rm-node')
  await expect(nodes).toHaveCount(8)
  await expect(page.locator('.rm-stage .rm-course-link')).toHaveCount(0)
  expect(await page.locator('.rm-branch button').count()).toBeGreaterThan(0)
  for (let index = 0; index < 8; index++) {
    await nodes.nth(index).click()
    const dialog = page.getByRole('dialog')
    const links = dialog.locator('.rm-course-link')
    expect(await links.count()).toBeGreaterThan(0)
    for (const href of await links.evaluateAll(elements => elements.map(element => element.getAttribute('href')))) {
      const target=new URL(href!,'https://duaedu.net')
      const course=catalog.find(course=>course.path===target.pathname)
      expect(course).toBeDefined()
      if(target.searchParams.has('lesson'))expect(lessons[course!.id]).toContain(target.searchParams.get('lesson'))
    }
    if (index === 2) {
      await expect(dialog.locator('a[href="/theory/sql"]')).toBeVisible()
      await expect(dialog.locator('a[href="/theory/sql-advanced"]')).toBeVisible()
      await expect(dialog.locator('a[href="/practice/sql-advanced"]')).toBeVisible()
    }
    if (index === 5) await expect(dialog.locator('a[href="/theory/python-data-analyst-advanced"]')).toBeVisible()
    if (index === 6) {
      await expect(dialog.locator('a[href="/certification/power-bi/guide/power-bi"]')).toBeVisible()
      await expect(dialog.locator('a[href="/theory/power-bi"]')).toHaveCount(0)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'Đóng chi tiết lộ trình' }).click()
  }
  await page.locator('.rm-stage').filter({has:page.locator('#rm-stage-sql')}).screenshot({path:`/tmp/roadmap-sql-pair-${width}.png`})
  await page.locator('[data-pair="banking"]').screenshot({path:`/tmp/roadmap-banking-pair-${width}.png`})
  await page.locator('.rm-node').nth(2).click()
  await page.getByRole('dialog').locator('.rm-course-link[href="/theory/sql-advanced"]').click()
  await expect(page).toHaveURL(/\/theory\/sql-advanced$/)
  await expect(page.getByRole('heading', { name: 'Khóa học miễn phí cho Plus và Pro' })).toBeVisible()
})

test('roadmap progress includes advanced courses and excludes unrelated lessons', async ({ page }) => {
  await setup(page, true)
  await page.goto('/roadmap?track=data-analyst')
  const sql = page.locator('.rm-stage').filter({ has: page.locator('#rm-stage-sql') })
  const total = ['theory/sql', 'practice/sql', 'theory/sql-advanced', 'practice/sql-advanced'].reduce((sum, id) => sum + lessons[id].length, 0)
  await expect(sql.locator('.rm-course-progress')).toHaveText(`2/${total} bài trong chặng hoàn thành`)
  await sql.locator('.rm-node').click()
  await expect(page.getByRole('dialog').locator('.rm-course-link[href="/theory/sql-advanced"] small')).toContainText('1 hoàn thành')
  await page.getByRole('button', { name: 'Đánh dấu hoàn thành chặng' }).click()
  await expect(page.getByRole('button', { name: /Đã hoàn thành chặng/ })).toHaveAttribute('aria-pressed', 'true')
})

test('every available roadmap topic references an existing lesson', () => {
  for (const topic of roadmapStages.flatMap(stage => stage.groups.flatMap(group => group.topics))) {
    if (topic.content) {
      expect(lessons[topic.content.course], topic.title).toContain(topic.content.lesson)
    }
  }
})

for (const width of [1440,390])test(`topic details connect study to practice at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:1000});await page.goto('/roadmap?track=data-analyst')
 const dialog=page.getByRole('dialog')
 for(const [name,index] of [['Quyền riêng tư & chia sẻ',0],['Từ điển dữ liệu',3],['Notebook & script',5],['README & tài liệu bàn giao',7]] as const){
  await page.locator('.rm-node').nth(index).click();await dialog.getByRole('button',{name,exact:true}).click()
  await expect(dialog.getByRole('heading',{name,exact:true})).toBeVisible()
  await expect(dialog.locator('.rm-topic-guidance')).toContainText('chưa có bài riêng')
  expect(await dialog.locator('.rm-course-link').count()).toBeGreaterThan(0)
  await expect(dialog.getByRole('button',{name:'Đánh dấu hoàn thành chặng'})).toHaveCount(0)
  await page.getByRole('button',{name:'Đóng chi tiết lộ trình'}).click()
 }
 await page.locator('.rm-node').nth(2).click();await dialog.getByRole('button',{name:'Window functions',exact:true}).click()
 await expect(dialog.locator('a[href="/theory/sql-advanced?lesson=sql-da-advanced-01-01"]')).toBeVisible()
 await expect(dialog.locator('a[href="/practice/sql-advanced?lesson=sql-adv-window-01"]')).toBeVisible()
 await dialog.locator('a[href="/theory/sql-advanced?lesson=sql-da-advanced-01-01"]').click()
 await expect(page).toHaveURL(/\/theory\/sql-advanced\?lesson=sql-da-advanced-01-01$/)
})

test('all course pairings resolve and every practice class has a matching learning path',()=>{
 const refs=[...roadmapStages.flatMap(s=>s.learning),...roadmapDomains].flatMap(p=>[...p.study,...p.practice])
 refs.push(...roadmapExtensions.flatMap(e=>e.courses.map(course=>({course}))))
 for(const ref of refs){expect(catalog.some(c=>c.id===ref.course),ref.course).toBe(true);if(ref.lesson)expect(lessons[ref.course],ref.course).toContain(ref.lesson)}
 const practice=JSON.parse(readFileSync(new URL('../server/practice-catalog.json',import.meta.url),'utf8')) as {course:string}[]
 expect(practice.filter(c=>!refs.some(r=>r.course===c.course))).toEqual([])
 const theory=JSON.parse(readFileSync(new URL('../server/theory-catalog.json',import.meta.url),'utf8')) as {course:string;group:string}[]
 expect(theory.filter(c=>!['cases','practice'].includes(c.group)&&!refs.some(r=>r.course===c.course))).toEqual([])
})

test('roadmap follows library visibility and edited titles',async({page})=>{
 await setup(page)
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:catalog,theoryCards:[{id:'sql',course:'theory/sql',title:'SQL tự học đã đổi tên',visible:true}],practiceCards:[{id:'sql-basic',course:'practice/sql',visible:false}]}}))
 await page.goto('/roadmap?track=data-analyst')
 const stage=page.locator('.rm-stage').filter({has:page.locator('#rm-stage-sql')})
 await stage.locator('.rm-node').click()
 const detail=page.getByRole('dialog')
 await expect(detail.getByRole('link',{name:/SQL tự học đã đổi tên/})).toBeVisible()
 await expect(detail.locator('a[data-course="practice/sql"]')).toHaveCount(0)
 await expect(detail.locator('a[data-course="practice/sql-advanced"]')).toBeVisible()
 await expect(page.locator('a[data-course="theory/data-driven-marketing"]')).toHaveCount(0)
 await expect(page.locator('[data-pair="banking"] a[data-course^="practice/sql-"]')).toHaveCount(5)
})

test('embedded exercises are labelled and do not link to invented practice classes',async({page})=>{
 await setup(page);await page.goto('/roadmap?track=data-analyst')
 const stage=page.locator('.rm-stage').filter({has:page.locator('#rm-stage-sheets')})
 await stage.locator('.rm-node').click()
 const detail=page.getByRole('dialog')
 await expect(detail.locator('a[href="/theory/excel"]')).toBeVisible()
 await expect(detail.locator('a[href="/theory/google-sheets?lesson=sheets-14"]')).toContainText('Bài vận dụng trong lớp')
 await expect(detail.locator('a[href^="/practice/google-sheets"],a[href^="/practice/excel"]')).toHaveCount(0)
})

test('catalog failures offer retry without exposing stale course links',async({page})=>{
 await setup(page);let ready=false
 await page.route('**/api/learning/courses',r=>ready?r.fulfill({json:{courses:catalog}}):r.fulfill({status:503,json:{error:'Unavailable'}}))
 await page.goto('/roadmap?track=data-analyst');await expect(page.getByRole('alert')).toContainText('Chưa tải được danh mục')
 await expect(page.locator('.rm-course-link')).toHaveCount(0)
 ready=true;await page.getByRole('button',{name:'Tải lại danh mục'}).click()
 await page.locator('.rm-stage').filter({has:page.locator('#rm-stage-sql')}).locator('.rm-node').click()
 await expect(page.getByRole('dialog').locator('a[href="/theory/sql"]')).toBeVisible()
})

test('manual completion stays scoped to the account while using existing stage IDs',async({page})=>{
 await setup(page,true)
 await page.addInitScript(()=>{
  localStorage.setItem('duadata-roadmap-progress-v1:guest',JSON.stringify(['sql']))
  localStorage.setItem('duadata-roadmap-progress-v1:roadmap-learner',JSON.stringify(['python']))
 })
 await page.goto('/roadmap?track=data-analyst')
 await expect(page.locator('.rm-stage-done #rm-stage-python')).toHaveCount(1)
 await expect(page.locator('.rm-stage-done #rm-stage-sql')).toHaveCount(0)
 await page.locator('.rm-stage').filter({has:page.locator('#rm-stage-sql')}).locator('.rm-node').click()
 await page.getByRole('button',{name:'Đánh dấu hoàn thành chặng'}).click()
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('duadata-roadmap-progress-v1:roadmap-learner')!))).toEqual(['python','sql'])
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('duadata-roadmap-progress-v1:guest')!))).toEqual(['sql'])
})
