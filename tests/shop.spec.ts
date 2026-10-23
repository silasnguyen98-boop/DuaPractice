import {test,expect} from '@playwright/test'
const products=[{id:'scholarship-10',kind:'voucher',name:'Học bổng 10%',description:'Voucher học bổng 10% lớp Bình dân học Data.',price:null,enabled:false},{id:'frame-leaf',kind:'frame',name:'Mầm xanh',description:'Một vòng lá xanh cho hành trình học mỗi ngày.',price:150,enabled:true},{id:'frame-sun',kind:'frame',name:'Nắng vàng',description:'Khung ánh vàng.',price:250,enabled:true},{id:'frame-sky',kind:'frame',name:'Bầu trời',description:'Sắc xanh trong trẻo quanh ảnh đại diện của bạn.',price:250,enabled:true}]
test('purchase confirmation, shared balance and equipping work at desktop and mobile sizes',async({page})=>{
 let coins=500,frame:string|null=null;const orders:{id:string;productId:string;price:number;code:null;createdAt:number;redeemedAt:null}[]=[]
 const snapshot=()=>({products,orders,coins,frame})
 await page.route('**/api/**',async route=>{const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{user:{id:'buyer',name:'Bạn học',email:'buyer@example.test',role:'guest',image:null,avatarFrame:frame},configured:true}})
  if(path==='/api/shop/buy'){expect(route.request().postDataJSON()).toEqual({productId:'frame-leaf',expectedPrice:150});coins-=150;orders.push({id:'order1',productId:'frame-leaf',price:150,code:null,createdAt:Date.now(),redeemedAt:null});return route.fulfill({json:{...snapshot(),garden:{coins,version:1}}})}
  if(path==='/api/shop/equip'){frame=route.request().postDataJSON().frame;return route.fulfill({json:snapshot()})}
  if(path==='/api/shop')return route.fulfill({json:snapshot()})
  if(path==='/api/learning/garden')return route.fulfill({json:{garden:{coins,version:orders.length}}})
  return route.fulfill({json:{badges:[],notifications:[],courses:[],enrollments:[]}})
 })
 await page.goto('/shop');await expect(page.getByRole('heading',{name:'Mầm xanh',exact:true})).toBeVisible()
 await page.screenshot({path:'/tmp/dua-shop-desktop.png',fullPage:true})
 const card=page.locator('.shop-card').filter({has:page.getByRole('heading',{name:'Mầm xanh',exact:true})})
 await card.getByRole('button',{name:'Đổi ngay'}).click();await expect(page.getByRole('dialog')).toContainText('350 DUA')
 await page.getByRole('button',{name:'Để sau'}).click();expect(orders).toHaveLength(0)
 await card.getByRole('button',{name:'Đổi ngay'}).click();await page.getByRole('button',{name:'Xác nhận đổi'}).click()
 await expect(page.locator('.shop-wallet strong')).toHaveText('350 DUA');await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
 await page.getByRole('button',{name:'Dùng khung'}).click();await expect(page.getByRole('button',{name:'Tháo khung'})).toBeVisible();await expect(page.locator('.auth-account summary .avatar-frame-leaf')).toBeVisible()
 await page.getByRole('button',{name:'Tháo khung'}).click();await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Tất cả',exact:true}).click();await page.screenshot({path:'/tmp/dua-shop-mobile.png',fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.setViewportSize({width:320,height:740});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.reload();await expect(page.locator('.shop-wallet strong')).toHaveText('350 DUA');await expect(page.getByRole('button',{name:'Dùng khung'})).toBeVisible()
})
