import {test,expect} from '@playwright/test'
const formUrl='https://forms.gle/thYBMYoCR5PVfmaS6'
for(const width of [1440,390,320])test(`feedback event explains 14 plus 16 days and links to the supplied form at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',route=>{
  if(new URL(route.request().url()).pathname==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'learner',role:'guest',name:'Người học',email:'learner@example.test'}}})
  return route.fulfill({json:{courses:[],enrollments:[],contacts:[],items:[],notifications:[],badges:[],unread:0}})
 })
 await page.goto('/community/feedback')
 await expect(page.locator('h1')).toContainText('Giúp DUA Edu tốt hơn')
 const rewards=page.getByRole('region',{name:'Phần thưởng feedback'})
 await expect(rewards).toContainText('14');await expect(rewards).toContainText('+16');await expect(rewards).toContainText('Tổng cộng 30 ngày Plus')
 await expect(page.getByRole('link',{name:'Điền form feedback',exact:true})).toHaveAttribute('href',formUrl)
 await expect(page.getByRole('link',{name:'Mở form feedback',exact:true})).toHaveAttribute('target','_blank')
 await expect(page.locator('.feedback-account')).toContainText('learner@example.test')
 await expect(page.locator('main')).not.toContainText('Giới hạn 100')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/dua-feedback-event-${width}.png`,fullPage:true})
})
test('admin verifies form and grants 14 days, then a separate 16-day useful-feedback bonus',async({page})=>{
 let baseAt:number|null=null,bonusAt:number|null=null
 const grants:string[]=[]
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'admin',role:'admin',name:'Admin',email:'admin@example.test'}}})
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
