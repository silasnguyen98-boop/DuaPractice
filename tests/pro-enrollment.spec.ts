import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8'))
for (const role of [null,'guest','student']) test(`Pro course action for ${role ?? 'visitor'}`, async ({page}) => {
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true,user:role ? {id:'pro-flow',name:'An',email:'an@example.test',role} : null}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:courses.map((c:{id:string})=>({...c,mode:c.id==='theory/sql-advanced'?'approval':'open'}))}}))
  await page.route('**/api/learning/progress', r => r.fulfill({json:{progress:[]}}))
  await page.route('**/api/notifications**', r => r.fulfill({json:{items:[],unreadCount:0,total:0}}))
  let puts=0
  await page.route('**/api/learning/enrollments', r => {
    if (r.request().method()==='PUT') { puts++; return r.fulfill({json:{enrollment:{course:'theory/sql-advanced',status:'approved',enrolledAt:1}}}) }
    return r.fulfill({json:{enrollments:[]}})
  })
  await page.goto('/theory')
  const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:'SQL cho Data Analyst (Nâng cao)',exact:true})})
  await expect(card.getByText('Dành riêng cho DataLab Pro',{exact:true})).toBeVisible()
  if(role==='student') {
    await card.getByRole('button',{name:/^Ghi danh:/}).click()
    await expect(card.getByRole('link',{name:/^Bắt đầu học:/})).toBeVisible()
    await expect(card.getByText('Dành riêng cho DataLab Pro',{exact:true})).toBeVisible()
    expect(puts).toBe(1)
    await expect(page).toHaveURL(/\/theory$/)
  } else {
    await card.getByRole('button',{name:/^Nâng cấp:/}).click()
    await expect(page).toHaveURL(/\/upgrade$/)
    expect(puts).toBe(0)
    await expect(page.locator('.auth-dialog[open]')).toHaveCount(0)
  }
})
test('advanced Python hides free pricing and blocks a Free account with a legacy approval',async({page})=>{
 const course='theory/python-data-analyst-advanced',title='Python cho Data Analyst (Nâng cao)'
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'old-free',name:'Free',email:'free@example.test',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course,status:'approved',enrolledAt:1}]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
 await page.goto('/theory?subject=python')
 const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:title,exact:true})})
 await expect(card.getByText('Dành riêng cho DataLab Pro',{exact:true})).toBeVisible()
 await expect(card.getByText('Miễn phí',{exact:true})).toHaveCount(0)
 await expect(card.getByRole('button',{name:`Nâng cấp: ${title}`,exact:true})).toBeVisible()
 await page.goto('/theory/python-data-analyst-advanced')
 await expect(page.locator('.course-access-shell')).toBeVisible()
 await expect(page.getByRole('button',{name:`Nâng cấp: ${title}`,exact:true})).toBeVisible()
})
