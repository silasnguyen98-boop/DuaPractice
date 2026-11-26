import {test,expect} from '@playwright/test'
import catalog from '../server/course-catalog.json' with {type:'json'}
import cards from '../server/theory-catalog.json' with {type:'json'}
import restricted from '../server/admin-only-courses.json' with {type:'json'}
import upcoming from '../server/upcoming-domain-courses.json' with {type:'json'}
import content from '../server/domain-knowledge.json' with {type:'json'}
const course='theory/domain-knowledge'
for(const role of ['plus','student','admin','guest'])test(`Marketing Analytics membership access for ${role}`,async({page})=>{
 test.setTimeout(60000)
 let enrolled=false,contentReads=0,enrollments=0
 await page.setViewportSize({width:role==='student'?1440:390,height:950})
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:`marketing-${role}`,name:'Hội viên',email:'member@test.local',role}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:catalog.filter(c=>role==='admin'||!restricted.includes(c.id)),theoryCards:cards.filter(c=>role==='admin'||!restricted.includes(c.course)||upcoming.includes(c.course)).map(c=>role!=='admin'&&upcoming.includes(c.course)?{...c,status:'updating'}:c)}})
  if(path==='/api/learning/enrollments'){
   if(route.request().method()==='PUT'){expect(role).not.toBe('guest');expect(route.request().postDataJSON().course).toBe(course);enrolled=true;enrollments++;return route.fulfill({json:{enrollment:{course,status:'approved',enrolledAt:1}}})}
   return route.fulfill({json:{enrollments:enrolled?[{course,status:'approved',enrolledAt:1}]:[]}})
  }
  if(path==='/api/admin/domain-knowledge'){contentReads++;expect(role).not.toBe('guest');expect(role==='admin'||enrolled).toBe(true);return route.fulfill({json:content})}
  if(path==='/api/learning/answers'){const url=new URL(route.request().url());expect(role).not.toBe('guest');return route.fulfill({json:{allowed:true,purchased:false,price:50000,content:content.lessons.find(l=>l.id===url.searchParams.get('lesson'))}})}
  if(path==='/api/learning/progress')return route.fulfill({json:{progress:[]}})
  return route.fulfill({json:{items:[],total:0,unreadCount:0,badges:[],edits:[],garden:{coins:0},rewards:[]}})
 })
 await page.goto('/theory?group=domain')
 const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:content.title,exact:true})})
 await expect(card.getByRole('link',{name:`${content.title} · ${content.lessons.length} bài học`,exact:true})).toBeVisible()
 await expect(card.getByText('Đang cập nhật',{exact:true})).toHaveCount(0)
 await expect(card.getByText('Chỉ admin',{exact:true})).toHaveCount(0)
 if(role==='guest')await expect(card.getByText('Miễn phí cho Plus và Pro',{exact:true})).toBeVisible()
 await page.goto('/theory/domain-knowledge?lesson=marketing-01')
 if(role==='guest'){
  await expect(page.getByRole('heading',{name:'Khóa học miễn phí cho Plus và Pro',exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:`Nâng cấp: ${content.title}`,exact:true})).toBeVisible()
  expect(contentReads).toBe(0);expect(enrollments).toBe(0)
 }else{
  if(role!=='admin'){
   await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học',exact:true})).toBeVisible()
   await page.getByRole('button',{name:`Ghi danh: ${content.title}`,exact:true}).click()
  }
  await expect(page.getByRole('heading',{level:1,name:content.lessons[0].title,exact:true})).toBeVisible()
  const nav=page.getByRole('navigation',{name:'Chủ đề kiến thức'})
  for(const category of [...new Set(content.lessons.map(l=>l.category))])await expect(nav.getByRole('button',{name:category,exact:false})).toBeVisible()
  await nav.getByRole('button',{name:'Phần 2 · Chuẩn bị và kiểm tra dữ liệu',exact:false}).click()
  await nav.getByRole('button',{name:'Xác định đơn vị dữ liệu và từ điển chỉ số',exact:false}).click()
  await expect(page.getByRole('heading',{level:1,name:'Xác định đơn vị dữ liệu và từ điển chỉ số',exact:true})).toBeVisible()
  await expect(page).toHaveURL(/lesson=marketing-15/)
  await expect(page.getByRole('complementary',{name:'Thuật ngữ trong bài'})).toContainText('AOV')
  const check=page.getByRole('region',{name:'Dừng lại và thử tự giải'})
  await expect(check.getByText('Vẫn có 2 đơn.',{exact:false})).not.toBeVisible()
  await check.getByText('Xem gợi ý',{exact:true}).click()
  await expect(check.getByText('Mã đơn không đổi; chỉ doanh thu tăng.',{exact:true})).toBeVisible()
  await check.getByText('Xem lời giải và cách hiểu',{exact:true}).click()
  await expect(check.getByText('Vẫn có 2 đơn.',{exact:false})).toBeVisible()
  expect(contentReads).toBeGreaterThan(0)
  expect(enrollments).toBe(role==='admin'?0:1)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
})
