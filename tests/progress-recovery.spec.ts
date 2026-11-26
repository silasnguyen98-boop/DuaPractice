import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const [width,failureStatus] of [[1440,403],[390,400]])test(`progress sync preserves failed drafts and continues other lessons at ${width}`,async({page})=>{
 const key='datalab-pending-progress-v1:learner'
 const drafts=[{course:'theory/sql',lesson:'sql-intro',code:'original SQL draft',completed:false,updatedAt:1},{course:'certification/hackerrank-sql',lesson:'basic-1',completed:true,updatedAt:2},{course:'certification/hackerrank-sql-advanced',lesson:'intermediate-1',completed:true,updatedAt:3}]
 await page.addInitScript(({key,drafts})=>localStorage.setItem(key,JSON.stringify(drafts)),{key,drafts})
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'learner',name:'An',email:'an@test.local',role:'guest'}}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/da101',status:'approved'}]}}))
 const saved:Record<string,unknown>[]=[];let recover=false
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='GET')return r.fulfill({json:{progress:[]}})
  const entry=r.request().postDataJSON()
  if(entry.course==='theory/sql'&&!recover)return r.fulfill({status:failureStatus,json:{error:'Blocked old draft'}})
  saved.push(entry);return r.fulfill({json:{ok:true}})
 })
 await page.goto('/theory/da101')
 await expect.poll(()=>saved.some(entry=>entry.course==='certification/hackerrank-sql-advanced')).toBe(true)
 await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]').length,key)).toBe(1)
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]')[0].code,key)).toBe('original SQL draft')
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await expect.poll(()=>saved.some(entry=>entry.course==='theory/da101'&&entry.completed===true)).toBe(true)
 await expect(page.locator('.lesson-progress-panel')).toContainText('Bản nháp vẫn được giữ')
 recover=true
 await page.getByRole('button',{name:'Thử đồng bộ lại',exact:true}).click()
 await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]').length,key)).toBe(0)
 expect(saved.find(entry=>entry.course==='theory/sql')?.code).toBe('original SQL draft')
 await expect(page.locator('.lesson-progress-panel')).toContainText('Đã đồng bộ theo tài khoản')
})
