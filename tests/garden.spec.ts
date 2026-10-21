import {test,expect} from '@playwright/test'
import catalog from '../src/gardenCatalog.json' with {type:'json'}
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
   if(body.type==='buy-animal'){state.coins-=catalog.animals.find(a=>a.id===body.animal)!.price;state.animals??={};state.animals[body.animal]=(state.animals[body.animal]??0)+1}
   if(body.type==='buy-decoration'){state.coins-=25;state.decorations.push(body.decoration)}
   state.version++
  }
  return r.fulfill({json:{garden:state}})
 })
 return {setFail:()=>{fail=true},setState:(next:GardenState)=>{state=next}}
}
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

test('garden keeper opens missions and reward journal without leaving panels on the playfield',async({page})=>{
 const controls=await setup(page),state=initial()
 state.missions=[{id:'daily:theory',name:'Một bài lý thuyết hôm nay',value:1,goal:1,prize:'+2 nước',period:'daily',done:true},{id:'weekly:practice',name:'Năm bài thực hành tuần này',value:2,goal:5,prize:'+2 phân bón',period:'weekly',done:false}]
 controls.setState(state)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.locator('.garden-sidebar .garden-missions,.garden-sidebar .garden-journal')).toHaveCount(0)
 await expect(page.getByRole('dialog')).toHaveCount(0)
 const keeper=page.getByRole('button',{name:'Nói chuyện với Người giữ vườn'})
 await expect(keeper).toBeVisible()
 await page.getByRole('group',{name:'Cảnh khu vườn'}).screenshot({path:'/tmp/garden-keeper-scene-mobile.png'})
 await keeper.click()
 const dialog=page.getByRole('dialog',{name:'Người giữ vườn'})
 await expect(dialog).toBeVisible()
 await expect(dialog.getByRole('tab',{name:/Nhiệm vụ/})).toHaveAttribute('aria-selected','true')
 await expect(dialog.getByRole('tabpanel')).toContainText('Đã nhận')
 await expect(dialog.getByRole('progressbar',{name:'Năm bài thực hành tuần này'})).toHaveAttribute('value','2')
 await page.screenshot({path:'/tmp/garden-keeper-missions-mobile.png'})
 await dialog.getByRole('tab',{name:'Nhật ký',exact:true}).click()
 await expect(dialog.getByRole('tabpanel')).toContainText('Điểm danh hôm nay · +1 hạt cúc')
 await expect(dialog.getByRole('tabpanel').locator('time')).toHaveCount(1)
 await page.screenshot({path:'/tmp/garden-keeper-journal-mobile.png'})
 await page.keyboard.press('ArrowLeft')
 await expect(dialog.getByRole('tab',{name:/Nhiệm vụ/})).toHaveAttribute('aria-selected','true')
 await page.keyboard.press('Escape')
 await expect(dialog).toHaveCount(0)
 await expect(keeper).toBeFocused()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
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


test('planting, care and harvesting happen on the selected ground tile through a focused care panel',async({page})=>{
 await setup(page)
 await page.goto('/garden')
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 const tile=page.getByRole('button',{name:/Chăm sóc ô đất 1:/})
 await expect(tile).toContainText('Hạt đã gieo')
 await expect(tile).toBeFocused()
 await tile.click()
 const panel=page.getByRole('dialog',{name:'Ô đất 1 · Cúc họa mi'})
 await expect(panel).toContainText('Hạt đã nằm trong đất')
 await page.getByRole('button',{name:'Tưới nước ô 1',exact:true}).click()
 await page.getByRole('button',{name:'Bón phân ô 1',exact:true}).click()
 await page.getByRole('button',{name:'Tưới nước ô 1',exact:true}).click()
 await page.getByRole('button',{name:'Thu hoạch +18 DUA',exact:true}).click()
 await expect(panel).toHaveCount(0)
 await expect(page.locator('.garden-balance-strip .coins strong')).toHaveText('58')
 await expect(page.locator('.navigation-dua-coins')).toHaveAccessibleName('58 DUA Coins. Mở khu vườn')
 await page.getByRole('button',{name:'Mở tiệm hạt và trang trí'}).click()
 await page.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true}).click()
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await page.getByRole('button',{name:/Mở thêm ô đất/}).click()
 await expect(page.locator('.garden-tile')).toHaveCount(4)
 await page.reload()
 await expect(page.locator('.garden-tile')).toHaveCount(4)
 await expect(page.locator('.garden-balance-strip .coins strong')).toHaveText('20')
})

test('64 plots stay paginated and seed roots lie inside their soil on desktop and mobile',async({page})=>{
 const controls=await setup(page),state=initial()
 state.plots=Array.from({length:64},()=>null)
 state.plots[56]={flower:'sunflower',growth:5};controls.setState(state)
 await page.goto('/garden')
 await expect(page.locator('.garden-tile')).toHaveCount(8)
 await expect(page.getByRole('button',{name:/Mở thêm ô đất/})).toHaveCount(0)
 await page.getByRole('combobox',{name:'Chọn khu đất'}).selectOption('7')
 await expect(page.locator('.garden-area-bar')).toContainText('Ô 57–64 / 64')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 64',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chọn hạt cho ô đất 64')
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect(page.getByRole('button',{name:/Chăm sóc ô đất 64:/})).toContainText('Hạt đã gieo')
 for(const width of [1440,768,390,360]){
  await page.setViewportSize({width,height:900})
  await expect(page.locator('.garden-tile')).toHaveCount(8)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  for(const tile of await page.locator('.garden-tile.is-planted').all()){
   const soil=await tile.locator('.garden-tile-earth').boundingBox(),art=await tile.locator('.garden-tile-art').boundingBox()
   const rootY=art!.y+art!.height*.9
   expect(rootY).toBeGreaterThan(soil!.y)
   expect(rootY).toBeLessThan(soil!.y+soil!.height)
  }
 }
 await expect(page.getByRole('combobox',{name:'Chọn khu đất'})).toHaveValue('7')
 await page.getByRole('button',{name:'Khu đất trước',exact:true}).click()
 await expect(page.locator('.garden-area-bar')).toContainText('Ô 49–56 / 64')
 await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('purchased animals live alongside flowers in one garden after reload',async({page})=>{
 const controls=await setup(page),state=initial();state.coins=200;controls.setState(state)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.getByRole('region',{name:'Khu vườn chung'})).toBeVisible()
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await expect(page.locator('.garden-roamer')).toHaveCount(0)
 await page.getByRole('button',{name:'Mua động vật',exact:true}).click()
 await expect(page.getByRole('button',{name:'Động vật',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Mua Gà mái',exact:true}).click()
 await page.getByRole('button',{name:'Mua Gà mái',exact:true}).click()
 await expect(page.locator('.garden-shop-balance')).toContainText('110')
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await expect(page.locator('.garden-roamer')).toHaveCount(2)
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await expect(page.getByRole('region',{name:'Khu vườn chung'})).toContainText('2/16 bạn trong vườn')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/garden-clean-animals-mobile.png',fullPage:true})
 await page.reload()
 await expect(page.locator('.garden-roamer')).toHaveCount(2)
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await page.getByRole('button',{name:'Mở kho đồ'}).click()
 await expect(page.getByRole('dialog',{name:'Kho đồ của bạn'})).toContainText('Gà mái ×2')
})

test('seed errors keep the dialog open and an empty inventory links to the shop',async({page})=>{
 const controls=await setup(page)
 await page.goto('/garden')
 controls.setFail()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect(page.getByRole('dialog')).toBeVisible()
 await expect(page.getByRole('alert')).toContainText('Chưa đủ DUA Coins.')
 await expect(page.locator('.garden-tile.is-planted')).toHaveCount(0)
 await page.keyboard.press('Escape')
 await expect(page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true})).toBeFocused()
 const next=initial();next.seeds={daisy:0,sunflower:0,rose:0,orchid:0};next.version=2;controls.setState(next)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.garden-balance-strip .seeds strong')).toHaveText('0')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Bạn chưa có hạt để gieo')
 await page.getByRole('button',{name:'Ghé tiệm hạt giống'}).click()
 await expect(page.getByRole('dialog',{name:'Tiệm hạt & đồ xinh'})).toBeVisible()
 await expect(page.getByRole('button',{name:'Mua hạt Lan ánh trăng'})).toBeDisabled()
})

test('the simplified field preserves decorations, help and inventory without floating controls over crops',async({page})=>{
 const controls=await setup(page),state=initial()
 state.xp=135;state.level=2;state.study={day:'2026-10-21',seconds:840,nextMinutes:20}
 state.decorations=['pot','fence','butterfly','lantern','starlight']
 state.animals={chicken:2,rabbit:1,duck:1,cow:1}
 state.plots=[{flower:'daisy',growth:4},{flower:'sunflower',growth:5},{flower:'rose',growth:2},{flower:'orchid',growth:7},null,{flower:'rose',growth:0},null,null]
 controls.setState(state)
 await page.goto('/garden')
 await expect(page.getByLabel('Cấp độ khu vườn')).toContainText('Cấp 2')
 await expect(page.getByRole('button',{name:'Xem tiến độ học hôm nay'})).toContainText('14 phút')
 await expect(page.getByRole('img',{name:'Chậu gốm giữ lửa',exact:true})).toBeVisible()
 await expect(page.locator('.garden-farm-dock')).toHaveCount(0)
 for(const width of [1440,768,390,360]){
  await page.setViewportSize({width,height:1000})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const scene=await page.locator('.garden-scene').boundingBox(),field=await page.locator('.garden-field-grid').boundingBox()
  expect(field!.y+field!.height).toBeLessThanOrEqual(scene!.y)
 }
 await page.setViewportSize({width:1440,height:1000})
 await page.screenshot({path:'/tmp/garden-clean-desktop.png',fullPage:true})
 await expect(page.locator('.garden-yard .garden-roamer')).toHaveCount(5)
 await page.setViewportSize({width:390,height:844})
 await page.screenshot({path:'/tmp/garden-clean-mobile.png',fullPage:true})
 await page.getByRole('button',{name:'Mở hướng dẫn chơi'}).click()
 await expect(page.getByRole('dialog',{name:'Cách chơi DUA Garden'})).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(page.getByRole('button',{name:'Mở hướng dẫn chơi'})).toBeFocused()
 await page.getByRole('button',{name:'Mở kho đồ'}).click()
 await expect(page.getByRole('dialog',{name:'Kho đồ của bạn'})).toContainText('Đèn sao bền bỉ')
})

test('care panels show offline growth, block exhausted resources and update as a plant matures',async({page})=>{
 const controls=await setup(page),state=initial();state.water=0;state.fertilizer=0
 state.plots[0]={flower:'daisy',growth:2,readyAt:Date.now()+150000};controls.setState(state)
 await page.goto('/garden')
 await page.getByRole('button',{name:/Chăm sóc ô đất 1:/}).click()
 await expect(page.getByRole('dialog')).toContainText('Hoa sẽ nở sau khoảng')
 await expect(page.getByRole('button',{name:'Tưới nước ô 1',exact:true})).toBeDisabled()
 await expect(page.getByRole('button',{name:'Bón phân ô 1',exact:true})).toBeDisabled()
 const next={...state,version:2,plots:[{flower:'daisy',growth:4},null,null]};controls.setState(next)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.getByRole('button',{name:'Thu hoạch +18 DUA',exact:true})).toBeVisible()
})

test('each owned animal walks through garden paths and can be paused without blocking planting',async({page})=>{
 const controls=await setup(page),state=initial()
 state.animals={chicken:2,rabbit:1,duck:1,cow:1};state.plots=Array.from({length:8},()=>null);controls.setState(state)
 await page.goto('/garden')
 await expect(page.locator('.garden-zone-tabs')).toHaveCount(0)
 await expect(page.locator('.garden-yard .garden-roamer')).toHaveCount(5)
 await expect(page.locator('.garden-roamer[data-species=chicken]')).toHaveCount(2)
 const animal=page.locator('.garden-roamer').first()
 await page.locator('.garden-yard').scrollIntoViewIfNeeded()
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 const before=await animal.evaluate(node=>getComputedStyle(node).transform)
 await expect.poll(()=>animal.evaluate(node=>getComputedStyle(node).transform)).not.toBe(before)
 await page.getByRole('button',{name:'Tạm dừng động vật',exact:true}).click()
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('paused')
 const stopped=await animal.evaluate(node=>getComputedStyle(node).transform)
 await page.waitForTimeout(150)
 expect(await animal.evaluate(node=>getComputedStyle(node).transform)).toBe(stopped)
 // Every lane keeps the visible animal outside the plant buttons at every point.
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:1000})
  await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('paused')
  for(const phase of [.02,.25,.5,.75,.97]){
   await page.locator('.garden-roaming-animals').evaluate((layer,time)=>{
    for(const node of layer.querySelectorAll('.garden-roamer')){
     const animation=node.getAnimations()[0]
     if(animation)animation.currentTime=Number(animation.effect?.getTiming().duration)*time
    }
   },phase)
   const positions=await page.locator('.garden-yard').evaluate(yard=>{
    const bounds=yard.getBoundingClientRect(),beds=Array.from(yard.querySelectorAll('.garden-tile')).map(tile=>tile.getBoundingClientRect())
    return Array.from(yard.querySelectorAll('.garden-roamer-facing')).map(animal=>{
     const box=animal.getBoundingClientRect()
     return {inside:box.left>=bounds.left&&box.right<=bounds.right&&box.top>=bounds.top&&box.bottom<=bounds.bottom,overlaps:beds.some(bed=>box.left<bed.right&&box.right>bed.left&&box.top<bed.bottom&&box.bottom>bed.top)}
    })
   })
   for(const position of positions){expect(position.inside).toBe(true);expect(position.overlaps).toBe(false)}
  }
 }
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chọn hạt cho ô đất 1')
 await page.keyboard.press('Escape')
 await page.getByRole('button',{name:'Cho động vật đi lại',exact:true}).click()
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 await page.getByRole('combobox',{name:'Chọn khu đất'}).focus()
})

test('animal motion respects reduced motion and stays stable across garden refreshes',async({page})=>{
 const controls=await setup(page),state=initial();state.animals={duck:1,cow:1};controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 const animal=page.locator('.garden-roamer').first()
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('paused')
 const before=await animal.evaluate(node=>getComputedStyle(node).transform)
 controls.setState({...state,version:2,coins:45})
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.garden-balance-strip .coins strong')).toHaveText('45')
 expect(await animal.evaluate(node=>getComputedStyle(node).transform)).toBe(before)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 await page.setViewportSize({width:390,height:300})
 await page.evaluate(()=>window.scrollTo(0,0))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('paused')
 await page.locator('.garden-yard').scrollIntoViewIfNeeded()
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
})

test('a full herd remains in the same garden while browsing 64 flower plots',async({page})=>{
 const controls=await setup(page),state=initial()
 state.animals={chicken:4,rabbit:4,duck:4,cow:4};state.plots=Array.from({length:64},()=>null);controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 await expect(page.locator('.garden-yard .garden-roamer[data-ready=true]')).toHaveCount(16)
 await page.getByRole('combobox',{name:'Chọn khu đất'}).selectOption('7')
 await expect(page.locator('.garden-yard .garden-roamer')).toHaveCount(16)
 await expect(page.getByRole('button',{name:'Gieo hạt ở ô đất 64',exact:true})).toBeVisible()
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:1000})
  await expect.poll(()=>page.locator('.garden-roamer').first().evaluate(node=>node.getAnimations()[0]?.playState)).toBe('paused')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
})

test('the chibi garden fills the viewport width at desktop and phone sizes',async({page})=>{
 await setup(page)
 await page.goto('/garden')
 for(const width of [1920,1440,768,390,360]){
  await page.setViewportSize({width,height:1000})
  for(const selector of ['.garden-chibi-world','.garden-field','.garden-yard']){
   const box=await page.locator(selector).boundingBox()
   expect(box!.x).toBeLessThanOrEqual(1)
   expect(Math.abs(box!.width-width)).toBeLessThanOrEqual(2)
  }
  const beds=await page.locator('.garden-tile').evaluateAll(nodes=>nodes.map(node=>({left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right})))
  for(const bed of beds){expect(bed.left).toBeGreaterThanOrEqual(0);expect(bed.right).toBeLessThanOrEqual(width)}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
})

test('higher levels show a larger XP target and progress within the current level',async({page})=>{
 const controls=await setup(page)
 controls.setState({...initial(),xp:249,level:2})
 await page.goto('/garden')
 const progress=page.getByRole('progressbar',{name:'Tiến độ lên cấp'})
 await expect(progress).toHaveAttribute('value','149')
 await expect(progress).toHaveAttribute('max','150')
 await expect(page.getByText('149/150 XP',{exact:true})).toBeVisible()
 controls.setState({...initial(),xp:250,level:3,version:2})
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(progress).toHaveAttribute('value','0')
 await expect(progress).toHaveAttribute('max','200')
 await expect(page.getByText('Cấp 3',{exact:true})).toBeVisible()
})
