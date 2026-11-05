import {test,expect,type Page} from '@playwright/test'
const code='a'.repeat(43)
async function setup(page:Page) {
 await page.route('**/api/auth/session',r=>r.fulfill({json:{user:{id:'referrer',name:'An',email:'an@example.test',role:'guest'},configured:true}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'theory/sql',title:'SQL cho Data Analyst (Cơ bản)',path:'/theory/sql',mode:'open',kind:'Lý thuyết'}]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
}
test('sharing provides a personal link and referral counts with a manual clipboard fallback',async({page})=>{
 await setup(page)
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('denied')}}}))
 await page.route('**/api/learning/referral',r=>r.fulfill({json:{code,path:'/theory/sql',count:2,total:5}}))
 await page.goto('/theory/sql')
 await page.getByRole('button',{name:'Chia sẻ lớp',exact:true}).click()
 const link=page.getByRole('textbox',{name:'Link giới thiệu lớp học'})
 await expect(link).toBeVisible()
 await expect(link).toHaveValue(new RegExp(`ref=${code}.*refCourse=theory%2Fsql`))
 await expect(page.getByRole('status').filter({hasText:'2 người'})).toBeVisible()
})
test('a shared link survives leaving the URL before enrollment',async({page})=>{
 await setup(page)
 let received:Record<string,unknown>|undefined
 await page.route('**/api/learning/enrollments',r=>{
  if(r.request().method()==='PUT') {
   received=r.request().postDataJSON()
   return r.fulfill({json:{enrollment:{course:'theory/sql',enrolledAt:Date.now(),status:'approved'}}})
  }
  return r.fulfill({json:{enrollments:[]}})
 })
 await page.goto(`/theory/sql?ref=${code}&refCourse=theory%2Fsql`)
 await page.getByRole('button',{name:/^Ghi danh:/}).waitFor()
 await page.goto('/theory/sql')
 await page.getByRole('button',{name:/^Ghi danh:/}).click()
 await expect.poll(()=>received).toMatchObject({course:'theory/sql',referral:code})
})
