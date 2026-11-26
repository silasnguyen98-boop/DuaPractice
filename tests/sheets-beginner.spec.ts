import {test,expect,type Page} from '@playwright/test'
import {sheetsLessons,sheetsTitle,sheetsSetup,sheetsMonth} from '../src/sheetsLessons'
import courses from '../server/course-catalog.json' with {type:'json'}
async function setup(page:Page){
 const progress=new Map<string,Record<string,unknown>>()
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'beginner',name:'Người mới',role:'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'theory/google-sheets',status:'approved',enrolledAt:1}]}})
  if(path==='/api/learning/lesson-content')return route.fulfill({json:{edits:[]}})
  if(path==='/api/learning/progress'){
   if(route.request().method()==='PUT'){const entry=route.request().postDataJSON();progress.set(entry.lesson,{...entry,updatedAt:Date.now()})}
   return route.fulfill({json:{progress:[...progress.values()]}})
  }
  return route.fulfill({json:{items:[],unreadCount:0,total:0,products:[],orders:[],coins:0,badges:[],garden:{coins:0},rewards:[]}})
 })
 return progress
}
test('beginner course keeps 14 IDs and starts with small formulas',()=>{
 expect(sheetsLessons.map(l=>l.id)).toEqual(Array.from({length:14},(_,i)=>`sheets-${String(i+1).padStart(2,'0')}`))
 expect(courses.find(c=>c.id==='theory/google-sheets')?.title).toBe(sheetsTitle)
 expect(sheetsSetup).toBe('=IF(H2="Paid",F2*G2,0)')
 expect(sheetsMonth).toBe('=DATE(YEAR(B2),MONTH(B2),1)')
 expect(sheetsLessons[0].sections.find(s=>s.formula)?.formula).toBe('=SUM(A2:A4)')
 for(const lesson of sheetsLessons){expect(lesson.goal.length).toBeGreaterThan(20);expect(lesson.needs.length).toBeGreaterThan(20);expect(lesson.exercise.length).toBeGreaterThan(30)}
 for(const lesson of sheetsLessons)for(const section of lesson.sections)if(section.formula?.includes('ARRAYFORMULA')||section.formula?.includes('INDEX('))expect(section.optional).toBe(true)
})
for(const width of [1440,390])test(`new learner follows one formula at a time at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 const progress=await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/theory/google-sheets?lesson=sheets-01')
 await expect(page.getByRole('heading',{level:1})).toHaveText(sheetsLessons[0].title)
 await expect(page.locator('.theory-course-context')).toContainText(sheetsTitle)
 await expect(page.locator('.sheets-learning-goal')).toContainText('SUM')
 await expect(page.locator('.sheets-starter')).not.toHaveAttribute('open','')
 await page.getByRole('button',{name:/Thực hiện/}).click()
 await expect(page.locator('.gs-formula-bar')).toContainText('=SUM(A2:A4)')
 await page.getByRole('button',{name:/Đối chiếu/}).click()
 await expect(page.locator('.gs-table-scroll')).toContainText('600')
 await page.locator('.sheets-starter>summary').click()
 const file=page.waitForEvent('download');await page.getByRole('button',{name:'Tải Orders.csv · Đơn hàng',exact:true}).click();expect((await file).suggestedFilename()).toBe('Orders.csv')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.goto('/theory/google-sheets?lesson=sheets-05')
 const extra=page.locator('.sheets-optional')
 await expect(extra.locator('code')).toBeHidden()
 await expect(page.locator('.ai-doc-section .sheets-formula code').first()).toHaveText('=VLOOKUP(D2,Products!$A$2:$C$4,2,FALSE)')
 await extra.locator('summary').click();await expect(extra.locator('code')).toContainText('XLOOKUP')
 await extra.locator('summary').click()
 await page.screenshot({path:`/tmp/google-sheet-beginner-${width}.png`,fullPage:false})
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
 await expect.poll(()=>progress.get('sheets-05')?.completed).toBe(true)
 await expect(page.getByRole('heading',{level:1})).toHaveText(sheetsLessons[5].title)
 expect(errors).toEqual([])
})
