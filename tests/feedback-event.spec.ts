import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'

const survey = JSON.parse(readFileSync(new URL('../server/feedback-survey.json',import.meta.url),'utf8'))

for(const width of [1440,390,320])test(`feedback survey offers gifts and opens the new form at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',route=>{
  const path = new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:null}})
  if(path==='/api/world/events'){
   const serverTime=Date.now()
   return route.fulfill({json:{serverTime,events:[{id:survey.id,enabled:true,startsAt:serverTime-1,endsAt:0}]}})
  }
  return route.fulfill({json:{courses:[],enrollments:[],contacts:[],items:[],notifications:[],badges:[],unread:0}})
 })
 await page.goto('/community/feedback')
 await expect(page.getByRole('heading',{name:'Góp ý trải nghiệm, nhận quà'})).toBeVisible()
 await expect(page.locator('.feedback-event .mission-pineapple svg[data-species="data-starter-lime"]')).toBeVisible()
 await expect(page.getByRole('link',{name:'Mở form góp ý'})).toHaveAttribute('href',survey.formUrl)
 await expect(page.locator('main')).toContainText('một món quà bí mật')
 await expect(page.locator('main')).toContainText('một món quà to bự')
 await expect(page.locator('main')).not.toContainText('Plus')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)

 await page.emulateMedia({colorScheme:'dark'})
 await page.reload()
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 await expect(page.locator('.feedback-event .mission-hero')).toHaveCSS('background-color','rgb(27, 39, 32)')
 await expect(page.locator('.feedback-invitation p').first()).toHaveCSS('color','rgb(192, 205, 188)')
 await expect(page.getByRole('link',{name:'Mở form góp ý'})).toHaveAttribute('href',survey.formUrl)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('closed survey does not show the form link',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({json:{events:[],serverTime:Date.now(),courses:[],enrollments:[],items:[],user:null}}))
 await page.goto('/community/feedback')
 await expect(page.getByText('Sự kiện hiện chưa nhận phản hồi.')).toBeVisible()
 await expect(page.getByRole('link',{name:'Mở form góp ý'})).toHaveCount(0)
})

test('admin verifies form and grants 14 days, then a separate 16-day useful-feedback bonus',async({page})=>{
 let baseAt:number|null=null,bonusAt:number|null=null
 const grants:string[]=[]
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'admin',role:'admin',name:'Admin',email:'admin@example.test'}}})
  if(path==='/api/admin/community-missions')return route.fulfill({json:{claims:[],total:0,pageSize:50}})
  if(path==='/api/admin/feedback-rewards'){
   const entry={userId:'learner',email:'learner@example.test',name:'Người góp ý',role:baseAt?'plus':'guest',disabled:0,baseAt,bonusAt,expiresAt:baseAt?Date.now()+(bonusAt?30:14)*86400000:null,note:''}
   if(route.request().method()==='POST'){
    const body=route.request().postDataJSON();expect(body.email).toBe(entry.email);expect(body.verified).toBe(true);grants.push(body.stage)
    if(body.stage==='base'){baseAt=Date.now();entry.baseAt=baseAt}else{expect(body.note).toContain('Mô tả rõ');bonusAt=Date.now();entry.bonusAt=bonusAt}
    return route.fulfill({json:{entry}})
   }
   return route.fulfill({json:{entries:[entry],total:1,pageSize:50}})
  }
  return route.fulfill({json:{entries:[],items:[],contacts:[],courses:[],enrollments:[],notifications:[],badges:[],counts:{admin:1},summary:{}}})
 })
 await page.goto('/admin?tab=community-missions')
 await page.getByRole('button',{name:'Feedback · Đã kết thúc',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Feedback trải nghiệm · Plus 14 + 16 ngày'})).toBeVisible()
 const base=page.getByRole('button',{name:'Cấp Plus 14 ngày từ form',exact:true})
 await expect(base).toBeDisabled()
 await page.getByRole('checkbox',{name:'Đã đối chiếu feedback của learner@example.test trên form'}).check()
 await base.click()
 const bonus=page.getByRole('button',{name:'Góp ý hữu ích · thêm Plus 16 ngày',exact:true})
 await expect(bonus).toBeDisabled()
 await page.getByRole('checkbox',{name:'Đã đối chiếu feedback của learner@example.test trên form'}).check()
 await page.getByLabel('Nhận xét feedback của learner@example.test').fill('Mô tả rõ thao tác bị lỗi, có ví dụ và đề xuất sửa hữu ích')
 await bonus.click()
 await expect(page.getByText('Đã nhận đủ phần thưởng sự kiện',{exact:true})).toBeVisible()
 expect(grants).toEqual(['base','bonus'])
})
