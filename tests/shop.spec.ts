import {test,expect} from '@playwright/test'
const products=[{id:'scholarship-10',kind:'voucher',name:'Học bổng 10%',description:'Voucher học bổng 10% lớp Bình dân học Data.',price:100000,enabled:true},{id:'frame-leaf',kind:'frame',name:'Mầm xanh',description:'Một vòng lá xanh cho hành trình học mỗi ngày.',price:5000,enabled:true},{id:'frame-sun',kind:'frame',name:'Nắng vàng',description:'Khung ánh vàng.',price:10000,enabled:true},{id:'frame-sky',kind:'frame',name:'Bầu trời',description:'Sắc xanh trong trẻo quanh ảnh đại diện của bạn.',price:15000,enabled:true}]
test('purchase confirmation, shared balance and equipping work at desktop and mobile sizes',async({page})=>{
 let coins=6000,frame:string|null=null;const orders:{id:string;productId:string;price:number;code:null;createdAt:number;redeemedAt:null}[]=[]
 const snapshot=()=>({products,orders,coins,frame})
 await page.route('**/api/**',async route=>{const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{user:{id:'buyer',name:'Bạn học',email:'buyer@example.test',role:'guest',image:null,avatarFrame:frame},configured:true}})
  if(path==='/api/shop/buy'){expect(route.request().postDataJSON()).toEqual({productId:'frame-leaf',expectedPrice:5000});coins-=5000;orders.push({id:'order1',productId:'frame-leaf',price:5000,code:null,createdAt:Date.now(),redeemedAt:null});return route.fulfill({json:{...snapshot(),garden:{coins,version:1}}})}
  if(path==='/api/shop/equip'){frame=route.request().postDataJSON().frame;return route.fulfill({json:snapshot()})}
  if(path==='/api/shop')return route.fulfill({json:snapshot()})
  if(path==='/api/learning/garden')return route.fulfill({json:{garden:{coins,version:orders.length}}})
  return route.fulfill({json:{badges:[],notifications:[],courses:[],enrollments:[]}})
 })
 await page.goto('/shop');await expect(page.getByRole('heading',{name:'Mầm xanh',exact:true})).toBeVisible()
 await expect(page.getByRole('link',{name:'Bình dân học Data',exact:true})).toHaveAttribute('href','/courses')
 await expect(page.locator('.shop-item-scholarship-10')).toContainText('100.000')
 await page.screenshot({path:'/tmp/dua-shop-desktop.png',fullPage:true})
 const card=page.locator('.shop-card').filter({has:page.getByRole('heading',{name:'Mầm xanh',exact:true})})
 await card.getByRole('button',{name:'Đổi ngay'}).click();await expect(page.getByRole('dialog')).toContainText('1.000 DUA')
 await page.getByRole('button',{name:'Để sau'}).click();expect(orders).toHaveLength(0)
 await card.getByRole('button',{name:'Đổi ngay'}).click();await page.getByRole('button',{name:'Xác nhận đổi'}).click()
 await expect(page.locator('.shop-wallet strong')).toHaveText('1.000 DUA');await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
 await page.getByRole('button',{name:'Dùng khung'}).click();await expect(page.getByRole('button',{name:'Tháo khung'})).toBeVisible();await expect(page.locator('.auth-account summary .avatar-frame-leaf')).toBeVisible()
 await page.getByRole('button',{name:'Tháo khung'}).click();await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Tất cả',exact:true}).click();await page.screenshot({path:'/tmp/dua-shop-mobile.png',fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.setViewportSize({width:320,height:740});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.reload();await expect(page.locator('.shop-wallet strong')).toHaveText('1.000 DUA');await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
})

const plusProduct={id:'plus-7d',kind:'membership',name:'Plus 1 ngày',description:'Kích hoạt EduLab Plus trong 1 ngày. Nếu đang có Plus, thời gian được cộng thêm vào hạn hiện tại.',price:50000,enabled:true}
for(const width of [1440,390,320])test(`buy one day of Plus for 50000 DUA at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 let coins=100000,role='guest',expiresAt:number|null=null,attempts=0
 const orders:{id:string;productId:string;price:number;code:null;createdAt:number;redeemedAt:number;expiresAt:number}[]=[],keys:string[]=[]
 const snapshot=()=>({products:[plusProduct,...products],orders,coins,frame:null})
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'plus-buyer',name:'An',email:'an@shop.test',role,plusExpiresAt:expiresAt}}})
  if(path==='/api/shop')return route.fulfill({json:snapshot()})
  if(path==='/api/shop/buy'){
   const body=route.request().postDataJSON();expect(body.productId).toBe('plus-7d');expect(body.expectedDurationDays).toBe(1);expect(body.expectedPrice).toBe(50000);expect(body.requestId).toMatch(/^[\w-]{36}$/);keys.push(body.requestId)
   if(attempts++===0)return route.fulfill({status:503,json:{error:'Chưa gửi được. Bạn thử lại nhé.'}})
   coins-=50000;role='plus';expiresAt=Math.max(Date.now(),expiresAt??0)+86400000;orders.unshift({id:'order-'+orders.length,productId:'plus-7d',price:50000,code:null,createdAt:Date.now(),redeemedAt:Date.now(),expiresAt})
   return route.fulfill({json:{...snapshot(),membership:{expiresAt,alreadyPurchased:false}}})
  }
  return route.fulfill({json:{courses:[],enrollments:[],progress:[],badges:[],items:[],notifications:[]}})
 })
 await page.goto('/shop')
 await page.getByRole('button',{name:'Gói Plus',exact:true}).click()
 const card=page.locator('.shop-card').filter({has:page.getByRole('heading',{name:'Plus 1 ngày',exact:true})})
 await expect(card).toContainText('50.000')
 await card.getByRole('button',{name:'Đổi ngay',exact:true}).click()
 const dialog=page.getByRole('dialog');await expect(dialog).toContainText('50.000 DUA');await expect(dialog).toContainText('Plus dự kiến có hiệu lực đến')
 await dialog.getByRole('button',{name:'Xác nhận đổi',exact:true}).click()
 await expect(dialog.getByRole('alert')).toContainText('Bạn thử lại')
 await dialog.getByRole('button',{name:'Xác nhận đổi',exact:true}).click()
 await expect(dialog).not.toBeVisible();await expect(page.locator('.shop-wallet strong')).toHaveText('50.000 DUA')
 expect(keys[0]).toBe(keys[1]);await expect(card.getByRole('button',{name:'Đổi thêm 1 ngày'})).toBeVisible()
 const firstExpiry=expiresAt!
 await card.getByRole('button',{name:'Đổi thêm 1 ngày'}).click();await page.getByRole('dialog').getByRole('button',{name:'Xác nhận đổi'}).click()
 await expect(page.locator('.shop-wallet strong')).toHaveText('0 DUA');expect(expiresAt).toBe(firstExpiry+86400000);expect(keys[2]).not.toBe(keys[1])
 await expect(card.getByRole('button',{name:'Chưa đủ DUA'})).toBeDisabled()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await card.screenshot({path:`/tmp/shop-plus-${width}.png`})
})
test('shop preserves Pro and unlimited Plus instead of offering an unnecessary purchase',async({page})=>{
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'pro',name:'An',email:'an@shop.test',role:'student'}}})
  if(path==='/api/shop')return route.fulfill({json:{products:[plusProduct],orders:[],coins:60000,frame:null}})
  return route.fulfill({json:{courses:[],enrollments:[],progress:[],badges:[],items:[],notifications:[]}})
 })
 await page.goto('/shop');await expect(page.getByRole('button',{name:'Bạn đang có Pro'})).toBeDisabled()
})

for(const width of [1280,390,320])test(`buy, equip and remove profile background at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 let coins=20000,background:string|null=null
 const product={id:'background-meadow',kind:'background',name:'Đồng cỏ bình yên',description:'Nền hồ sơ xanh dịu. Sở hữu vĩnh viễn.',price:8000,enabled:true}
 const orders:{id:string;productId:string;price:number;code:null;createdAt:number;redeemedAt:null}[]=[]
 const snapshot=()=>({products:[product],orders,coins,frame:null,background})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'background-ui',name:'Bạn học',role:'guest',image:null,profileBackground:background}}})
  if(path==='/api/shop')return r.fulfill({json:snapshot()})
  if(path==='/api/shop/buy'){expect(r.request().postDataJSON()).toEqual({productId:product.id,expectedPrice:8000});coins-=8000;orders.push({id:'background-order',productId:product.id,price:8000,code:null,createdAt:Date.now(),redeemedAt:null});return r.fulfill({json:{...snapshot(),garden:{coins,version:1}}})}
  if(path==='/api/shop/equip'){background=r.request().postDataJSON().background;return r.fulfill({json:snapshot()})}
  if(path==='/api/learning/garden')return r.fulfill({json:{garden:{coins,xp:0,version:1}}})
  return r.fulfill({json:{courses:[],enrollments:[],progress:[],items:[],badges:[],total:0,unreadCount:0}})
 })
 await page.goto('/shop')
 await page.getByRole('button',{name:'Nền hồ sơ',exact:true}).click()
 await expect(page.locator('.profile-background-preview')).toHaveAttribute('data-profile-background',product.id)
 await page.getByRole('button',{name:'Xem thử nền Đồng cỏ bình yên',exact:true}).click()
 const demo=page.getByRole('dialog',{name:'Đồng cỏ bình yên',exact:true})
 await expect(demo.locator('.shop-background-demo-bio strong')).toHaveText('Bạn học')
 await expect(demo.locator('.shop-background-demo-bio')).toHaveCSS('background-color','rgba(255, 255, 255, 0.95)')
 await demo.screenshot({path:`/tmp/background-demo-${width}.png`})
 await page.getByRole('button',{name:'Quay lại cửa hàng',exact:true}).click()
 expect(orders).toHaveLength(0);expect(coins).toBe(20000)
 await page.getByRole('button',{name:'Đổi ngay',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('12.000 DUA')
 await page.getByRole('button',{name:'Xác nhận đổi',exact:true}).click()
 await page.getByRole('button',{name:'Dùng nền',exact:true}).click()
 await expect(page.getByRole('button',{name:'Tháo nền',exact:true})).toBeVisible()
 await page.screenshot({path:`/tmp/shop-background-${width}.png`,fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.goto('/profile')
 await expect(page.locator('.profile-identity')).toHaveAttribute('data-profile-background',product.id)
 await expect(page.locator('.profile-identity')).not.toHaveCSS('background-image','none')
 await page.screenshot({path:`/tmp/profile-background-${width}.png`,fullPage:true})
 await page.reload();await expect(page.locator('.profile-identity')).toHaveAttribute('data-profile-background',product.id)
 await page.goto('/shop');await page.getByRole('button',{name:'Đồ của tôi',exact:true}).click()
 await page.getByRole('button',{name:'Tháo nền',exact:true}).click()
 await expect(page.getByRole('button',{name:'Dùng nền',exact:true})).toBeVisible()
 await expect(page.locator('.shop-wallet strong')).toContainText('12.000')
 await page.goto('/profile');await expect(page.locator('.profile-identity')).not.toHaveAttribute('data-profile-background')
})
