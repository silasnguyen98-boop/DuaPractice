import {test,expect} from '@playwright/test'
import type {GardenState} from '../src/gardenModel'
const initial=():GardenState=>({water:4,fertilizer:1,coins:40,seeds:{daisy:3,sunflower:0,rose:0,orchid:0},plots:[null,null,null],decorations:[],unlocks:[],harvested:0,history:[{event:'login:today',label:'Điểm danh hôm nay · +1 hạt cúc',at:Date.now()}],version:1})
async function setup(page:import('@playwright/test').Page){
 let state=initial(),fail=false
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'garden-ui',name:'Minh Anh',email:'garden@test.local',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 await page.route('**/api/learning/garden',r=>{
  if(r.request().method()==='POST'){
   const body=r.request().postDataJSON()
   if(fail)return r.fulfill({status:400,json:{error:'Chưa đủ DUA Coins.'}})
   expect(body.version).toBe(state.version)
   if(body.type==='plant'){state.seeds[body.flower]--;state.plots[body.plot]={flower:body.flower,growth:0}}
   if(body.type==='water'){state.water--;state.plots[body.plot]!.growth++}
   if(body.type==='fertilize'){state.fertilizer--;state.plots[body.plot]!.growth+=2}
   if(body.type==='harvest'){state.plots[body.plot]=null;state.coins+=18;state.harvested++}
   if(body.type==='buy-seed'){state.coins-=8;state.seeds.daisy++}
   if(body.type==='expand'){state.coins-=30;state.plots.push(null)}
   if(body.type==='buy-decoration'){state.coins-=25;state.decorations.push(body.decoration)}
   state.version++
  }
  return r.fulfill({json:{garden:state}})
 })
 return {setFail:()=>{fail=true},setState:(next:GardenState)=>{state=next}}
}
test('garden supports planting, care, harvest, seed purchase and more land',async({page})=>{
 await setup(page)
 await page.goto('/garden')
 await expect(page.getByRole('heading',{name:'Khu vườn của Minh Anh'})).toBeVisible()
 await expect(page.locator('.garden-plot')).toHaveCount(3)
 await page.screenshot({path:'/tmp/garden-desktop.png',fullPage:true})
 await page.getByRole('button',{name:'Gieo hạt',exact:true}).first().click()
 await page.getByRole('button',{name:'Tưới nước ô 1',exact:true}).click()
 await page.getByRole('button',{name:'Bón phân ô 1',exact:true}).click()
 await page.getByRole('button',{name:'Tưới nước ô 1',exact:true}).click()
 await expect(page.getByRole('button',{name:'Thu hoạch +18'})).toBeVisible()
 await page.screenshot({path:'/tmp/garden-bloom.png',fullPage:true})
 await page.getByRole('button',{name:'Thu hoạch +18'}).click()
 await expect(page.locator('.garden-resource.coins strong')).toHaveText('58')
 await expect(page.locator('.navigation-dua-coins')).toHaveAccessibleName('58 DUA Coins. Mở khu vườn')
 await page.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true}).click()
 await expect(page.locator('.garden-resource.coins strong')).toHaveText('50')
 await expect(page.locator('.navigation-dua-coins strong')).toHaveText('50')
 await page.getByRole('button',{name:'Mở thêm ô đất',exact:false}).click()
 await expect(page.locator('.garden-plot')).toHaveCount(4)
 await page.reload()
 await expect(page.locator('.garden-plot')).toHaveCount(4)
 await expect(page.locator('.garden-resource.coins strong')).toHaveText('20')
})
test('mobile layout, decoration shop, locked flower and server error',async({page})=>{
 const controls=await setup(page)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.getByRole('button',{name:'Mua hạt Lan ánh trăng'})).toBeDisabled()
 await page.getByRole('button',{name:'Trang trí',exact:true}).click()
 await page.getByRole('button',{name:'Mua Bướm ghé vườn'}).click()
 await expect(page.getByLabel('Trang trí đang sở hữu')).toContainText('Bướm ghé vườn')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/garden-mobile.png',fullPage:true})
 controls.setFail()
 await page.getByRole('button',{name:'Gieo hạt',exact:true}).first().click()
 await expect(page.getByRole('alert')).toContainText('Chưa đủ DUA Coins.')
 await expect(page.locator('.garden-plot.is-planted')).toHaveCount(0)
})
test('garden has retry and guest login states',async({page})=>{
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.goto('/garden')
 await page.getByRole('button',{name:'Đăng nhập để bắt đầu'}).click()
 await expect(page.getByRole('dialog')).toBeVisible()
 await expect(page.locator('.garden-wallet')).toHaveCount(0)
 await expect(page.locator('.navigation-dua-coins')).toHaveCount(0)
})

test('DUA balance is visible outside garden, refreshes on focus and links back to garden',async({page})=>{
 const controls=await setup(page)
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 const state=initial();state.coins=6;controls.setState(state)
 await page.goto('/profile')
 await expect(page.getByRole('link',{name:'6 DUA Coins. Mở khu vườn',exact:true})).toBeVisible()
 const next={...state,coins:24,version:2};controls.setState(next)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.navigation-dua-coins strong')).toHaveText('24')
 await page.setViewportSize({width:360,height:800})
 await expect(page.locator('.navigation-dua-coins')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/dua-coins-header-mobile.png'})
 await page.locator('.navigation-dua-coins').click()
 await expect(page).toHaveURL(/\/garden$/)
 await expect(page.locator('.navigation-dua-coins strong')).toHaveText('24')
})

test('garden shows offline growth, level progress and automatically awarded missions',async({page})=>{
 const controls=await setup(page)
 const state=initial()
 state.xp=135;state.level=2;state.study={day:'2026-10-21',seconds:840,nextMinutes:20}
 state.missions=[{id:'daily:theory',name:'Một bài lý thuyết hôm nay',value:1,goal:1,prize:'+2 nước',period:'daily',done:true},{id:'weekly:practice',name:'Năm bài thực hành tuần này',value:2,goal:5,prize:'+2 phân bón',period:'weekly',done:false}]
 state.plots[0]={flower:'daisy',growth:2,care:0,plantedAt:Date.now()-150000,readyAt:Date.now()+150000}
 controls.setState(state)
 await page.goto('/garden')
 await expect(page.getByRole('heading',{name:'Cấp 2'})).toBeVisible()
 await expect(page.getByLabel('Cấp độ khu vườn')).toContainText('14 phút')
 await expect(page.locator('.garden-missions .is-done')).toContainText('Đã nhận')
 await expect(page.getByLabel('Ô đất 1', {exact:true})).toContainText('Nở sau')
 await page.getByRole('button',{name:'Trang trí',exact:true}).click()
 await expect(page.getByRole('button',{name:'Mua Đèn sao bền bỉ'})).toBeDisabled()
 const matured={...state,version:2,plots:[{...state.plots[0]!,growth:4},null,null]}
 controls.setState(matured)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.getByRole('button',{name:'Thu hoạch +18'})).toBeVisible()
 await page.setViewportSize({width:390,height:844})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/garden-progression-mobile.png',fullPage:true})
})

test('owned decorations are placed in the landscape and shop previews fit desktop and mobile',async({page})=>{
 const controls=await setup(page)
 const state=initial();state.decorations=['pot','fence','butterfly','lantern','starlight'];state.plots=[{flower:'daisy',growth:4},{flower:'sunflower',growth:5},{flower:'rose',growth:2}];controls.setState(state)
 await page.goto('/garden')
 const scene=page.getByRole('group',{name:'Cảnh khu vườn'})
 await expect(scene.getByRole('img',{name:'Chậu gốm giữ lửa',exact:true})).toBeVisible()
 await expect(scene.getByRole('img',{name:'Bướm ghé vườn',exact:true})).toBeVisible()
 await expect(scene.locator('.garden-scene-fence')).toBeVisible()
 await expect(page.locator('.garden-decoration-shelf')).toHaveCount(0)
 await page.getByRole('button',{name:'Trang trí',exact:true}).click()
 await expect(page.locator('.garden-decor-card.is-owned')).toHaveCount(5)
 await expect(page.getByRole('button',{name:'Mua Chậu gốm giữ lửa'})).toBeDisabled()
 await page.addStyleTag({content:'.app-navigation { visibility: hidden !important; }'})
 await page.locator('.garden-land').screenshot({path:'/tmp/garden-decor-landscape-desktop.png'})
 await page.locator('.garden-shop').screenshot({path:'/tmp/garden-decor-shop-desktop.png'})
 await page.setViewportSize({width:390,height:844})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await expect(scene.getByRole('img',{name:'Đèn sao bền bỉ'})).toBeVisible()
 await page.locator('.garden-land').screenshot({path:'/tmp/garden-decor-landscape-mobile.png'})
 await page.locator('.garden-shop').screenshot({path:'/tmp/garden-decor-shop-mobile.png'})
})
