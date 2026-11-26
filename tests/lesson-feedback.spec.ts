import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
type Rating={stars:number;comment:string;tags:string[]}
async function setup(page:Page,admin=false,existing:Rating|null=null){
 const writes:Rating[]=[];let feedback=existing,reviewed=false
 const filters:string[]=[]
 await page.route('**/api/**',route=>{
  const url=new URL(route.request().url()),path=url.pathname,method=route.request().method()
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'feedback-user',name:'Người học',email:'feedback@test.example',role:admin?'admin':'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'theory/data-driven',status:'approved',enrolledAt:1}]}})
  if(path==='/api/learning/progress')return route.fulfill({json:{progress:existing?[{course:'theory/data-driven',lesson:'data-driven-01',completed:true,updatedAt:1}]:[]}})
  if(path==='/api/learning/lesson-feedback'){
   if(method==='POST'){feedback=route.request().postDataJSON();writes.push(feedback!);return route.fulfill({json:{ok:true}})}
   return route.fulfill({json:{feedback}})
  }
  if(path==='/api/admin/lesson-feedback'){
   if(method==='PATCH'){reviewed=true;return route.fulfill({json:{ok:true}})}
   filters.push(url.search)
   return route.fulfill({json:{items:reviewed?[]:[{id:'feedback-1',course:'theory/data-driven',lesson:'data-driven-01',courseTitle:'Data Mindset & Data-Driven',lessonTitle:'Bài mở đầu',userName:'Người học',stars:2,comment:'Cần ví dụ dễ hiểu hơn',tags:['Thiếu ví dụ'],status:'new',updatedAt:1}],total:reviewed?0:1,average:reviewed?null:2,pageSize:20,summary:{total:11,average:4.7,ratingsOnly:10,ratingsOnlyAverage:5,pending:reviewed?0:1,lowCount:1,distribution:[{stars:5,count:10},{stars:2,count:1}]},lessonTotal:1,lessonSummaries:[{course:'theory/data-driven',lesson:'data-driven-01',courseTitle:'Data Mindset & Data-Driven',lessonTitle:'Bài mở đầu',count:11,average:4.7,lowCount:1,ratingsOnly:10,ratingsOnlyAverage:5}],courses:[{id:'theory/data-driven',title:'Data Mindset & Data-Driven'}]}})
  }
  if(path==='/api/notifications')return route.fulfill({json:{items:[],unreadCount:0,total:0,page:1,pageSize:20}})
  return route.fulfill({json:{items:[],edits:[],badges:[],contacts:[],unread:0}})
 })
 return {writes,filters}
}
for(const width of [1440,390])test(`inline rating appears after completion, can be edited and does not force navigation at ${width}px`,async({page})=>{
 const {writes}=await setup(page);await page.setViewportSize({width,height:1000});await page.goto('/theory/data-driven?lesson=data-driven-01')
 await expect(page.locator('.lesson-feedback')).toHaveCount(0)
 await page.getByRole('button',{name:'Hoàn thành · Nhận 1.000 DUA',exact:true}).click()
 await expect(page).toHaveURL(/lesson=data-driven-01/)
 const form=page.locator('.lesson-feedback')
 await expect(form.getByRole('radio',{name:'2 sao',exact:true})).toBeEnabled()
 await expect(form.getByRole('checkbox',{name:'Thiếu ví dụ',exact:true})).toHaveCount(0)
 await form.getByRole('radio',{name:'2 sao',exact:true}).check()
 await form.getByRole('checkbox',{name:'Thiếu ví dụ',exact:true}).check()
 await form.locator('textarea').fill('Cần ví dụ dễ hiểu hơn')
 await form.getByRole('button',{name:'Gửi & sang bài tiếp',exact:true}).click()
 await expect(page).toHaveURL(/lesson=data-driven-04/)
 await page.locator('.ai-doc-pagination button').first().click()
 await expect(form.getByRole('status')).toContainText('2/5 sao')
 expect(writes[0]).toMatchObject({stars:2,comment:'Cần ví dụ dễ hiểu hơn',tags:['Thiếu ví dụ']})
 await form.getByRole('button',{name:'Sửa đánh giá',exact:true}).click()
 await form.getByRole('radio',{name:'5 sao',exact:true}).check()
 await expect(form.locator('.lesson-feedback-tags')).toHaveCount(0)
 await form.getByRole('button',{name:'Gửi & sang bài tiếp',exact:true}).click()
 await expect(page).toHaveURL(/lesson=data-driven-04/)
 expect(writes[1].tags).toEqual([])
 await page.locator('.ai-doc-pagination button').first().click()
 await expect(form.getByRole('status')).toContainText('5/5 sao')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await form.screenshot({path:`/tmp/lesson-feedback-${width}.png`})
 await form.getByRole('button',{name:'Sang bài tiếp',exact:true}).click()
 await expect(page).toHaveURL(/lesson=data-driven-04/)
})
test('skipping feedback continues without submitting and existing feedback loads',async({page})=>{
 const {writes}=await setup(page);await page.goto('/theory/data-driven?lesson=data-driven-01');await page.getByRole('button',{name:'Hoàn thành · Nhận 1.000 DUA',exact:true}).click();await page.getByRole('button',{name:'Bỏ qua',exact:true}).click();await expect(page).toHaveURL(/lesson=data-driven-04/);expect(writes).toHaveLength(0)
})
test('existing rating is loaded and a failed submission preserves the draft',async({page})=>{
 await setup(page,false,{stars:3,comment:'Góp ý đã lưu',tags:['Thiếu ví dụ']});await page.goto('/theory/data-driven?lesson=data-driven-01');const form=page.locator('.lesson-feedback');await expect(form.getByRole('status')).toContainText('3/5 sao');await form.getByRole('button',{name:'Sửa đánh giá',exact:true}).click();await form.locator('textarea').fill('Góp ý mới chưa gửi');await page.route('**/api/learning/lesson-feedback',route=>route.fulfill({status:503,json:{error:'Chưa lưu được. Thử lại nhé.'}}));await form.getByRole('button',{name:'Gửi & sang bài tiếp',exact:true}).click();await expect(form.getByRole('alert')).toContainText('Chưa lưu được');await expect(form.locator('textarea')).toHaveValue('Góp ý mới chưa gửi')
})
test('admin filters low ratings and marks feedback resolved',async({page})=>{
 const {filters}=await setup(page,true);await page.goto('/admin?tab=lesson-feedback');await expect(page.locator('.admin-main h1')).toHaveText('Phản hồi bài học');await expect(page.getByText('Cần ví dụ dễ hiểu hơn',{exact:true})).toBeVisible();await page.getByRole('checkbox',{name:'Đánh giá thấp (1-3 sao)'}).check();await expect.poll(()=>filters.some(filter=>filter.includes('low=true'))).toBe(true);await page.getByRole('button',{name:'Đánh dấu đã xử lý',exact:true}).click();await expect(page.getByText('Không có góp ý cần xử lý trong bộ lọc này',{exact:true})).toBeVisible()
})
test('last lesson submits without navigating and labels the clarity scale',async({page})=>{
 await setup(page);await page.goto('/theory/data-driven?lesson=data-driven-21');await page.getByRole('button',{name:'Hoàn thành · Nhận 1.000 DUA',exact:true}).click();const form=page.locator('.lesson-feedback');await expect(form).toContainText('1 = Rất khó hiểu · 5 = Rất dễ hiểu');await form.getByRole('radio',{name:'5 sao',exact:true}).check();await expect(form).toContainText('5/5 · Rất dễ hiểu');await form.getByRole('button',{name:'Gửi đánh giá',exact:true}).click();await expect(form.getByRole('status')).toContainText('5/5 sao');await expect(page).toHaveURL(/lesson=data-driven-21/)
})

test('admin sees aggregate-only ratings separately from the constructive feedback queue on mobile',async({page})=>{
 const {filters}=await setup(page,true);await page.setViewportSize({width:390,height:900});await page.goto('/admin?tab=lesson-feedback');await expect(page.getByRole('region',{name:'Quản lý phản hồi bài học'})).toBeVisible();await expect(page.locator('.feedback-metrics')).toContainText('11');await expect(page.locator('.feedback-metrics article').nth(3)).toContainText('10');await expect(page.locator('.feedback-review-card')).toHaveCount(1);await page.getByRole('button',{name:'Điểm theo bài học',exact:true}).click();await expect.poll(()=>filters.some(filter=>filter.includes('view=summary'))).toBe(true);await expect(page.locator('.feedback-summary-table tbody tr')).toHaveCount(1);await expect(page.locator('.feedback-summary-table')).toContainText('10 lượt');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.screenshot({path:'/tmp/feedback-admin-summary-mobile.png'});await page.getByRole('button',{name:'Góp ý cần xem',exact:true}).click();await expect(page.locator('.feedback-review-card')).toHaveCount(1)
})
