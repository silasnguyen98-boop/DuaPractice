import {test,expect} from '@playwright/test'
import {sqlLessons} from '../src/sqlLessons'
const lesson=sqlLessons.find(l=>/^SELECT\s+CustomerName\s+FROM\s+Customers/i.test(l.answer))??sqlLessons[0]
for(const theme of ['light','dark'])for(const width of [1440,390])test(`correct SQL has a clear success state in ${theme} at ${width}px`,async({page})=>{
 await page.addInitScript(theme=>localStorage.setItem('dua-color-theme',theme),theme)
 await page.setViewportSize({width,height:1000})
 await page.goto(`/__answers/plus?next=${encodeURIComponent(`/practice/sql?lesson=${lesson.id}`)}`)
 const editor=page.locator('#sql-practice-editor .cm-content').first()
 await editor.fill(lesson.answer)
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 const panel=page.getByRole('region',{name:'Kết quả kiểm tra',exact:true})
 await expect(panel.locator('.practice-completion')).toContainText('Bạn đã hoàn thành bài này')
 await expect(panel.locator('.sql-check-explanation')).toHaveCount(0)
 await expect(panel.locator('.test-score')).toHaveText('4/4')
 await expect(panel.locator('.practice-test-details')).not.toHaveAttribute('open','')
 await expect(panel.getByRole('button',{name:'Bài tiếp theo',exact:true})).toBeVisible()
 await panel.scrollIntoViewIfNeeded()
 await page.screenshot({path:`/tmp/practice-success-${theme}-${width}.png`})
 if(theme==='dark'){
  await expect(panel.locator('.test-score')).toHaveCSS('color','rgb(198, 240, 204)')
  await expect(panel.locator('.practice-completion small')).toHaveCSS('color','rgb(179, 203, 181)')
 }
 await panel.getByText('Xem chi tiết kiểm tra',{exact:true}).click()
 await expect(panel.locator('.test-row')).toHaveCount(4)
 await expect(panel.locator('.test-row').first()).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.getByRole('button',{name:'Bài tiếp theo',exact:true}).click()
 await expect(page.locator('.practice-completion')).toHaveCount(0)
})
test('incorrect SQL keeps the explanation and checks visible',async({page})=>{
 await page.goto(`/practice/sql?lesson=${lesson.id}`)
 await page.locator('#sql-practice-editor .cm-content').first().fill('SELECT 0 AS WrongColumn;')
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 const panel=page.getByRole('region',{name:'Kết quả kiểm tra',exact:true})
 await expect(panel.locator('.sql-check-explanation')).toBeVisible()
 await expect(panel.locator('.practice-test-details')).toHaveAttribute('open','')
 await expect(panel.locator('.test-status.failed').first()).toBeVisible()
 await expect(panel.locator('.practice-completion')).toHaveCount(0)
})
