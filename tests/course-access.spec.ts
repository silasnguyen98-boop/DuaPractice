import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;title:string;kind:string;path:string;mode:string}[]
const lessonIds=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
const learner={id:'learner',name:'An',email:'an@example.test',role:'guest',image:null}
type RecordEntry={course:string;status:string;enrolledAt:number}
async function fixture(page:Page,anonymous=false,admin=false){
 let currentUser:typeof learner|null=anonymous?null:{...learner,role:admin?'admin':'guest'}
 const records:RecordEntry[]=[];let writes=0
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:currentUser}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:catalog}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
 await page.route('**/api/learning/enrollments',r=>{
  if(r.request().method()==='PUT'){
   writes++;const course=r.request().postDataJSON().course
   let enrollment=records.find(e=>e.course===course)
   if(!enrollment){enrollment={course,status:catalog.find(c=>c.id===course)?.mode==='approval'?'pending':'approved',enrolledAt:Date.now()};records.push(enrollment)}
   return r.fulfill({json:{enrollment}})
  }
  return r.fulfill({json:{enrollments:records}})
 })
 return {records,get writes(){return writes},login(){currentUser=learner}}
}
for(const width of [1440,390])test(`open enrollment unlocks the exact shared lesson at ${width}px`,async({page})=>{
 const state=await fixture(page);await page.setViewportSize({width,height:1000})
 await page.goto('/theory/sql?lesson=sql-having')
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 await expect(page.locator('.theory-playground')).toHaveCount(0)
 expect(state.writes).toBe(0)
 await page.screenshot({path:`/tmp/open-course-gate-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Ghi danh: SQL cho Data Analyst (Cơ bản)',exact:true}).click()
 await expect(page.locator('h1')).toHaveText('HAVING: lọc sau khi tính tổng')
 await expect(page).toHaveURL(/\/theory\/sql\?lesson=sql-having$/)
 expect(state.records[0].status).toBe('approved');expect(state.writes).toBe(1)
 await page.reload()
 await expect(page.locator('h1')).toHaveText('HAVING: lọc sau khi tính tổng')
 expect(state.writes).toBe(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('Google sign-in preserves enrollment intent and deep link, without enrolling on mere visits',async({page})=>{
 const state=await fixture(page,true)
 await page.goto('/theory/sql?lesson=sql-having')
 await page.getByRole('button',{name:/Đăng nhập Google để ghi danh:/}).click()
 await expect(page.locator('.auth-dialog[open]')).toBeVisible()
 await expect(page.locator('.auth-google-button')).toHaveAttribute('href','/api/auth/google?return_to=%2Ftheory%2Fsql%3Flesson%3Dsql-having')
 expect(state.writes).toBe(0)
 state.login();await page.reload()
 await expect(page.locator('h1')).toHaveText('HAVING: lọc sau khi tính tổng')
 expect(state.writes).toBe(1)
 await page.goto('/theory/python')
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 expect(state.writes).toBe(1)
})
test('pending approval blocks content; approval opens only that course and rejection closes it again',async({page})=>{
 const state=await fixture(page)
 const id=lessonIds['practice/sql-advanced'][0]
 await page.goto('/practice/sql-advanced?lesson='+id)
 await expect(page.getByText('Lớp này cần admin duyệt ghi danh trước khi vào học.',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:/Gửi yêu cầu ghi danh:/}).click()
 await expect(page.getByRole('heading',{name:'Yêu cầu ghi danh đang chờ duyệt'})).toBeVisible()
 expect(state.records[0].status).toBe('pending')
 await expect(page.locator('.cm-editor')).toHaveCount(0)
 state.records[0].status='approved'
 await page.getByRole('button',{name:'Kiểm tra trạng thái',exact:true}).click()
 await expect(page.locator('.course-access-preview')).toHaveCount(0)
 await expect(page.locator('.cm-editor').first()).toBeVisible()
 expect(new URL(page.url()).searchParams.get('lesson')).toBe(id)
 state.records[0].status='rejected'
 await page.evaluate(()=>window.dispatchEvent(new Event('datalab-enrollment-changed')))
 await expect(page.getByRole('heading',{name:'Yêu cầu chưa được chấp thuận'})).toBeVisible()
 await expect(page.locator('.cm-editor')).toHaveCount(0)
 await page.goto('/practice/python-thinking')
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 expect(state.writes).toBe(1)
})
test('policy load failure keeps even an existing enrollment closed until retry succeeds',async({page})=>{
 const state=await fixture(page);state.records.push({course:'theory/sql',status:'approved',enrolledAt:Date.now()})
 let broken=true
 await page.route('**/api/learning/courses',r=>broken?r.fulfill({status:503,json:{error:'unavailable'}}):r.fulfill({json:{courses:catalog}}))
 await page.goto('/theory/sql?lesson=sql-having')
 await expect(page.locator('.course-access-preview [role=alert]')).toBeVisible()
 await expect(page.locator('.theory-playground')).toHaveCount(0)
 broken=false;await page.getByRole('button',{name:'Thử lại',exact:true}).click()
 await expect(page.locator('h1')).toHaveText('HAVING: lọc sau khi tính tổng')
})
for(const width of [1440,390])test(`admin changes course mode and reviews a pending learner at ${width}px`,async({page})=>{
 await fixture(page,false,true);await page.setViewportSize({width,height:1000})
 let mode='approval',status='pending',pricing='free',priceVnd=0;const course='practice/sql-advanced'
 await page.route('**/api/admin/overview',r=>r.fulfill({json:{counts:{admin:1,guest:1}}}))
 await page.route('**/api/admin/enrollments?**',r=>r.fulfill({json:{course,courses:catalog.map(c=>({...c,pricing,priceVnd,mode:c.id===course?mode:c.mode,count:c.id===course?1:0,approved:c.id===course&&status==='approved'?1:0,pending:c.id===course&&status==='pending'?1:0})),learners:[{...learner,status,enrolledAt:Date.now(),lastStudiedAt:null,completedLessons:0}],total:1,pageSize:50}}))
 await page.route('**/api/admin/enrollments',r=>{expect(r.request().method()).toBe('PATCH');status=r.request().postDataJSON().status;return r.fulfill({json:{ok:true}})})
 await page.route('**/api/admin/course-policy',r=>{expect(r.request().method()).toBe('PATCH');const body=r.request().postDataJSON();if(body.pricing){pricing=body.pricing;priceVnd=body.priceVnd}else{mode=body.mode}return r.fulfill({json:{ok:true}})})
 await page.route('**/api/admin/courses',r=>r.fulfill({json:{courses:[{id:'sql-advanced',section:'practice',course,title:'SQL nâng cao',description:'Luyện truy vấn SQL.',tag:'SQL',level:'Nâng cao',visible:true,sortOrder:0,group:'mindset'}]}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:catalog.map(c=>({...c,pricing,priceVnd,mode:c.id===course?mode:c.mode}))}}))
 await page.goto('/admin?tab=enrollments')
 await expect(page.locator('.enrollment-status')).toHaveText('Chờ duyệt')
 await page.getByRole('button',{name:'Duyệt '+learner.email,exact:true}).click()
 await expect(page.locator('.enrollment-status')).toHaveText('Được học')
 await page.getByRole('button',{name:'Thu hồi quyền học '+learner.email,exact:true}).click()
 await expect(page.locator('.enrollment-status')).toHaveText('Từ chối')
 await page.goto('/admin?tab=courses')
 await expect(page.getByLabel('Chế độ ghi danh',{exact:true})).toHaveValue('approval')
 await page.getByLabel('Chế độ ghi danh',{exact:true}).selectOption('open')
 await page.getByRole('button',{name:'Lưu chế độ',exact:true}).click()
 await expect(page.locator('.admin-notice[role=status]')).toContainText('Đã cập nhật chế độ ghi danh')
 await expect(page.getByLabel('Chế độ ghi danh',{exact:true})).toHaveValue('open')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.getByLabel('Loại học phí',{exact:true}).selectOption('paid')
 await page.getByLabel('Giá lớp (VNĐ)',{exact:true}).fill('500000')
 await page.getByRole('button',{name:'Lưu học phí',exact:true}).click()
 await expect(page.locator('.admin-notice[role=status]')).toContainText('Đã cập nhật học phí')
 await expect(page.getByLabel('Giá lớp (VNĐ)',{exact:true})).toHaveValue('500000')
 expect(pricing).toBe('paid');expect(priceVnd).toBe(500000)
 await page.screenshot({path:`/tmp/admin-approval-${width}.png`,fullPage:true})
})

for(const id of ['theory/sql','theory/sql-advanced'])test(`admin must enroll before viewing ${id}`,async({page})=>{
 const state=await fixture(page,false,true)
 await page.goto('/'+id+(id==='theory/sql-advanced'?'?lesson=sql-da-advanced-01-04':'?lesson=sql-having'))
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 await expect(page.locator('.knowledge-article')).toHaveCount(0)
 await expect(page.locator('.cm-editor')).toHaveCount(0)
 expect(state.writes).toBe(0)
 await page.getByRole('button',{name:/^Ghi danh:/}).click()
 await expect(page.locator('.knowledge-article')).toBeVisible()
 expect(state.writes).toBe(1)
})
