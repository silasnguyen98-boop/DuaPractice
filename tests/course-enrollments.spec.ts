import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import {appliedMathLessons} from '../src/appliedMathLessons'
const courses = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8')) as {id:string;title:string;path:string}[]
const user = { id:'learner', name:'An', email:'an@example.test', role:'guest', image:null }
async function setup(page: Page, signedIn = true) {
  const enrollments: {course:string;enrolledAt:number;status:string}[] = []
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
  await page.route('**/api/auth/session',r=>r.fulfill({json:{user:signedIn ? user : null,configured:true}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
  await page.route('**/api/learning/enrollments',r=> {
    if(r.request().method()==='PUT') {
      const course = r.request().postDataJSON().course
      let enrollment = enrollments.find(item=>item.course===course)
      if(!enrollment) { enrollment={course,enrolledAt:Date.now(),status:'approved'};enrollments.push(enrollment) }
      return r.fulfill({json:{enrollment}})
    }
    return r.fulfill({json:{enrollments}})
  })
  return enrollments
}
test('every active theory and practice card offers enrollment without nesting buttons in links',async({page})=>{
  await setup(page)
  for(const path of ['/theory','/practice']) {
    await page.goto(path)
    const cards = page.locator('.theory-course-item').filter({has:page.locator('a.theory-course-card')})
    await expect(cards.first()).toBeVisible()
    for(const card of await cards.all()) await expect(card.getByRole('button',{name:/^Ghi danh:/})).toBeVisible()
    expect(await page.locator('a button').count()).toBe(0)
  }
})
test('anonymous learner signs in before enrollment; guest enrollment survives navigation and reload',async({page})=>{
  await setup(page,false)
  let puts=0
  page.on('request',r=>{if(r.url().endsWith('/api/learning/enrollments')&&r.method()==='PUT')puts++})
  await page.goto('/theory/sql')
  await page.getByRole('button',{name:/^Đăng nhập Google để ghi danh:/}).click()
  await expect(page.locator('.auth-dialog')).toBeVisible()
  expect(puts).toBe(0)
  const records = await setup(page)
  await page.reload()
  await expect(page.getByRole('button',{name:'Đã ghi danh: SQL cho Data Analyst (Cơ bản)',exact:true})).toBeDisabled()
  expect(records).toHaveLength(1)
  await page.reload()
  await expect(page.getByRole('button',{name:'Đã ghi danh: SQL cho Data Analyst (Cơ bản)',exact:true})).toBeDisabled()
  await page.goto('/theory')
  await expect(page.getByRole('link',{name:'Bắt đầu học: SQL cho Data Analyst (Cơ bản)',exact:true})).toBeVisible()
  expect(puts).toBe(1)
})
test('failed enrollment remains retryable and never shows false success',async({page})=>{
  await setup(page)
  let fail=true
  await page.route('**/api/learning/enrollments',r=>r.request().method()==='GET' ? r.fulfill({json:{enrollments:[]}}) : fail ? r.fulfill({status:503,json:{error:'unavailable'}}) : r.fulfill({json:{enrollment:{course:'theory/sql',enrolledAt:Date.now(),status:'approved'}}}))
  await page.goto('/theory/sql')
  const button = page.getByRole('button',{name:'Ghi danh: SQL cho Data Analyst (Cơ bản)',exact:true})
  await button.click()
  await expect(page.getByRole('alert')).toContainText('Chưa ghi danh được')
  await expect(button).toBeEnabled()
  fail=false
  await button.click()
  await expect(page.getByRole('button',{name:/^Đã ghi danh:/})).toBeVisible()
})
for(const width of [1440,390]) test(`course pages expose the correct enrollment identity at ${width}px`,async({page})=>{
  test.setTimeout(120000)
  const enrolled=await setup(page)
  enrolled.push(...courses.map(course=>({course:course.id,status:'approved',enrolledAt:1})))
  await page.setViewportSize({width,height:1000})
  // Include advanced Python/SQL, the basic practice labs and the certificate course.
  const ids = width === 1440 ? courses.map(c=>c.id) : ['theory/sql','theory/sql-advanced','theory/python-data-analyst','theory/python-intermediate','practice/sql','practice/python','certification/power-bi']
  for(const id of ids) {
    const course = courses.find(c=>c.id===id)!
    await page.goto(course.path)
    await expect(page.getByRole('button',{name:`Đã ghi danh: ${course.title}`,exact:true})).toBeVisible({timeout:15000})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
  await page.goto('/theory/sql')
  await page.locator('.course-enrollment-bar').screenshot({path:`/tmp/course-enrollment-${width}.png`})
})
test('admin can see per-course counts and search the private class roster',async({page})=>{
  await setup(page)
  await page.route('**/api/auth/session',r=>r.fulfill({json:{user:{...user,role:'admin'},configured:true}}))
  await page.route('**/api/admin/overview',r=>r.fulfill({json:{counts:{admin:1,guest:1}}}))
  await page.route('**/api/admin/users?**',r=>r.fulfill({json:{users:[],total:0,page:1,pageSize:50}}))
  await page.route('**/api/admin/enrollments?**',r=>{
    const url=new URL(r.request().url()), course=url.searchParams.get('course')||courses[0].id
    const search=url.searchParams.get('search')
    return r.fulfill({json:{courses:courses.map(c=>({...c,kind:'Lý thuyết',count:c.id==='theory/sql'?1:0})),course,learners:course==='theory/sql'&&search!=='missing'?[{...user,status:'approved',enrolledAt:Date.now(),lastStudiedAt:null,completedLessons:0}]:[],total:course==='theory/sql'&&search!=='missing'?1:0,pageSize:50}})
  })
  await page.goto('/admin?tab=enrollments')
  const section=page.getByRole('region',{name:'Ghi danh lớp học'})
  await section.getByRole('button',{name:/SQL cho Data Analyst \(Cơ bản\)/}).click()
  await expect(section.locator('tbody')).toContainText(user.email)
  await expect(section.locator('tbody')).toContainText('Chưa ghi nhận')
  await section.getByRole('textbox',{name:'Tìm người ghi danh'}).fill('missing')
  await section.getByRole('button',{name:'Tìm kiếm',exact:true}).click()
  await expect(section).toContainText('Không tìm thấy người học phù hợp')
  await section.screenshot({path:'/tmp/course-enrollment-admin.png'})
  await page.setViewportSize({width:390,height:900})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await section.screenshot({path:'/tmp/course-enrollment-admin-mobile.png'})
})
for(const width of [1440,390]) test(`course price labels and enrollment footer align at ${width}px`,async({page})=>{
 await setup(page)
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.map((c,i)=>({...c,pricing:i%3===0?'free':i%3===1?'members':'paid',priceVnd:i%3===2?500000:null}))}}))
 await page.goto('/theory')
 await expect(page.getByText('Miễn phí',{exact:true}).first()).toBeVisible()
 await expect(page.getByText('Miễn phí cho Plus và Pro',{exact:true}).first()).toBeVisible()
 await expect(page.getByText('500.000 VNĐ',{exact:true}).first()).toBeVisible()
 for(const footer of await page.locator('.theory-course-footer').all()) {
  const price=await footer.locator('.course-price').boundingBox()
  const button=await footer.locator('button').boundingBox()
  expect(price).not.toBeNull();expect(button).not.toBeNull()
  expect(Math.abs(price!.y+price!.height/2-button!.y-button!.height/2)).toBeLessThan(2)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/course-prices-${width}.png`,fullPage:true})
})
test('my learning lists only enrolled courses, including pending requests, and excludes old progress from unenrolled courses',async({page})=>{
 const enrolled=await setup(page)
 enrolled.push({course:'theory/sql',status:'approved',enrolledAt:1},{course:'practice/sql-advanced',status:'pending',enrolledAt:2})
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[{course:'theory/python',lesson:'python-intro',completed:true,updatedAt:10}]}}))
 await page.goto('/my-learning')
 await expect(page.locator('.learning-course-card')).toHaveCount(2)
 await expect(page.locator('.learning-course-card').filter({hasText:'Đang chờ admin duyệt ghi danh.'})).toHaveCount(1)
 await expect(page.locator('.learning-course-card').filter({hasText:'Đang chờ admin duyệt ghi danh.'}).locator('details')).toHaveCount(0)
 await expect(page.locator('.my-learning-main header')).toContainText('0 bài học')
 for(const width of [1440,390]) {
  await page.setViewportSize({width,height:1000})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect(await page.locator('.learning-course-action').first().evaluate(el=>getComputedStyle(el).color)).toBe('rgb(25, 118, 92)')
  await page.screenshot({path:`/tmp/my-learning-design-${width}.png`,fullPage:true})
 }
 enrolled.splice(0)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Bạn chưa ghi danh lớp nào'})).toBeVisible()
 await expect(page.locator('.learning-course-card')).toHaveCount(0)
 await expect(page.getByRole('link',{name:'Khám phá lớp học'})).toHaveAttribute('href','/theory')
})

test('approved enrollment uses a subtle button without a highlighted card border',async({page})=>{
 const records=await setup(page)
 records.push({course:'theory/sql',status:'approved',enrolledAt:1},{course:'practice/sql-advanced',status:'pending',enrolledAt:2})
 await page.goto('/theory')
 await expect(page.locator('.theory-course-item.is-enrolled')).toHaveCount(1)
 await expect(page.locator('.theory-course-item.is-enrolled h3')).toHaveText('SQL cho Data Analyst (Cơ bản)')
 expect(await page.locator('.theory-course-item.is-enrolled').evaluate(el=>getComputedStyle(el).borderTopColor)).toBe('rgb(220, 227, 219)')
 await page.goto('/practice')
 await expect(page.locator('.theory-course-item.is-enrolled')).toHaveCount(0)
})
test('admin edits theory metadata and library reflects saved title and visibility',async({page})=>{
 await setup(page)
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{...user,role:'admin'}}}))
 await page.route('**/api/admin/overview',r=>r.fulfill({json:{counts:{admin:1}}}))
 let card={id:'sql',course:'theory/sql',title:'SQL gốc',description:'Mô tả lớp',tag:'SQL',level:'Cơ bản',visible:true,sortOrder:1}
 await page.route('**/api/admin/courses',r=>{
  if(r.request().method()==='PATCH'){card=r.request().postDataJSON();return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{courses:[card]}})
 })
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses,theoryCards:[card]}}))
 await page.goto('/admin?tab=courses')
 await page.getByLabel('Tên lớp',{exact:true}).fill('SQL cho người mới')
 await page.getByLabel('Mô tả ngắn',{exact:true}).fill('Mô tả mới đã lưu')
 await page.getByLabel('Hiển thị trong thư viện',{exact:true}).uncheck()
 await page.getByRole('button',{name:'Lưu thông tin',exact:true}).click()
 await expect(page.locator('.admin-notice[role=status]')).toContainText('Đã lưu thông tin lớp học')
 await page.goto('/theory')
 await expect(page.locator('.theory-course-card').first()).toBeVisible()
 await expect(page.getByRole('heading',{name:'SQL cho người mới',exact:true})).toHaveCount(0)
 await page.goto('/admin?tab=courses')
 await expect(page.getByLabel('Tên lớp',{exact:true})).toHaveValue('SQL cho người mới')
 await page.getByLabel('Hiển thị trong thư viện',{exact:true}).check()
 await page.getByRole('button',{name:'Lưu thông tin',exact:true}).click()
 await expect(page.locator('.admin-notice[role=status]')).toContainText('Đã lưu thông tin lớp học')
 await page.setViewportSize({width:390,height:1000})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/admin-theory-courses-mobile.png',fullPage:true})
 await page.goto('/theory')
 await expect(page.getByRole('heading',{name:'SQL cho người mới',exact:true})).toBeVisible()
})

for(const width of [1920,1440,768,390,320])test(`participant counts appear on learning and practice cards at ${width}px`,async({page})=>{
  await setup(page)
  await page.setViewportSize({width,height:1000})
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.map(course=>({...course,pricing:'free',participantCount:course.id==='theory/sql'?1234:course.id==='practice/sql'?123456:0}))}}))
  for(const [path,id,initial,after] of [['/theory','theory/sql','1.234','1.235'],['/practice','practice/sql','123.456','123.457']]){
    await page.goto(path)
    const card=page.locator('.theory-course-item').filter({has:page.locator(`a[href^="/${id}?"]`)})
    await expect(card.locator('.theory-course-participants')).toHaveText(`${initial} người tham gia`)
    const layout=await card.evaluate(element=>{
      const participants=element.querySelector('.theory-course-participants')!.getBoundingClientRect()
      const metadata=element.querySelector('.theory-course-meta')!.getBoundingClientRect()
      const footer=element.querySelector('.theory-course-footer')!.getBoundingClientRect()
      const action=element.querySelector('.theory-course-footer .course-enrollment-button')!.getBoundingClientRect()
      const heading=element.querySelector('.theory-course-heading')!.getBoundingClientRect()
      const price=element.querySelector('.course-price')!.getBoundingClientRect()
      return {separateRow:participants.top>=metadata.bottom,contained:participants.right<=action.left && participants.left>=footer.left,sameRow:Math.abs((participants.top+participants.bottom)/2-(action.top+action.bottom)/2)<2,priceWithTitle:price.top>=heading.top && price.bottom<=heading.bottom+1}
    })
    expect(layout).toEqual({separateRow:true,contained:true,sameRow:true,priceWithTitle:true})
    await card.getByRole('button',{name:/^Ghi danh:/}).click()
    await expect(card.locator('.theory-course-participants')).toHaveText(`${after} người tham gia`)
    await expect(page.locator('.theory-course-participants').filter({hasText:'0 người tham gia'}).first()).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    await page.screenshot({path:`/tmp/participant-counts-${id.replace('/','-')}-${width}.png`,fullPage:true})
  }
})

for(const width of [1920,1440,390,320])test(`course cards show artwork and readable enrollment state at ${width}px`,async({page})=>{
 const records=await setup(page)
 const ids=['theory/applied-math','theory/da101','theory/data-mindset','theory/statistics']
 records.push(...ids.map(course=>({course,status:'approved',enrolledAt:1})))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.map(course=>({...course,participantCount:12345}))}}))
 await page.setViewportSize({width,height:1000})
 await page.goto('/theory')
 const group=page.locator('#library-mindset')
 await expect(group.locator('.course-cover-graphic')).toHaveCount(4)
 await expect(group.getByText('Chưa bắt đầu',{exact:true})).toHaveCount(0)
 await expect(group.locator('.theory-course-footer .theory-course-study-link')).toHaveCount(4)
 await expect(group.locator('.theory-course-copy .theory-course-not-started')).toHaveCount(0)
 await expect(group).toContainText('Hiểu biến động, kiểm chứng giả thuyết và đọc dữ liệu có căn cứ.')
 await expect(group.locator('progress')).toHaveCount(0)
 await expect(group.locator('.theory-course-tag')).toHaveCount(0)
 await expect(group.locator('.theory-course-cover img')).toHaveCount(0)
 if(width===1920){
  const rows=await group.locator('.theory-course-participants').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().top))
  expect(Math.max(...rows)-Math.min(...rows)).toBeLessThan(2)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/course-card-redesign-${width}.png`,fullPage:true})
})

 test('approved learners can resume the saved lesson from the card footer',async({page})=>{
  const records=await setup(page)
  records.push({course:'theory/applied-math',status:'approved',enrolledAt:1})
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[
   {course:'theory/applied-math',lesson:appliedMathLessons[0].id,completed:true,updatedAt:1},
   {course:'theory/applied-math',lesson:appliedMathLessons[1].id,completed:false,updatedAt:2},
  ]}}))
  await page.goto('/theory')
  const card=page.locator('.theory-course-item').filter({has:page.locator('a[href^="/theory/applied-math?"]')})
  const action=card.getByRole('link',{name:'Tiếp tục học: Toán ứng dụng cho Phân tích dữ liệu',exact:true})
  await expect(action).toHaveAttribute('href','/theory/applied-math?lesson='+appliedMathLessons[1].id)
  await expect(card).toContainText('1/37 hoàn thành')
  await action.click()
  await expect(page.getByRole('heading',{name:appliedMathLessons[1].title,exact:true})).toBeVisible()
 })

for(const width of [1440,390])test(`all learning and practice tracks have themed graphics at ${width}px`,async({page})=>{
 await setup(page)
 await page.setViewportSize({width,height:1000})
 for(const path of ['/theory','/practice']){
  await page.goto(path)
  const covers=page.locator('.theory-course-cover')
  await expect(covers.first()).toBeVisible()
  await expect(page.locator('.course-cover-graphic')).toHaveCount(await covers.count())
  const descriptions=await page.locator('.theory-course-description').evaluateAll(elements=>elements.map(element=>({clamp:getComputedStyle(element).webkitLineClamp,clipped:element.scrollHeight>element.clientHeight+1,length:element.textContent?.trim().length ?? 0})))
  expect(descriptions.every(description=>description.clamp==='none' && !description.clipped && description.length>20 && description.length<=100)).toBe(true)
  const sceneSizes=await page.locator('.course-cover-graphic > g').evaluateAll(groups=>groups.map(group=>group.children.length))
  expect(sceneSizes.every(count=>count>3)).toBe(true)
  if(path==='/theory'){
   for(const group of ['tools','cases','advanced']){
    const section=page.locator('#library-'+group)
    await expect(section.locator('.course-cover-graphic')).toHaveCount(await section.locator('.theory-course-card').count())
   }
   await page.getByRole('button',{name:/Sales Case.*bài học/}).click()
   await expect(page.getByRole('dialog')).toBeVisible()
   await page.getByRole('button',{name:'Đã hiểu',exact:true}).click()
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.evaluate(()=>scrollTo(0,0))
  await page.screenshot({path:`/tmp/course-graphics-${path.slice(1)}-${width}.png`,fullPage:true})
 }
})
