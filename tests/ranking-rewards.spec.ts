import {test,expect} from '@playwright/test'
for(const {width,board} of [{width:1440,board:'level'},{width:390,board:'level'},{width:320,board:'level'},{width:390,board:'wealth'}])test(`weekly ${board} champion claims from bell, equips and keeps reward in inventory at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 const giftName=board==='level'?'Quán quân học tập':'Quán quân Tài Phiệt'
 const now=Date.now(),product={id:`frame-champion-${board}`,kind:'frame',name:giftName,description:'Khung vinh danh Top 1 Top chăm học tuần. Có hiệu lực 30 ngày kể từ khi nhận quà.',price:null,enabled:false,rewardOnly:true}
 let reward={id:'weekly-gift',board,productId:product.id,claimedAt:null as number|null,expiresAt:null as number|null,periodStart:now-7*86400000,periodEnd:now,points:120}
 let frame:string|null=null,attempts=0,read=false
 const snapshot=()=>({products:[product],orders:reward.claimedAt==null?[]:[{id:reward.id,productId:product.id,price:0,code:null,createdAt:reward.claimedAt,redeemedAt:reward.claimedAt,expiresAt:reward.expiresAt}],coins:500,frame})
 await page.route('**/api/**',async r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'champion',name:'An',email:'an@test.local',role:'guest',avatarFrame:frame}}})
  if(path==='/api/notifications')return r.fulfill({json:{items:[{id:'gift-note',title:'Quà Top 1 Top chăm học',body:'Chúc mừng bạn dẫn đầu tuần! Nhấn Nhận quà để mở khung vinh danh 30 ngày.',link:'/shop',ctaLabel:'Nhận quà',publishedAt:now,createdAt:now,updatedAt:now,read,reward}],total:1,page:1,pageSize:20,unreadCount:read?0:1,latestPublishedAt:now}})
  if(path==='/api/notifications/gift-note/view'){read=true;return r.fulfill({json:{ok:true}})}
  if(path==='/api/shop/claim-ranking-reward'){
   expect(r.request().postDataJSON()).toEqual({rewardId:reward.id})
   if(attempts++===0)return r.fulfill({status:503,json:{error:'Chưa nhận được quà. Bạn thử lại nhé.'}})
   reward={...reward,claimedAt:now,expiresAt:now+30*86400000}
   return r.fulfill({json:{...snapshot(),reward}})
  }
  if(path==='/api/shop/equip'){frame=r.request().postDataJSON().frame;return r.fulfill({json:snapshot()})}
  if(path==='/api/shop')return r.fulfill({json:snapshot()})
  if(path==='/api/learning/garden')return r.fulfill({json:{garden:{coins:500,version:1}}})
  return r.fulfill({json:{courses:[],enrollments:[],progress:[],badges:[],items:[],total:0,unreadCount:0}})
 })
 await page.goto('/shop')
 await expect(page.locator('.shop-card')).toHaveCount(0)
 await page.locator('.notification-trigger').click()
 await page.getByRole('button',{name:'Nhận quà',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Chưa nhận được quà')
 await page.getByRole('button',{name:'Nhận quà',exact:true}).click()
 const gift=page.getByRole('dialog',{name:giftName})
 await expect(gift).toBeVisible()
 await expect(gift.locator(`.avatar-frame-champion-${board} .avatar-frame-art`)).toBeVisible()
 await expect(gift).toContainText('Đồ của tôi')
 await gift.screenshot({path:`/tmp/ranking-gift-${board}-${width}.png`})
 await gift.getByRole('button',{name:'Dùng khung ngay'}).click()
 await expect(gift.getByRole('button',{name:'Đã trang bị'})).toBeVisible()
 await gift.getByRole('link',{name:'Mở túi đồ'}).click()
 await expect(page.getByRole('button',{name:'Đồ của tôi',exact:false})).toHaveAttribute('aria-pressed','true')
 const card=page.locator(`.shop-item-frame-champion-${board}`)
 await expect(card).toContainText('VINH DANH TOP 1 · 30 NGÀY')
 await expect(card).toContainText('Có hiệu lực đến')
 await expect(card.getByRole('button',{name:'Tháo khung'})).toBeVisible()
 await expect(card.getByRole('button',{name:'Đổi ngay'})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/ranking-reward-inventory-${width}.png`,fullPage:true})
 await card.getByRole('button',{name:'Tháo khung'}).click()
 await expect(card.getByRole('button',{name:'Dùng khung'})).toBeVisible()
 await page.locator('.notification-trigger').click()
 await expect(page.getByRole('button',{name:'Xem quà đã nhận'})).toBeVisible()
 expect(attempts).toBe(2)
})

test('expired champion frame remains in inventory with no equip or purchase action',async({page})=>{
 await page.setViewportSize({width:390,height:950})
 const now=Date.now(),productId='frame-champion-wealth'
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'past-winner',name:'An',email:'an@test.local',role:'guest',avatarFrame:null}}})
  if(path==='/api/shop')return r.fulfill({json:{products:[{id:productId,kind:'frame',name:'Quán quân Tài Phiệt',description:'Khung vinh danh Top 1 Top Tài Phiệt tuần.',price:null,enabled:false,rewardOnly:true}],orders:[{id:'expired-reward',productId,price:0,code:null,createdAt:now-31*86400000,redeemedAt:now-31*86400000,expiresAt:now-86400000}],coins:0,frame:null}})
  return r.fulfill({json:{items:[],total:0,unreadCount:0,courses:[],enrollments:[],progress:[],badges:[]}})
 })
 await page.goto('/shop?tab=owned')
 const card=page.locator('.shop-item-frame-champion-wealth')
 await expect(card.getByRole('button',{name:'Đã hết hạn',exact:true})).toBeDisabled()
 await expect(card.getByRole('button',{name:'Dùng khung'})).toHaveCount(0)
 await expect(card.getByRole('button',{name:'Đổi ngay'})).toHaveCount(0)
 await expect(card).toContainText('Đã hết hạn:')
})
