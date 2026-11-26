import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {thinkingLessonDetails} from '../src/thinkingLessonDetails'
import {growthJourney} from '../src/growthJourney'
test('growth-02 explains concrete deliverables consistently in its table, story and CSV',()=>{
 const detail=thinkingLessonDetails['growth-02']
 expect(detail.table.columns).toEqual(['Cần làm gì?','Làm xong cần có gì?'])
 expect(detail.table.rows).toHaveLength(4)
 const text=JSON.stringify(detail)
 for(const jargon of ['Bản định nghĩa kích hoạt','Phễu tách nhóm có bằng chứng','Giả thuyết và kế hoạch đo'])expect(text).not.toContain(jargon)
 expect(detail.worked.text).toContain('chưa phải nguyên nhân đã được chứng minh')
 expect(growthJourney['growth-02'].answer).toContain('đếm ba đơn')
 expect(growthJourney['growth-02'].context).toContain('website')
 const csv=readFileSync(new URL('../public/datasets/thinking/growth-02.csv',import.meta.url),'utf8')
 const escape=(text:string)=>/[",\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text
 expect(csv).toBe('\ufeff'+[detail.table.columns,...detail.table.rows].map(row=>row.map(escape).join(',')).join('\n')+'\n')
})
for(const width of [1440,390])test(`growth-02 presents understandable work and outputs at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1050})
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'growth-reader',name:'Học viên',email:'growth@example.test',role:'guest'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:[]}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'theory/growth-analytics',status:'approved',enrolledAt:1}]}})
  return route.fulfill({json:{progress:[],items:[],edits:[],unreadCount:0}})
 })
 await page.goto('/theory/growth-analytics?lesson=growth-02')
 await expect(page.getByRole('heading',{level:1,name:'Growth Analyst và Data Analyst: làm gì, bàn giao gì?',exact:true})).toBeVisible()
 const table=page.locator('.thinking-data-table')
 await expect(table.getByRole('columnheader',{name:'Cần làm gì?',exact:true})).toHaveCount(1)
 await expect(table.getByRole('columnheader',{name:'Làm xong cần có gì?',exact:true})).toHaveCount(1)
 await expect(table.getByRole('row')).toHaveCount(5)
 await expect(table).toContainText('quy tắc viết rõ')
 await expect(table).toContainText('nguồn hoặc thiết bị')
 await expect(page.locator('#lesson-analysis')).toContainText('bảng Buyers tính một người')
 await expect(page.locator('.thinking-evidence-map')).toHaveCount(0)
 await expect(page.locator('.growth-practice')).toHaveCount(0)
 expect(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
 if(width<600){const title=await table.locator('tbody th').first().boundingBox(),output=await table.locator('tbody td').first().boundingBox();expect(Math.abs(title!.width-output!.width)).toBeLessThan(1)}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.locator('#lesson-data').screenshot({path:`/tmp/growth-02-feedback-${width}.png`})
 await page.goto('/theory/growth-analytics?lesson=growth-03')
 await expect(page.locator('.thinking-data-table thead')).toContainText('Hành vi trong 7 ngày')
 await expect(page.locator('#lesson-analysis figure').first()).toBeVisible()
})
