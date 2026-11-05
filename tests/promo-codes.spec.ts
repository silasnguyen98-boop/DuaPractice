import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`redeem Plus promo code with confirmation at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 let role='guest',expiry:number|null=null,redemptions=0
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'promo-user',role,name:'An',email:'an@promo.test',plusExpiresAt:expiry}}})
  if(path==='/api/promo-codes/preview'){expect(route.request().postDataJSON()).toEqual({code:'DUAPLUS7'});return route.fulfill({json:{code:'DUAPLUS7',durationLabel:'7 ngày',remaining:10,expiresAt:Date.now()+7*86400000}})}
  if(path==='/api/promo-codes/redeem'){expect(route.request().postDataJSON()).toEqual({code:'DUAPLUS7'});redemptions++;role='plus';expiry=Date.now()+7*86400000;return route.fulfill({json:{code:'DUAPLUS7',durationLabel:'7 ngày',expiresAt:expiry,alreadyRedeemed:false}})}
  return route.fulfill({json:{courses:[],theoryCards:[],practiceCards:[],enrollments:[],notifications:[],badges:[],progress:[],items:[]}})
 })
 await page.goto('/gifts?code=DUAPLUS7')
 const section=page.getByRole('region',{name:'Mã quà tặng',exact:true})
 await expect(section.locator('input')).toHaveValue('DUAPLUS7')
 await expect(section.getByRole('status')).toContainText('Bạn được tặng 7 ngày Plus')
 expect(redemptions).toBe(0)
 await section.getByRole('button',{name:'Nhận quà',exact:true}).click()
 await expect(section.getByRole('status')).toContainText('Đã nhận 7 ngày Plus!')
 await expect(section.getByRole('button',{name:'Dùng mã quà khác'})).toBeVisible()
 expect(redemptions).toBe(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await section.screenshot({path:`/tmp/promo-redeem-${width}.png`})
})
for(const width of [1440,390])test(`admin creates and manages limited Plus codes at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000})
 let entry:{id:string;code:string;duration:string;durationLabel:string;quantity:number;used:number;remaining:number;active:boolean;updatedAt:number}|null=null
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname,method=route.request().method()
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'promo-admin',role:'admin',name:'Admin',email:'admin@promo.test'}}})
  if(path==='/api/admin/overview')return route.fulfill({json:{counts:{guest:1,admin:1},summary:{courses:0,pending:0,activeLearners:0}}})
  if(path==='/api/admin/promo-codes'&&method==='GET')return route.fulfill({json:{codes:entry?[entry]:[],total:entry?1:0,page:1}})
  if(path==='/api/admin/promo-codes'&&method==='POST'){
   const body=route.request().postDataJSON();expect(body).toEqual({code:'WORKSP14',duration:'14d',quantity:25,rewardType:'plus',courseId:null,validUntil:null})
   entry={id:'sample',code:body.code,duration:body.duration,durationLabel:'14 ngày',quantity:25,used:2,remaining:23,active:true,updatedAt:1}
   return route.fulfill({status:201,json:{code:entry}})
  }
  if(path==='/api/admin/promo-codes/sample'&&method==='PATCH'){
   const body=route.request().postDataJSON();expect(body.updatedAt).toBe(entry!.updatedAt);entry={...entry!,quantity:body.quantity,active:body.active,remaining:body.quantity-entry!.used,updatedAt:entry!.updatedAt+1};return route.fulfill({json:{code:entry}})
  }
  if(path.endsWith('/redemptions'))return route.fulfill({json:{redemptions:[{name:'An',email:'an@promo.test',redeemedAt:Date.now(),expiresAt:Date.now()+14*86400000}],total:1,page:1}})
  return route.fulfill({json:{courses:[],enrollments:[],notifications:[],badges:[],items:[]}})
 })
 await page.goto('/admin?tab=promo-codes')
 await expect(page.getByRole('heading',{name:'Mã quà tặng',level:1,exact:true})).toBeVisible()
 await expect(page.getByLabel('Mã quà tặng',{exact:true})).toHaveAttribute('maxlength','8')
 await expect(page.getByLabel('Mã quà tặng',{exact:true})).toHaveAttribute('minlength','8')
 await expect(page.getByLabel('Thời gian sử dụng quà')).toHaveValue('7d')
 await expect(page.getByLabel('Thời gian sử dụng quà').locator('option')).toHaveText(['7 ngày','14 ngày','1 tháng','3 tháng'])
 await page.getByLabel('Mã quà tặng',{exact:true}).fill('WORKSP14')
 await page.getByLabel('Thời gian sử dụng quà').selectOption('14d')
 await page.getByLabel('Số lượng có thể nhận').fill('25')
 await page.getByRole('button',{name:'Tạo mã quà tặng',exact:true}).click()
 const card=page.locator('.promo-admin-card').filter({has:page.getByRole('heading',{name:'WORKSP14',exact:true})})
 await expect(card).toContainText('2/25')
 await expect(card.locator('.promo-gift-link a')).toHaveAttribute('href',new URL('/gifts?code=WORKSP14',page.url()).href)
 await page.context().grantPermissions(['clipboard-read','clipboard-write'])
 await card.getByRole('button',{name:'Sao chép link',exact:true}).click()
 await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(new URL('/gifts?code=WORKSP14',page.url()).href)
 await card.getByLabel('Tổng số lượt nhận').fill('40')
 await card.getByRole('button',{name:'Lưu số lượng'}).click()
 await expect(card).toContainText('2/40')
 await card.getByRole('button',{name:'Tạm dừng',exact:true}).click()
 await expect(card.getByRole('button',{name:'Mở lại',exact:true})).toBeVisible()
 await card.getByRole('button',{name:'Xem người nhận'}).click()
 await expect(card.getByRole('region',{name:'Người nhận mã WORKSP14'})).toContainText('an@promo.test')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.screenshot({path:`/tmp/promo-admin-${width}.png`,fullPage:true})
})
test('anonymous users sign in before redeeming Plus',async({page})=>{
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:null}})
  return route.fulfill({json:{courses:[],enrollments:[],badges:[],progress:[],items:[]}})
 })
 await page.goto('/gifts')
 await expect(page.getByRole('button',{name:'Đăng nhập để nhận quà'})).toBeVisible()
 await expect(page.getByRole('textbox',{name:'Mã quà tặng'})).toHaveCount(0)
})

test('exhausted promo shows an error without activating Plus',async({page})=>{
 let grants=0
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'free-user',role:'guest',name:'An',email:'an@promo.test'}}})
  if(path==='/api/promo-codes/preview')return route.fulfill({status:409,json:{error:'Mã đã hết lượt nhận.'}})
  if(path==='/api/promo-codes/redeem')grants++
  return route.fulfill({json:{courses:[],enrollments:[],badges:[],progress:[],items:[]}})
 })
 await page.goto('/gifts')
 const section=page.getByRole('region',{name:'Mã quà tặng',exact:true})
 await section.getByRole('textbox',{name:'Mã quà tặng'}).fill('EXHAUST1')
 await section.getByRole('button',{name:'Kiểm tra mã',exact:true}).click()
 await expect(section.getByRole('alert')).toContainText('Mã đã hết lượt nhận.')
 await expect(section.getByRole('button',{name:'Nhận quà',exact:true})).toHaveCount(0)
 expect(grants).toBe(0)
})

test('gift codes open from the account menu and stay outside upgrade',async({page})=>{
 await page.route('**/api/**',r=>{
  if(new URL(r.request().url()).pathname==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'gift-menu',name:'An',email:'an@example.test',role:'guest'}}})
  return r.fulfill({json:{courses:[],enrollments:[],notifications:[],badges:[],progress:[],items:[]}})
 })
 await page.goto('/upgrade')
 await expect(page.locator('#gift-code')).toHaveCount(0)
 await page.getByLabel('Menu tài khoản',{exact:true}).click()
 await page.getByRole('link',{name:'Nhập mã nhận quà',exact:true}).click()
 await expect(page).toHaveURL(/\/gifts$/)
 await expect(page.getByRole('heading',{name:'Nhập mã nhận quà',exact:true})).toBeVisible()
})

for(const rewardType of ['pro','course'])test(`admin creates ${rewardType} gift with deadline and recipient limit`,async({page})=>{
 let created:Record<string,unknown>|null=null
 await page.setViewportSize({width:390,height:900})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'admin-gift',role:'admin',name:'Admin',email:'a@test.example'}}})
  if(path==='/api/admin/promo-codes'&&r.request().method()==='POST'){created=r.request().postDataJSON();return r.fulfill({status:201,json:{code:{code:'NEWGIFT1',durationLabel:'1 tháng',rewardLabel:rewardType==='pro'?'Pro':'SQL nâng cao'}}})}
  if(path==='/api/admin/promo-codes')return r.fulfill({json:{codes:[],total:0,courses:[{id:'practice/sql-advanced',title:'SQL nâng cao'}]}})
  return r.fulfill({json:{courses:[],enrollments:[],items:[],counts:{},summary:{}}})
 })
 await page.goto('/admin?tab=promo-codes')
 await page.getByLabel('Loại quà tặng').selectOption(rewardType)
 if(rewardType==='course')await page.getByLabel('Lớp được tặng').selectOption('practice/sql-advanced')
 await page.getByLabel('Thời gian sử dụng quà').selectOption('1m')
 await page.getByLabel('Hạn chót nhập mã (giờ Việt Nam)').fill('2027-12-31T23:59')
 await page.getByLabel('Số lượng có thể nhận').fill('12')
 await page.getByRole('button',{name:'Tạo mã quà tặng',exact:true}).click()
 await expect(page.locator('.admin-notice')).toContainText('Đã tạo mã NEWGIFT1')
 expect(created).toEqual({code:'',rewardType,courseId:rewardType==='course'?'practice/sql-advanced':null,duration:'1m',quantity:12,validUntil:Date.parse('2027-12-31T23:59:00+07:00')})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
})
for(const rewardType of ['pro','course'])test(`Plus user previews and confirms ${rewardType} gift without premature grant`,async({page})=>{
 let claims=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'plus-gift',role:'plus',plusExpiresAt:null,name:'An',email:'a@test.example'}}})
  const benefit={code:'NEWGIFT1',durationLabel:'7 ngày',rewardType,rewardLabel:rewardType==='pro'?'Pro':'SQL nâng cao',remaining:12,expiresAt:Date.now()+7*86400000,validUntil:Date.now()+86400000,alreadyRedeemed:false}
  if(path==='/api/promo-codes/preview')return r.fulfill({json:benefit})
  if(path==='/api/promo-codes/redeem'){claims++;return r.fulfill({json:benefit})}
  return r.fulfill({json:{courses:[],enrollments:[],items:[],progress:[]}})
 })
 await page.goto('/gifts?code=NEWGIFT1')
 await expect(page.locator('.gift-reward-title')).toHaveText(rewardType==='pro'?'Pro':'SQL nâng cao')
 await expect(page.locator('.gift-reward-duration')).toContainText('7 ngày')
 await expect(page.locator('.promo-preview')).toContainText('Hạn chót nhận quà')
 expect(claims).toBe(0)
 await page.getByRole('button',{name:'Nhận quà',exact:true}).click()
 await expect(page.locator('.promo-success')).toContainText('Đã nhận 7 ngày')
 expect(claims).toBe(1)
})

test('gift link keeps its code through sign-in and does not redeem anonymously',async({page})=>{
 let claims=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:null}})
  if(path==='/api/promo-codes/redeem')claims++
  return r.fulfill({json:{courses:[],enrollments:[],items:[],progress:[]}})
 })
 await page.goto('/gifts?code=NEWGIFT1')
 await page.getByRole('button',{name:'Đăng nhập để nhận quà'}).click()
 const signIn=page.getByRole('link',{name:'Tiếp tục với Google'})
 await expect(signIn).toHaveAttribute('href',`/api/auth/google?return_to=${encodeURIComponent('/gifts?code=NEWGIFT1')}`)
 expect(claims).toBe(0)
})
test('expired gift link shows the reason automatically without consuming a redemption',async({page})=>{
 let claims=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'gift-expired',role:'guest',name:'An',email:'a@test.example'}}})
  if(path==='/api/promo-codes/preview')return r.fulfill({status:404,json:{error:'Mã đã hết hạn nhận.'}})
  if(path==='/api/promo-codes/redeem')claims++
  return r.fulfill({json:{courses:[],enrollments:[],items:[],progress:[]}})
 })
 await page.goto('/gifts?code=EXPIRED1')
 await expect(page.locator('.promo-error')).toHaveText('Mã đã hết hạn nhận.')
 await expect(page.getByRole('button',{name:'Nhận quà',exact:true})).toHaveCount(0)
 expect(claims).toBe(0)
})
for(const width of [1440,390])test(`course gift invitation stays readable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'gift-design',role:'guest',name:'An',email:'an@example.test'}}})
  if(path==='/api/promo-codes/preview')return r.fulfill({json:{code:'F4617F04',rewardType:'course',rewardLabel:'Thực chiến SQL trên bộ dữ liệu Retail Banking',durationLabel:'1 tháng',remaining:21,expiresAt:Date.now()+30*86400000,validUntil:Date.now()+4*86400000}})
  return r.fulfill({json:{courses:[],enrollments:[],items:[],progress:[]}})
 })
 await page.goto('/gifts?code=F4617F04')
 await expect(page.getByRole('heading',{name:'Thực chiến SQL trên bộ dữ liệu Retail Banking',exact:true})).toBeVisible()
 const claim=page.getByRole('button',{name:'Nhận quà',exact:true})
 await expect(claim).toBeInViewport()
 await expect(page.getByRole('textbox',{name:'Mã quà tặng',exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.screenshot({path:`/tmp/gift-invitation-${width}.png`,fullPage:true})
})
