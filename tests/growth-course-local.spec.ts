import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {growthLessons} from '../src/growthLessons'
import {growthJourney} from '../src/growthJourney'
import {thinkingLessonDetails} from '../src/thinkingLessonDetails'
import {thinkingCharts} from '../src/thinkingCharts'
import {thinkingCharacterStories} from '../src/thinkingCharactersContent'
const details=(id:string)=>thinkingLessonDetails[id]
test('24 lessons preserve IDs, English key terms and synchronized story, goals and CSVs',()=>{
 expect(growthLessons.map(l=>l.id)).toEqual(Array.from({length:24},(_,i)=>`growth-${String(i+1).padStart(2,'0')}`))
 expect(new Set(growthLessons.map(l=>l.category)).size).toBe(8)
 for(const lesson of growthLessons){
  const j=growthJourney[lesson.id],d=details(lesson.id)
  expect(d.tableGuide?.length).toBeGreaterThan(50);
  for(const step of [1,2,3,4])expect(d.worked.text,lesson.id).toContain('Bước '+step)
  expect(lesson.goals).toHaveLength(2);expect(lesson.sections).toHaveLength(2)
  expect(lesson.intro).toContain('Dừa');expect(j.context.length).toBeGreaterThan(40)
  expect(j.deliverable.length).toBeGreaterThan(40);expect(j.bridge.length).toBeGreaterThan(50)
  expect(thinkingCharacterStories[lesson.id].question).toBe(j.question)
  expect(thinkingCharacterStories[lesson.id].answer).toBe(j.reply)
  const content=JSON.stringify({lesson,j,d})
  expect(content,lesson.id).not.toMatch(/Dưa Home|Dưa Học|khóa học online|gói học|học thử|hoàn tất bài đầu|phễu|kích hoạt|giữ chân|—/)
  const escape=(s:string)=>/[",\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
  const expected='\ufeff'+[d.table.columns,...d.table.rows].map(r=>r.map(escape).join(',')).join('\n')+'\n'
  expect(readFileSync(new URL(`../public/datasets/thinking/${lesson.id}.csv`,import.meta.url),'utf8'),lesson.id).toBe(expected)
 }
})
test('opening datasets match the capstones and charts',()=>{
 const first=details('growth-01').table.rows,web=details('growth-22').table.rows
 expect(first.find(r=>r[0]==='Buyers')?.slice(1)).toEqual(web.find(r=>r[0]==='Buyers')?.slice(1))
 expect(thinkingCharts['growth-01'].series[0].values).toEqual([5,3])
 expect(thinkingCharts['growth-03'].series[0].values).toEqual([1000,800,600])
 expect(details('growth-03').table.rows[2].slice(1)).toEqual(['600','60%'])
 expect(details('growth-23').table.rows.find(r=>r[0]==='Activated users')?.slice(1)).toEqual(['600','600'])
 expect(growthJourney['growth-01'].intro).toContain('bán đồ gia dụng')
 expect(details('growth-16').tableGuide).toContain('30 ngày')
 expect(details('growth-17').explanation.text).toContain('90 ngày')
 expect(growthJourney['growth-22'].intro).toContain('đầu khóa')
 expect(growthJourney['growth-23'].context).toContain('bài 3')
 expect(details('growth-18').table.rows[1][3]).toContain('Chưa đủ thời gian')
})
test('experiment uncertainty, funnel scenarios and revenue calculations retain their constraints',()=>{
 const experiment=details('growth-20').table.rows
 const nA=Number(experiment[0][1]),nB=Number(experiment[1][1]),pA=Number(experiment[0][2])/nA,pB=Number(experiment[1][2])/nB
 const se=Math.sqrt(pA*(1-pA)/nA+pB*(1-pB)/nB)
 expect((pB-pA-1.96*se)*100).toBeCloseTo(-.74,2);expect((pB-pA+1.96*se)*100).toBeCloseTo(4.74,2)
 expect(details('growth-20').worked.text).toContain('chứa 0')
 expect(1000*.01*.6*.75).toBeCloseTo(4.5);expect(120*.05).toBe(6)
 expect((40+100)/(100+200)*100).toBeCloseTo(46.67,2)
 const revenue=details('growth-24').table.rows
 expect(revenue.find(r=>r[0]==='Contribution (triệu)')?.slice(1)).toEqual(['80','62'])
 expect(1200*250000/1e6-180-40).toBe(80);expect(1500*220000/1e6-198-70).toBe(62)
 expect(details('growth-24').worked.text).toContain('net profit')
})
const keyTerms=['Growth Analytics','Growth Analyst','Activation','Growth Rate','KPI','CAC','Customer Journey','Funnel','AARRR','Acquisition','Users','CAC','Conversion Rate','Funnel','Drop-off','Retention','Churn','Cohort','Hypothesis','A/B test','AOV','funnel','Activation Rate','Contribution']
for(const width of [1440,390])test(`the entire Growth course reads coherently at ${width}px`,async({page})=>{
 test.setTimeout(180000)
 await page.setViewportSize({width,height:1050})
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'reader',name:'Dừa',email:'growth@example.test',role:'guest'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:[]}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'theory/growth-analytics',status:'approved',enrolledAt:1}]}})
  return route.fulfill({json:{progress:[],items:[],edits:[],unreadCount:0}})
 })
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 for(const [index,lesson] of growthLessons.entries()){
  await page.goto('/theory/growth-analytics?lesson='+lesson.id)
  await expect(page.getByRole('heading',{name:lesson.title,level:1,exact:true})).toBeVisible()
  await expect(page.locator('#lesson-understand')).toContainText(keyTerms[index],{ignoreCase:true})
  await expect(page.locator('.growth-lesson-bridge')).toHaveText(growthJourney[lesson.id].bridge)
  await expect(page.locator('.growth-table-guide')).toBeVisible()
  expect(await page.locator('#lesson-data').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#lesson-understand')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  await expect(page.locator('.growth-practice')).toHaveCount(0)
  await expect(page.getByText('Đến lượt bạn',{exact:true})).toHaveCount(0)
  await expect(page.locator('#lesson-conclusion p')).toHaveText(growthJourney[lesson.id].deliverable)
  await expect(page.locator('.classroom-goals li')).toHaveCount(2)
  await expect(page.locator('.thinking-data-table tbody tr')).toHaveCount(details(lesson.id).table.rows.length)
  if([2,7,9].includes(index+1))await expect(page.locator('.thinking-evidence-map')).toHaveCount(0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lesson.id).toBe(true)
  if([1,9,18,20,24].includes(index+1))await page.locator('#lesson-understand').screenshot({path:`/tmp/growth-local-${lesson.id}-${width}.png`})
 }
 expect(errors).toEqual([])
})
