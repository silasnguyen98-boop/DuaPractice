import {test,expect} from '@playwright/test'
import catalog from '../src/gardenCatalog.json' with {type:'json'}
import type {GardenState} from '../src/gardenModel'
const meadowFlowers=catalog.flowers.filter(item=>!item.garden)
const meadowAnimals=catalog.animals.filter(item=>!item.garden)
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
   if(body.type==='buy-garden'||body.type==='switch-garden'){
    const active=state.activeGarden??'meadow'
    state.gardenPlots??={}
    state.gardenPlots[active]={plots:state.plots,pets:state.pets??[],animals:state.animals??{},decorations:state.decorations}
    if(body.type==='buy-garden'){
     state.coins-=catalog.gardens.find(world=>world.id===body.garden)!.price
     state.gardenPlots[body.garden]={plots:[null,null,null],pets:[],animals:{},decorations:[]}
    }
    Object.assign(state,state.gardenPlots[body.garden]);state.activeGarden=body.garden
   }
   if(body.type==='plant'){state.seeds[body.flower]--;state.plots[body.plot]={flower:body.flower,growth:0}}
   if(body.type==='water'){state.water--;state.plots[body.plot]!.growth++}
   if(body.type==='fertilize'){state.fertilizer--;state.plots[body.plot]!.growth+=2}
   if(body.type==='harvest'){state.coins+=catalog.flowers.find(f=>f.id===state.plots[body.plot]!.flower)!.coins;state.plots[body.plot]=null;state.harvested++}
   if(body.type==='buy-seed'){state.coins-=catalog.flowers.find(f=>f.id===body.flower)!.price;state.seeds[body.flower]=(state.seeds[body.flower]??0)+1}
   if(body.type==='expand'){state.coins-=30;state.plots.push(null)}
   if(body.type==='buy-animal'){state.pets??=[];state.pets.push({id:`pet-${state.version}`,species:body.animal,bornAt:Date.now()});state.coins-=catalog.animals.find(a=>a.id===body.animal)!.price;state.animals??={};state.animals[body.animal]=(state.animals[body.animal]??0)+1}
   if(body.type==='sell-animal'){const pet=state.pets!.find(pet=>pet.id===body.pet)!;state.coins+=catalog.animals.find(a=>a.id===pet.species)!.sellCoins;state.animals![pet.species]--;state.pets=state.pets!.filter(pet=>pet.id!==body.pet)}
   if(body.type==='buy-decoration'){state.coins-=25;state.decorations.push(body.decoration)}
   state.version++
  }
  return r.fulfill({json:{garden:state}})
 })
 return {setFail:()=>{fail=true},setState:(next:GardenState)=>{state=next}}
}
test('DUA balance is visible outside garden, refreshes on focus and opens the shop',async({page})=>{
 const controls=await setup(page)
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 const state=initial();state.coins=6;controls.setState(state)
 await page.route('**/api/shop',r=>r.fulfill({json:{products:[],orders:[],coins:24,frame:null}}))
 await page.goto('/profile')
 await expect(page.getByRole('link',{name:'6 DUA Coins. Mở cửa hàng',exact:true})).toBeVisible()
 const next={...state,coins:24,version:2};controls.setState(next)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.navigation-dua-coins strong')).toHaveText('24')
 await page.setViewportSize({width:360,height:800})
 await expect(page.locator('.navigation-dua-coins')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/dua-coins-header-mobile.png'})
 await page.locator('.navigation-dua-coins').click()
 await expect(page).toHaveURL(/\/shop$/)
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
 const conversation=dialog.getByRole('region',{name:'Trò chuyện với Dứa'})
 await expect(conversation.getByRole('status')).toContainText('Ô đất đang chờ bạn')
 await conversation.getByRole('button',{name:'Kiếm DUA thế nào?'}).click()
 await expect(conversation.getByRole('status')).toContainText('thu hoạch cây')
 await conversation.getByRole('button',{name:'Kể chuyện đi Dứa!'}).click()
 await expect(conversation.getByRole('status')).toContainText('đếm lá trên đầu')
 await conversation.getByRole('button',{name:'Kể tiếp đi Dứa!'}).click()
 await expect(conversation.getByRole('status')).toContainText('một chiếc lá mỗi ngày')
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
 await expect(page.locator('.garden-area-bar')).toHaveCount(0)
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
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('58')
 await expect(page.locator('.navigation-dua-coins')).toHaveAccessibleName('58 DUA Coins. Mở cửa hàng')
 await page.getByRole('button',{name:'Mở tiệm hạt và trang trí'}).click()
 await page.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true}).click()
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await page.getByRole('button',{name:/Mở thêm ô đất/}).click()
 await expect(page.locator('.garden-tile')).toHaveCount(4)
 await page.reload()
 await expect(page.locator('.garden-tile')).toHaveCount(4)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('20')
})

test('legacy 64 plots remain accessible without the area bar on desktop and mobile',async({page})=>{
 const controls=await setup(page),state=initial()
 state.plots=Array.from({length:64},()=>null)
 state.plots[56]={flower:'sunflower',growth:5};controls.setState(state)
 await page.goto('/garden')
 await expect(page.locator('.garden-tile')).toHaveCount(64)
 await expect(page.getByRole('button',{name:/Mở thêm ô đất/})).toHaveCount(0)
 await expect(page.locator('.garden-area-bar')).toHaveCount(0)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 64',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chọn hạt cho ô đất 64')
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect(page.getByRole('button',{name:/Chăm sóc ô đất 64:/})).toContainText('Hạt đã gieo')
 for(const width of [1440,768,390,360]){
  await page.setViewportSize({width,height:900})
  await expect(page.locator('.garden-tile')).toHaveCount(64)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  for(const tile of await page.locator('.garden-tile.is-planted').all()){
   const soil=await tile.locator('.garden-tile-earth').boundingBox(),art=await tile.locator('.garden-tile-art').boundingBox()
   const rootY=art!.y+art!.height*.9
   expect(rootY).toBeGreaterThan(soil!.y)
   expect(rootY).toBeLessThan(soil!.y+soil!.height)
  }
 }
 await expect(page.getByRole('combobox',{name:'Chọn khu đất'})).toHaveCount(0)
 await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('purchased animals live alongside flowers in one garden after reload',async({page})=>{
 const controls=await setup(page),state=initial();state.coins=200;controls.setState(state)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.getByRole('region',{name:'Khu vườn chung'})).toBeVisible()
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await expect(page.locator('.garden-roamer')).toHaveCount(0)
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.getByRole('button',{name:'Động vật',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Mua Gà mái',exact:true}).click()
 await page.getByRole('button',{name:'Mua Gà mái',exact:true}).click()
 await expect(page.locator('.garden-shop-balance')).toContainText('110')
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await expect(page.locator('.garden-roamer')).toHaveCount(2)
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await expect(page.locator('.garden-field-tools')).toHaveCount(0)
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
 await expect(page.locator('.garden-play-dock button').first()).toContainText('0 hạt')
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
 await expect(page.getByRole('button',{name:'Cấp độ và nhật ký khu vườn'})).toContainText('Lv. 2')
 await expect(page.getByRole('img',{name:'Chậu gốm giữ lửa',exact:true})).toBeVisible()
 await expect(page.locator('.garden-farm-dock')).toHaveCount(0)
 for(const width of [1440,768,390,360]){
  await page.setViewportSize({width,height:1000})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const scene=await page.locator('.garden-scene').boundingBox(),field=await page.locator('.garden-field-grid').boundingBox()
  expect(scene!.width).toBeGreaterThanOrEqual(field!.width)
 }
 await page.setViewportSize({width:1440,height:1000})
 await page.screenshot({path:'/tmp/garden-clean-desktop.png',fullPage:true})
 await expect(page.locator('.garden-reference-world > .garden-roaming-animals .garden-roamer')).toHaveCount(5)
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

test('each owned animal walks automatically on grass without blocking planting',async({page})=>{
 const controls=await setup(page),state=initial()
 state.animals={chicken:2,rabbit:1,duck:1,cow:1};state.plots=Array.from({length:8},()=>null);controls.setState(state)
 await page.goto('/garden')
 await expect(page.locator('.garden-zone-tabs')).toHaveCount(0)
 await expect(page.locator('.garden-reference-world > .garden-roaming-animals .garden-roamer')).toHaveCount(5)
 await expect(page.locator('.garden-roamer[data-species=chicken]')).toHaveCount(2)
 const animal=page.locator('.garden-roamer').first()
 await page.locator('.garden-roamer-facing').first().evaluate(node=>node.scrollIntoView({block:'center',inline:'center'}))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 const before=await animal.evaluate(node=>getComputedStyle(node).transform)
 await expect.poll(()=>animal.evaluate(node=>getComputedStyle(node).transform)).not.toBe(before)
 await expect(page.locator('.garden-motion-toggle')).toHaveCount(0)
 await page.emulateMedia({reducedMotion:'reduce'})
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
   const positions=await page.locator('.garden-reference-world').evaluate(yard=>{
    const bounds=yard.getBoundingClientRect(),beds=Array.from(yard.querySelectorAll('.garden-tile,.garden-locked-tile')).map(tile=>tile.getBoundingClientRect())
    const soilBottom=Math.max(...beds.map(bed=>bed.bottom))
    return Array.from(yard.querySelectorAll('.garden-roamer-facing')).map(animal=>{
     const box=animal.getBoundingClientRect()
     return {species:animal.closest('.garden-roamer')?.getAttribute('data-species'),top:box.top,soilBottom,grounded:box.top>=soilBottom+4,inside:box.left>=bounds.left&&box.right<=bounds.right&&box.top>=bounds.top&&box.bottom<=bounds.bottom,overlaps:beds.some(bed=>box.left<bed.right&&box.right>bed.left&&box.top<bed.bottom&&box.bottom>bed.top)}
    })
   })
   for(const position of positions){expect(position.inside).toBe(true);expect(position.overlaps).toBe(false);expect(Number.isFinite(position.top)).toBe(true)}
  }
 }
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chọn hạt cho ô đất 1')
 await page.keyboard.press('Escape')
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.locator('.garden-roamer-facing').first().evaluate(node=>node.scrollIntoView({block:'center',inline:'center'}))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 await expect(page.getByRole('combobox',{name:'Chọn khu đất'})).toHaveCount(0)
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
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('45')
 expect(await animal.evaluate(node=>getComputedStyle(node).transform)).toBe(before)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.locator('.garden-roamer-facing').first().evaluate(node=>node.scrollIntoView({block:'center',inline:'center'}))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 await page.setViewportSize({width:390,height:300})
 await page.evaluate(()=>window.scrollTo(0,0))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
 await page.locator('.garden-roamer-facing').first().evaluate(node=>node.scrollIntoView({block:'center',inline:'center'}))
 await expect.poll(()=>animal.evaluate(node=>node.getAnimations()[0]?.playState)).toBe('running')
})

test('a full herd remains in the same garden while browsing 64 flower plots',async({page})=>{
 const controls=await setup(page),state=initial()
 state.animals={chicken:4,rabbit:4,duck:4,cow:4};state.plots=Array.from({length:64},()=>null);controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 await expect(page.locator('.garden-reference-world > .garden-roaming-animals .garden-roamer[data-ready=true]')).toHaveCount(16)
 await expect(page.locator('.garden-reference-world > .garden-roaming-animals .garden-roamer')).toHaveCount(16)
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
 await expect(page.locator('.garden-player-card small')).toBeVisible()
 controls.setState({...initial(),xp:250,level:3,version:2})
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(progress).toHaveAttribute('value','0')
 await expect(progress).toHaveAttribute('max','200')
 await expect(page.getByText('Lv. 3',{exact:true})).toBeVisible()
})

test('reference garden tools act on the selected plot and keep the HUD current',async({page})=>{
 await setup(page)
 await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 const dock=page.getByRole('group',{name:'Công cụ làm vườn'})
 const tile=page.getByRole('button',{name:/Chăm sóc ô đất 1:/})
 await dock.getByRole('button',{name:'Thu hoạch',exact:true}).click()
 await tile.click()
 await expect(page.getByRole('status')).toContainText('Hoa chưa nở')
 await dock.getByRole('button',{name:'Tưới nước',exact:true}).click()
 await tile.click()
 await expect(page.locator('.garden-play-resource.water strong')).toHaveText('3')
 await dock.getByRole('button',{name:'Bón phân',exact:true}).click()
 await tile.click()
 await expect(page.locator('.garden-play-resource.fertilizer strong')).toHaveText('0')
 await dock.getByRole('button',{name:'Tưới nước',exact:true}).click()
 await tile.click()
 await expect(tile).toHaveAccessibleName(/Sẵn sàng thu hoạch/)
 await dock.getByRole('button',{name:'Thu hoạch',exact:true}).click()
 await tile.click()
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('58')
 await expect(page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true})).toBeVisible()
 await expect(page.getByRole('dialog')).toHaveCount(0)
})
for(const width of [1672,320,390,700])test(`reference garden world at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=1250;state.water=12;state.fertilizer=8;state.xp=2450
 state.animals={chicken:1,cow:1}
 state.plots=Array.from({length:40},()=>null)
 for(const index of [3,11,29])state.plots[index]={flower:'daisy',growth:1}
 for(const index of [4,17,31])state.plots[index]={flower:'daisy',growth:4}
 state.plots[5]={flower:'rose',growth:6}
 state.missions=[{id:'daily:theory',name:'Hoàn thành một bài học',value:0,goal:1,prize:'+2 nước',period:'daily',done:false}]
 controls.setState(state)
 await page.setViewportSize({width,height:940})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 await expect(page.locator('.garden-tile')).toHaveCount(40)
 await expect(page.getByRole('group',{name:'Công cụ làm vườn'}).getByRole('button')).toHaveCount(4)
 await expect(page.locator('.garden-play-mission')).toHaveCount(0)
 await expect(page.locator('.garden-shop-house>span')).toHaveCount(0)
 await expect(page.locator('.garden-market-lettering,.garden-shop-house svg,.garden-shop-house>span')).toHaveCount(0)
 const world=(await page.locator('.garden-reference-world').boundingBox())!
 for(const selector of ['.garden-play-hud','.garden-play-dock','.garden-field-grid']){
  const box=await page.locator(selector).boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(world.x)
  expect(box!.x+box!.width).toBeLessThanOrEqual(world.x+world.width)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await expect(page.locator('.garden-keeper-bubble')).toContainText('Dứa đây!')
 const bubble=(await page.locator('.garden-keeper-bubble').boundingBox())!
 const character=(await page.locator('.garden-keeper-trigger>.garden-keeper-character').boundingBox())!
 expect(bubble.x).toBeGreaterThanOrEqual(world.x)
 expect(bubble.x+bubble.width).toBeLessThanOrEqual(world.x+world.width)
 expect(character.x).toBeGreaterThan(world.x+world.width*.6)
 await page.locator('.garden-world-viewport').evaluate(node=>{node.scrollLeft=node.scrollWidth})
 await page.getByRole('button',{name:'Nói chuyện với Người giữ vườn'}).scrollIntoViewIfNeeded()
 await expect(page.getByRole('button',{name:'Nói chuyện với Người giữ vườn'})).toBeInViewport()
 expect(character.y+character.height).toBeLessThanOrEqual(world.y+world.height)


 await page.screenshot({path:`/tmp/garden-reference-${width}.png`,fullPage:true})
})

test('locked soil opens the next plot and the shop house sells animals',async({page})=>{
 await setup(page)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await page.getByRole('button',{name:'Mở thêm ô đất · 30 DUA',exact:true}).click()
 await expect(page.locator('.garden-tile')).toHaveCount(4)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('10')
 await expect(page.locator('.garden-expand-plot')).toBeDisabled()
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.getByRole('button',{name:'Mua Gà mái',exact:true})).toBeVisible()
})

test('pets show growth and only mature animals can be sold from the shop',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.animals={chicken:2};state.pets=[{id:'baby',species:'chicken',bornAt:now},{id:'adult',species:'chicken',bornAt:now-catalog.animals[0].durationSeconds*1000-1000}]
 controls.setState(state)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.getByRole('button',{name:'Gà mái · Còn bé',exact:true}).locator('.garden-pet-size')).toBeVisible()
 await expect(page.getByRole('button',{name:'Gà mái · Trưởng thành',exact:true}).locator('.garden-pet-size')).toBeVisible()
 const sizes=await page.locator('.garden-pet-size').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width))
 expect(sizes[0]).toBeLessThan(sizes[1]*.8)
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn'}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.getByRole('button',{name:'Bán Gà mái #1 · 70 DUA',exact:true})).toBeDisabled()
 await page.getByRole('button',{name:'Bán Gà mái #2 · 70 DUA',exact:true}).click()
 await expect(page.locator('.garden-shop-balance')).toContainText('110')
 await expect(page.locator('.garden-pet-nursery article')).toHaveCount(1)
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await expect(page.locator('.garden-roamer')).toHaveCount(1)
 await page.reload()
 await expect(page.locator('.garden-roamer')).toHaveCount(1)
})

test('five long-growing flowers are available to buy, sow and display on mobile',async({page})=>{
 const controls=await setup(page),state=initial(),flowers=catalog.flowers.slice(4,9)
 state.coins=2000;state.plots=flowers.map(f=>({flower:f.id,growth:f.growth}));state.plots.push(null)
 controls.setState(state)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await expect(page.locator('.garden-field-grid .garden-long-bloom')).toHaveCount(5)
 await expect(page.locator('.garden-field-grid svg.garden-flat-flower')).toHaveCount(5)
 await expect(page.locator('.garden-field-grid .garden-flat-flower linearGradient')).toHaveCount(0)
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn'}).click()
 for(const flower of flowers){
  const buy=page.getByRole('button',{name:`Mua hạt ${flower.name}`,exact:true})
  await expect(buy).toBeEnabled()
  await expect(buy.locator('..')).toContainText(`${flower.durationSeconds/3600} giờ`)
 }
 await page.getByRole('button',{name:'Mua hạt Sen hồng',exact:true}).click()
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 6',exact:true}).click()
 await expect(page.locator('.garden-seed-option')).toHaveCount(meadowFlowers.length)
 await page.getByRole('button',{name:'Gieo Sen hồng, 1 hạt',exact:true}).click()
 await expect(page.getByRole('button',{name:'Chăm sóc ô đất 6: Sen hồng · Hạt đã gieo',exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/garden-long-flowers-mobile.png',fullPage:true})
})

for(const width of [1440,390])test(`buy seeds in planting dialog without visiting shop at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.seeds.daisy=0;controls.setState(state)
 await page.setViewportSize({width,height:900});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Chọn hạt cho ô đất 1',exact:true})
 const flower=catalog.flowers.find(f=>f.id==='daisy')!
 await expect(dialog.getByRole('button',{name:`Mua hạt Cúc họa mi, ${flower.price} DUA`,exact:true})).toBeEnabled()
 await expect(dialog.getByRole('button',{name:'Gieo Lan ánh trăng, 0 hạt, chưa mở khóa',exact:true})).toBeDisabled()
 await dialog.getByRole('button',{name:`Mua hạt Cúc họa mi, ${flower.price} DUA`,exact:true}).click()
 await expect(dialog).toBeVisible();await expect(dialog.locator('.garden-seed-balance')).toContainText(`${40-flower.price} DUA`)
 await expect(dialog.getByRole('button',{name:'Gieo Cúc họa mi, 1 hạt',exact:true})).toBeEnabled()
 await expect(page.getByRole('dialog',{name:'Tiệm hạt & đồ xinh'})).toHaveCount(0)
 await dialog.screenshot({path:`/tmp/garden-buy-seeds-${width}.png`})
 await dialog.getByRole('button',{name:'Gieo Cúc họa mi, 1 hạt',exact:true}).click()
 await expect(dialog).toHaveCount(0);await expect(page.locator('.garden-tile').first()).toContainText('Cúc họa mi')
})
test('inline seed buying keeps the dialog open on failure and blocks unaffordable seeds',async({page})=>{
 const controls=await setup(page),state=initial();state.coins=0;state.seeds.daisy=0;controls.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Chọn hạt cho ô đất 1',exact:true}),flower=catalog.flowers.find(f=>f.id==='daisy')!
 await expect(dialog.getByRole('button',{name:`Mua hạt Cúc họa mi, ${flower.price} DUA, cần thêm ${flower.price} DUA`,exact:true})).toBeDisabled()
 await page.getByRole('button',{name:'Đóng chọn hạt giống'}).click();controls.setState({...state,coins:40,version:2});controls.setFail()
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await dialog.getByRole('button',{name:`Mua hạt Cúc họa mi, ${flower.price} DUA`,exact:true}).click()
 await expect(dialog.getByRole('alert')).toContainText('Chưa đủ DUA Coins.')
 await expect(dialog).toBeVisible();await expect(dialog.locator('.garden-seed-count').first()).toHaveText('0 hạt')
})

test('garden ambient motion animates the sky, pond, plants and keeper without blocking play',async({page})=>{
 const controls=await setup(page),state=initial();state.plots[0]={flower:'daisy',growth:4};controls.setState(state)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto('/garden')
 const selectors=['.garden-ambient-cloud','.garden-water-ring','.garden-ambient-tree','.garden-tile-art>.garden-flower','.garden-keeper-trigger>.garden-keeper-character']
 for(const selector of selectors)await expect.poll(()=>page.locator(selector).first().evaluate(node=>node.getAnimations().some(a=>a.playState==='running'))).toBe(true)
 await expect(page.locator('.garden-ambient')).toHaveCSS('pointer-events','none')
 const cloud=page.locator('.garden-ambient-cloud').first(),before=await cloud.evaluate(node=>getComputedStyle(node).transform)
 await expect.poll(()=>cloud.evaluate(node=>getComputedStyle(node).transform)).not.toBe(before)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chọn hạt cho ô đất 2')
 await page.keyboard.press('Escape')
 await page.emulateMedia({reducedMotion:'reduce'})
 for(const selector of selectors)await expect(page.locator(selector).first()).toHaveCSS('animation-name','none')
 await page.setViewportSize({width:390,height:844})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/garden-ambient-mobile.png',fullPage:true})
})

for(const species of meadowAnimals)test(`click ${species.id}: distinct growth stages, countdown and confirmed sale`,async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now(),duration=species.durationSeconds*1000
 state.animals={[species.id]:3};state.pets=[{id:'baby',species:species.id,bornAt:now},{id:'growing',species:species.id,bornAt:now-duration*.7},{id:'adult',species:species.id,bornAt:now-duration-1000}]
 controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 for(const stage of ['baby','growing','adult'])await expect(page.locator(`.garden-roamer svg[data-stage=${stage}],.garden-swimmer svg[data-stage=${stage}]`)).toHaveCount(1)
 const baby=page.getByRole('button',{name:`${species.name} · Còn bé`,exact:true})
 await baby.click()
 const dialog=page.getByRole('dialog',{name:species.name,exact:true})
 await expect(dialog).toContainText('Thời gian còn lại để trưởng thành')
 await expect(dialog.getByRole('button',{name:/^Bán/})).toHaveCount(0)
 await expect(dialog.getByRole('progressbar')).toHaveAttribute('max','1')
 await page.screenshot({path:`/tmp/garden-pet-${species.id}-baby.png`,fullPage:true})
 await dialog.getByRole('button',{name:'Để bạn ấy lớn',exact:true}).click()
 const adult=page.getByRole('button',{name:`${species.name} · Trưởng thành`,exact:true})
 await adult.click();await expect(dialog).toContainText('Bạn nhỏ đã trưởng thành!')
 await dialog.getByRole('button',{name:'Giữ lại nuôi',exact:true}).click()
 await expect(page.locator('.garden-roamer,.garden-swimmer')).toHaveCount(3)
 await adult.click();controls.setFail()
 await dialog.getByRole('button',{name:`Bán · ${species.sellCoins} DUA`,exact:true}).click()
 await expect(dialog.getByRole('alert')).toBeVisible()
 await expect(page.locator('.garden-roamer,.garden-swimmer')).toHaveCount(3)
 await page.screenshot({path:`/tmp/garden-pet-${species.id}-adult.png`,fullPage:true})
})

test('confirming a mature animal sale removes only that pet and credits DUA',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.animals={chicken:2};state.pets=[{id:'baby',species:'chicken',bornAt:now},{id:'adult',species:'chicken',bornAt:now-1800001}];controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:390,height:844})
 await page.goto('/garden')
 await page.getByRole('button',{name:'Gà mái · Trưởng thành',exact:true}).click()
 await page.screenshot({path:'/tmp/garden-pet-sale-mobile.png',fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.getByRole('dialog').getByRole('button',{name:'Bán · 70 DUA',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await expect(page.locator('.garden-roamer')).toHaveCount(1)
 await page.getByRole('button',{name:'Gà mái · Còn bé',exact:true}).evaluate(n=>n.scrollIntoView({block:'center',inline:'center'}))
 await expect(page.getByRole('button',{name:'Gà mái · Còn bé',exact:true})).toBeVisible()
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('110')
 await page.reload();await expect(page.locator('.garden-roamer')).toHaveCount(1)
})

for(const width of [1440,390])test(`fruit crops can be bought, planted, grown and harvested at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.coins=3000;controls.setState(state)
 await page.setViewportSize({width,height:900})
 await page.goto('/garden')
 let expected=3000
 for(const crop of catalog.flowers.filter(f=>f.kind==='crop')){
  await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
  await expect(page.locator('.garden-seed-option')).toHaveCount(meadowFlowers.length)
  await expect(page.locator(`.garden-seed-option [data-crop=${crop.id}]`)).toHaveAttribute('data-stage','ripe')
  if(crop.id==='watermelon'){await page.locator('.garden-seed-option [data-crop=coconut]').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/garden-fruit-seeds-${width}.png`,fullPage:true})}
  await page.getByRole('button',{name:`Mua hạt ${crop.name}, ${crop.price} DUA`,exact:true}).click();expected-=crop.price
  await page.getByRole('button',{name:`Gieo ${crop.name}, 1 hạt`,exact:true}).click()
  const plant=page.locator(`.garden-field-grid [data-crop=${crop.id}]`)
  await expect(plant).toHaveAttribute('data-stage','seed')
  state.plots[0]={flower:crop.id,growth:Math.ceil(crop.growth*.6)};state.version++;controls.setState(state)
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(plant).toHaveAttribute('data-stage','growing')
  state.plots[0]={flower:crop.id,growth:crop.growth};state.version++;controls.setState(state)
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(plant).toHaveAttribute('data-stage','ripe')
  await page.getByRole('button',{name:new RegExp(`^Chăm sóc ô đất 1: ${crop.name}`)}).click()
  await expect(page.getByRole('dialog')).toContainText('Cây đã sẵn sàng')
  await page.getByRole('button',{name:`Thu hoạch +${crop.coins} DUA`,exact:true}).click();expected+=crop.coins
  await expect(page.locator('.garden-play-resource.coins strong')).toHaveText(expected.toLocaleString('vi-VN'))
  await expect(page.getByRole('dialog')).toHaveCount(0)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('garden uses consistent cute illustrations in beds, inventory, seeds, shop and pet dialogs',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now();state.coins=5000;state.plots=meadowFlowers.map(f=>({flower:f.id,growth:f.growth}));state.plots.push(null)
 state.animals={cow:3};state.pets=[{id:'young',species:'cow',bornAt:now},{id:'growing',species:'cow',bornAt:now-5000000},{id:'adult',species:'cow',bornAt:now-8000000}];controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-field-grid .garden-illustrated-flower image')).toHaveCount(12)
 for(const file of ['flowers','animals','crops'])expect((await page.request.get(`/images/garden/${file}-cute-v4.png`)).ok()).toBe(true)
 await page.screenshot({path:'/tmp/garden-cute-all-plants.png',fullPage:true})
 await page.getByRole('button',{name:'Mở kho đồ',exact:true}).click()
 await expect(page.locator('.garden-inventory-seeds .garden-illustrated-flower image')).toHaveCount(12)
 for(const stage of ['baby','growing','adult'])await expect(page.locator(`.garden-inventory-animals .garden-animal-jointed[data-stage=${stage}]`)).toHaveCount(1)
 await page.screenshot({path:'/tmp/garden-cute-inventory.png',fullPage:true})
 await page.getByRole('button',{name:'Đóng Kho đồ của bạn',exact:true}).click()
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await expect(page.locator('.garden-shop-item .garden-illustrated-flower image')).toHaveCount(12)
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.locator('.garden-animal-catalog>article .garden-animal-jointed[data-stage=baby]')).toHaveCount(meadowAnimals.length)
 await page.screenshot({path:'/tmp/garden-cute-shop.png',fullPage:true})
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh',exact:true}).click()
 await page.getByRole('button',{name:'Bò sữa · Trưởng thành',exact:true}).click()
 await expect(page.locator('.garden-pet-detail .garden-animal-jointed[data-stage=adult]')).toHaveCount(1)
 await page.screenshot({path:'/tmp/garden-cute-adult-cow.png',fullPage:true})
 await page.getByRole('button',{name:'Giữ lại nuôi',exact:true}).click()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 13',exact:true}).click()
 await expect(page.locator('.garden-seed-option .garden-illustrated-flower image')).toHaveCount(12)
 await page.screenshot({path:'/tmp/garden-cute-seeds.png',fullPage:true})
})

test('mobile keeps the desktop garden layout and pans inside its own viewport',async({page})=>{
 const controls=await setup(page),state=initial()
 state.plots=Array.from({length:8},()=>null)
 state.pets=[{id:'cow-mobile',species:'cow',bornAt:Date.now()-864000000}]
 controls.setState(state)
 await page.setViewportSize({width:1200,height:900})
 await page.goto('/garden')
 const viewport=page.getByRole('region',{name:'Khu vườn cuộn ngang'})
 await expect(page.locator('.garden-tile')).toHaveCount(8)
 const geometry=()=>page.evaluate(()=>{
  const grid=document.querySelector('.garden-field-grid')!,world=document.querySelector('.garden-reference-world')!,keeper=document.querySelector('.garden-reference-world>.garden-keeper-trigger')!,hud=document.querySelector('.garden-play-hud')!,tile=document.querySelector('.garden-tile')!
  return {worldWidth:world.getBoundingClientRect().width,columns:getComputedStyle(grid).gridTemplateColumns,gridWidth:grid.getBoundingClientRect().width,tileHeight:tile.getBoundingClientRect().height,keeperWidth:keeper.getBoundingClientRect().width,hudHeight:hud.getBoundingClientRect().height,background:getComputedStyle(document.querySelector('.garden-world-backdrop')!).backgroundSize}
 })
 const desktop=await geometry()
 for(const width of [768,390,320]){
  await page.setViewportSize({width,height:900})
  expect(await geometry()).toEqual(desktop)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await viewport.evaluate(node=>{node.scrollLeft=0})
  const before=await page.locator('.garden-field-grid').evaluate(node=>node.getBoundingClientRect().left)
  await viewport.evaluate(node=>{node.scrollLeft=300})
  expect(await viewport.evaluate(node=>node.scrollLeft)).toBe(300)
  expect(await page.locator('.garden-field-grid').evaluate(node=>node.getBoundingClientRect().left)).toBeCloseTo(before-300)
 }
 await viewport.evaluate(node=>{node.scrollLeft=0})
 const touch=await page.context().newCDPSession(page)
 await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
 const boundsBeforeSwipe=await viewport.boundingBox(),y=Math.min(750,boundsBeforeSwipe!.y+260)
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:270,y}]})
 for(const x of [230,190,150,110,70])await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]})
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await expect.poll(()=>viewport.evaluate(node=>node.scrollLeft)).toBeGreaterThan(60)
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await touch.detach()
 await page.screenshot({path:'/tmp/garden-pan-mobile.png',fullPage:true})
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog')
 await expect(dialog).toContainText('Chọn hạt cho ô đất 1')
 const bounds=await dialog.boundingBox()
 expect(bounds!.x).toBeGreaterThanOrEqual(0)
 expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(320)
})

test('walking species have continuous hip, knee and ankle joints with alternating steps',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['cow','pig','sheep','cat','duck','chicken'].map(species=>({id:`joints-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(6)
 for(const species of ['cow','pig','sheep','cat','duck','chicken']){
  const node=page.locator(`.roamer-${species}`),count=['duck','chicken'].includes(species)?2:4
  await expect(node.locator('.garden-joint-socket')).toHaveCount(count)
  await expect(node.locator('image,mask,clipPath')).toHaveCount(0)
  const report=await node.evaluate(async node=>{
   const tracks=node.getAnimations({subtree:true}),motion=tracks.find(a=>a.id==='garden-position')!,duration=Number(motion.effect!.getTiming().duration),positions=(motion.effect as KeyframeEffect).getKeyframes()
   const walked=positions.filter((p,i)=>i&&p.transform!==positions[i-1].transform).length
   let gap=0,opposed=false
   const lowerAngles:string[][]=[]
   for(const phase of [.12,.31,.57,.81]){
    for(const track of tracks){track.pause();track.currentTime=duration*phase}
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    const uppers=Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-upper'),n=>n.style.transform)
    opposed ||= uppers[0]!==uppers[1]
    lowerAngles.push(Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-lower'),n=>n.style.transform))
    for(const socket of node.querySelectorAll('.garden-joint-socket')){
     const u=socket.querySelector<SVGGElement>('.garden-joint-upper')!,l=socket.querySelector<SVGGElement>('.garden-joint-lower')!,path=u.querySelector('path')!,length=Number(path.getAttribute('d')!.split('V')[1])
     const a=new DOMPoint(0,length).matrixTransform(u.getScreenCTM()!),b=new DOMPoint(0,0).matrixTransform((l.parentElement as unknown as SVGGElement).getScreenCTM()!)
     gap=Math.max(gap,Math.hypot(a.x-b.x,a.y-b.y))
    }
   }
   return {walked,gap,bending:lowerAngles[0].every((_,i)=>new Set(lowerAngles.map(a=>a[i])).size>1),opposed}
  })
  expect(report.walked).toBeGreaterThan(10);expect(report.gap).toBeLessThan(.01);expect(report.bending).toBe(true);expect(report.opposed).toBe(true)
 }
 await page.screenshot({path:'/tmp/garden-jointed-herd-desktop.png',fullPage:true})
})

test('jointed feet plant on the lawn during the stance part of each step',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['cow','pig','sheep','cat','duck','chicken'].map(species=>({id:`stance-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(6)
 const report=await page.locator('.garden-roamer').evaluateAll(async nodes=>{
  const report=[]
  for(const node of nodes)for(const direction of ['horizontal','vertical']){
   const tracks=node.getAnimations({subtree:true}),motion=tracks.find(a=>a.id==='garden-position')!,frames=(motion.effect as KeyframeEffect).getKeyframes(),duration=Number(motion.effect!.getTiming().duration)
   let segment=-1
   for(let i=1;i<frames.length;i++){
    const a=new DOMMatrixReadOnly(frames[i-1].transform as string),b=new DOMMatrixReadOnly(frames[i].transform as string)
    if((direction==='horizontal'?Math.abs(b.m41-a.m41)>20&&Math.abs(b.m42-a.m42)<1:Math.abs(b.m42-a.m42)>20)&&(frames[i].computedOffset-frames[i-1].computedOffset)*duration>2000){segment=i;break}
   }
   if(segment<0)throw Error('No '+direction+' walking segment for '+node.getAttribute('data-species'))
   const points:{x:number;y:number;root:number;rootY:number}[]=[],start=frames[segment-1].computedOffset*duration+250
   for(let sample=0;sample<35;sample++){
    for(const track of tracks){track.pause();track.currentTime=start+sample*40}
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    const foot=node.querySelector<SVGGElement>('.garden-joint-foot')!,p=new DOMPoint(0,0).matrixTransform(foot.getScreenCTM()!)
    points.push({x:p.x,y:p.y,root:node.getBoundingClientRect().left,rootY:node.getBoundingClientRect().top})
   }
   let best: {slip:number;rise:number;travel:number}|undefined
   for(let i=0;i<points.length-3;i++){
    const part=points.slice(i,i+4),slip=Math.max(...part.map(p=>p.x))-Math.min(...part.map(p=>p.x)),rise=Math.max(...part.map(p=>p.y))-Math.min(...part.map(p=>p.y)),travel=Math.hypot(part[3].root-part[0].root,part[3].rootY-part[0].rootY)
    if(travel>1&&(!best||slip+rise<best.slip+best.rise))best={slip,rise,travel}
   }
   if(!best)throw Error('No advancing stance found')
   report.push({species:node.getAttribute('data-species'),direction,...best})
  }
  return report
 })
 for(const pet of report){expect(pet.slip,JSON.stringify(pet)).toBeLessThan(2);expect(pet.rise,JSON.stringify(pet)).toBeLessThan(2)}
})

test('fish live only in their pond and new land pets remain in the yard after reload',async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=1000;state.animals={pig:1,sheep:1,cat:1};state.pets=['pig','sheep','cat'].map(species=>({id:species,species,bornAt:Date.now()-10000000}));controls.setState(state)
 await page.goto('/garden')
 await expect(page.getByRole('region',{name:'Hồ cá',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await page.getByRole('button',{name:'Mua Cá vàng',exact:true}).click()
 await page.getByRole('button',{name:'Mua Cá chép Koi',exact:true}).click()
 await expect(page.locator('.garden-shop-balance')).toContainText('825')
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await page.reload()
 await expect(page.locator('.garden-swimmer')).toHaveCount(2)
 await expect(page.locator('.garden-roamer')).toHaveCount(3)
 await expect(page.locator('.garden-roamer[data-species="goldfish"],.garden-roamer[data-species="koi"]')).toHaveCount(0)
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900})
  const pond=page.locator('.garden-pond-water');await pond.scrollIntoViewIfNeeded()
  for(const fraction of [0,.25,.5,.75,1]){
   await page.locator('.garden-swimmer').evaluateAll((nodes,p)=>nodes.forEach(node=>node.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=Number(a.effect?.getTiming().duration)*p})),fraction)
   const bounds=await pond.evaluate(node=>{const b=node.closest('.garden-reference-world')!.getBoundingClientRect();return [...node.querySelectorAll('button')].map(f=>{const r=f.getBoundingClientRect();return {left:(r.left-b.left)/b.width*1672,right:(r.right-b.left)/b.width*1672,top:(r.top-b.top)/b.height*941,bottom:(r.bottom-b.top)/b.height*941}})})
   for(const box of bounds)expect(box.left>15&&box.right<172&&box.top>774&&box.bottom<825,JSON.stringify({width,fraction,box})).toBe(true)
  }
  await page.screenshot({path:`/tmp/garden-fish-${width}.png`})
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(page.locator('.garden-swimmer').first()).toHaveCSS('animation-name','none')
 await page.getByRole('button',{name:'Cá vàng · Còn bé',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Cá vàng')
})

test('turning animals keep their full width and cows use whole connected limbs',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['cow','chicken','rabbit','duck','pig','sheep','cat'].map(species=>({id:`turn-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
 const cow=page.locator('.roamer-cow svg.garden-animal')
 await expect(cow.locator('mask')).toHaveCount(0)
 await expect(cow.locator('.garden-joint-socket')).toHaveCount(4)
 const report=await page.locator('.garden-roamer').evaluateAll(async(nodes)=>{
  let turns=0,minWidth=Infinity,maxSkew=0
  for(const node of nodes){
   const tracks=node.getAnimations({subtree:true}),facing=tracks.find(a=>a.id==='garden-facing')!,effect=facing.effect as KeyframeEffect,frames=effect.getKeyframes(),duration=Number(effect.getTiming().duration)
   for(let i=1;i<frames.length;i++)if(frames[i].transform!==frames[i-1].transform){
    turns++
    for(const p of [0,.25,.5,.75,1]){
     const t=(frames[i-1].computedOffset+(frames[i].computedOffset-frames[i-1].computedOffset)*p)*duration
     for(const track of tracks){track.pause();track.currentTime=t}
     await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
     const m=new DOMMatrixReadOnly(getComputedStyle(node.querySelector('.garden-roamer-facing')!).transform)
     minWidth=Math.min(minWidth,Math.abs(m.a));maxSkew=Math.max(maxSkew,Math.abs(m.b),Math.abs(m.c))
    }
   }
  }
  return {turns,minWidth,maxSkew}
 })
 expect(report.turns).toBeGreaterThanOrEqual(7);expect(report.minWidth).toBeCloseTo(1,5);expect(report.maxSkew).toBe(0)
})

test('one painted pond houses matching animals and complete cow walking poses',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.animals={cow:1,chicken:1,rabbit:1,duck:1,pig:1,sheep:1,cat:1,goldfish:1,koi:1}
 state.pets=Object.keys(state.animals).map(species=>({id:`painted-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
 await expect(page.locator('.garden-pond')).toHaveCount(1)
 await expect(page.locator('.garden-field .garden-pond')).toHaveCount(0)
 await expect(page.locator('.garden-pond-heading,.garden-pond-lily')).toHaveCount(0)
 for(const species of ['goldfish','koi','pig','sheep','cat','duck','rabbit','cow','chicken'])await expect(page.locator(`svg.garden-animal-jointed[data-species="${species}"]`)).toHaveCount(1)
 await expect(page.locator('.garden-roaming-animals image,.garden-pond-water image')).toHaveCount(0)
 const pond=(await page.locator('.garden-pond-water').boundingBox())!,world=(await page.locator('.garden-reference-world').boundingBox())!
 expect((pond.x-world.x)/world.width).toBeCloseTo(0,1)
 expect((pond.y-world.y)/world.height).toBeCloseTo(.825,3)
 await expect(page.locator('.garden-pond-foreground')).toHaveCount(0)
 await expect(page.locator('.garden-shop-house>span')).toHaveCount(0)
 await expect(page.locator('.garden-market-lettering,.garden-shop-house svg,.garden-shop-house>span')).toHaveCount(0)
 // Sample the whole fish, including fins, against the unobstructed water lane.
 await page.emulateMedia({reducedMotion:'no-preference'})
 const swimming=await page.locator('.garden-swimmer').evaluateAll(async nodes=>{
  const bounds=[]
  for(let phase=0;phase<12;phase++){
   for(const node of nodes)for(const animation of node.getAnimations({subtree:true})){
    animation.pause();animation.currentTime=Number(animation.effect!.getTiming().duration)*phase/12
   }
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
   for(const node of nodes){
    const fish=node.querySelector('button')!.getBoundingClientRect(),world=node.closest('.garden-reference-world')!.getBoundingClientRect()
    bounds.push({left:(fish.left-world.left)/world.width*1672,right:(fish.right-world.left)/world.width*1672,top:(fish.top-world.top)/world.height*941,bottom:(fish.bottom-world.top)/world.height*941})
   }
  }
  return bounds
 })
 for(const fish of swimming){
  expect(fish.left).toBeGreaterThan(15);expect(fish.right).toBeLessThan(172)
  expect(fish.top).toBeGreaterThan(774);expect(fish.bottom).toBeLessThan(825)
 }
 await page.emulateMedia({reducedMotion:'reduce'})

 await page.locator('.garden-world-backdrop').scrollIntoViewIfNeeded()
 await page.screenshot({path:'/tmp/garden-single-painted-pond-desktop.png',fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.locator('.garden-world-viewport').evaluate(node=>node.scrollLeft=0)
 await page.locator('.garden-pond-water').scrollIntoViewIfNeeded()
 await page.screenshot({path:'/tmp/garden-single-painted-pond-mobile.png'})
})

test('every species walks across the farm, keeps realistic sizes and only the hovered pet pauses',async({page})=>{
 test.setTimeout(90000)
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['cow','pig','sheep','cat','duck','rabbit','chicken'].map(species=>({id:`farm-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
 const report=await page.locator('.garden-roaming-animals').evaluate(layer=>{
  const world=layer.closest('.garden-reference-world')!.getBoundingClientRect(),beds=Array.from(layer.closest('.garden-reference-world')!.querySelectorAll('.garden-tile,.garden-locked-tile,.garden-play-dock,.garden-shop-house,.garden-keeper-trigger'),n=>n.getBoundingClientRect())
  return Array.from(layer.querySelectorAll<HTMLElement>('.garden-roamer'),node=>{
   const anim=node.getAnimations().find(a=>a.id==='garden-position')!,frames=(anim.effect as KeyframeEffect).getKeyframes(),facing=node.querySelector<HTMLElement>('.garden-roamer-facing')!,w=facing.offsetWidth,h=facing.offsetHeight
   const positions=frames.map(f=>{const m=new DOMMatrixReadOnly(f.transform as string);return {x:m.m41,y:m.m42}})
   const xs=positions.map(p=>p.x),ys=positions.map(p=>p.y)
   const overlaps=positions.some(p=>beds.some(b=>p.x-w/2<b.right-world.left&&p.x+w/2>b.left-world.left&&p.y-h<b.bottom-world.top&&p.y>b.top-world.top))
   const joints=node.querySelectorAll('.garden-joint-socket').length
   const body=node.getAnimations({subtree:true}).find(a=>a.id==='garden-body')!
   return {species:node.dataset.species,w,h,routePoints:Number(node.dataset.routePoints),spanX:(Math.max(...xs)-Math.min(...xs))/world.width,spanY:(Math.max(...ys)-Math.min(...ys))/world.height,overlaps,joints,quadBobs:['cow','pig','sheep','cat'].includes(node.dataset.species!)&&(body.effect as KeyframeEffect).getKeyframes().some(f=>f.transform!=='translateY(0px) rotate(0deg)')}
  })
 })
 await page.screenshot({path:'/tmp/garden-farm-roaming-debug.png',fullPage:true})
 for(const pet of report){expect(pet.routePoints,JSON.stringify(pet)).toBeGreaterThan(80);expect(pet.spanX,JSON.stringify(pet)).toBeGreaterThan(.5);expect(pet.spanY,JSON.stringify(pet)).toBeGreaterThan(.35);expect(pet.overlaps,JSON.stringify(pet)).toBe(false);expect(pet.quadBobs).toBe(false);expect(pet.joints).toBe(['duck','chicken','rabbit'].includes(pet.species!)?2:4)}
 const byName=Object.fromEntries(report.map(p=>[p.species,p]));expect(byName.cow.w).toBeGreaterThan(byName.chicken.w*2);expect(byName.pig.w).toBeGreaterThan(byName.chicken.w*1.7);expect(byName.sheep.w).toBeGreaterThan(byName.chicken.w*1.7)
 await page.screenshot({path:'/tmp/garden-farm-roaming-desktop.png',fullPage:true})
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'})
 const cow=page.locator('.roamer-cow'),pig=page.locator('.roamer-pig')
 await cow.locator('button').evaluate(node=>node.scrollIntoView({block:'center',inline:'center'}));await cow.locator('button').hover({force:true})
 await expect.poll(()=>cow.evaluate(n=>n.getAnimations({subtree:true}).every(a=>a.playState==='paused'))).toBe(true)
 await expect.poll(()=>pig.evaluate(n=>n.getAnimations({subtree:true}).every(a=>a.playState==='running'))).toBe(true)
 // Scrolling the first animal out of view must not stop the herd.
 await page.mouse.move(0,0);await page.locator('.garden-world-viewport').evaluate(n=>n.scrollLeft=0)
 await expect.poll(()=>pig.evaluate(n=>n.getAnimations({subtree:true}).every(a=>a.playState==='running'))).toBe(true)
 await page.screenshot({path:'/tmp/garden-farm-roaming-mobile.png'})
})

test('a herd of sixteen cows starts spread across the farm rather than piled in a corner',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=Array.from({length:16},(_,i)=>({id:`spread-cow-${i}`,species:'cow',bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(16)
 const positions=await page.locator('.garden-roamer').evaluateAll(nodes=>nodes.map(n=>{const b=n.querySelector('.garden-roamer-facing')!.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,width:b.width,height:b.height}}))
 expect(Math.max(...positions.map(p=>p.x))-Math.min(...positions.map(p=>p.x))).toBeGreaterThan(700)
 expect(Math.max(...positions.map(p=>p.y))-Math.min(...positions.map(p=>p.y))).toBeGreaterThan(450)
 for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
  const a=positions[i],b=positions[j]
  expect(Math.abs(a.x-b.x)>a.width*.75||Math.abs(a.y-b.y)>a.height*.6,JSON.stringify([a,b])).toBe(true)
 }
 await page.screenshot({path:'/tmp/garden-jointed-sixteen-cows.png',fullPage:true})
 await page.emulateMedia({reducedMotion:'no-preference'})
 const moving=await page.locator('.garden-roaming-animals').evaluate(async layer=>{
  let maxClose=0
  const before=Array.from(layer.querySelectorAll<HTMLElement>('.garden-roamer'),n=>getComputedStyle(n).transform)
  for(let sample=0;sample<90;sample++){
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
   if(sample%15)continue
   const boxes=Array.from(layer.querySelectorAll('.garden-roamer-facing'),n=>n.getBoundingClientRect())
   for(const a of boxes){const near=boxes.filter(b=>b!==a&&Math.abs((a.x+a.width/2)-(b.x+b.width/2))<a.width*.55&&Math.abs((a.y+a.height/2)-(b.y+b.height/2))<a.height*.4).length;maxClose=Math.max(maxClose,near)}
  }
  const travelled=Array.from(layer.querySelectorAll<HTMLElement>('.garden-roamer'),(n,i)=>getComputedStyle(n).transform!==before[i]).filter(Boolean).length
  return {maxClose,travelled}
 })
 expect(moving.travelled).toBeGreaterThan(8)
 expect(moving.maxClose).toBeLessThan(3)

 await page.setViewportSize({width:390,height:844});await page.locator('.garden-world-viewport').evaluate(n=>n.scrollLeft=0)
 await page.screenshot({path:'/tmp/garden-jointed-herd-mobile.png'})
})


test('rounded animals have short thick feet under their bellies like the reference',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['cow','pig','sheep','cat','rabbit','duck','chicken'].map(species=>({id:`short-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
 const proportions=await page.locator('.garden-roamer').evaluateAll(async nodes=>{
  for(const node of nodes)for(const animation of node.getAnimations({subtree:true})){animation.pause();animation.currentTime=0}
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
  return nodes.map(node=>{
   const svg=node.querySelector<SVGSVGElement>('svg.garden-animal')!,inverse=svg.getScreenCTM()!.inverse(),body=node.querySelector('.garden-animal-body-shape')!.getBoundingClientRect(),bottom=new DOMPoint(body.left,body.bottom).matrixTransform(inverse).y
   const feet=Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-foot'),foot=>new DOMPoint(0,0).matrixTransform(foot.getScreenCTM()!).matrixTransform(inverse).y)
   return {species:node.getAttribute('data-species'),exposed:Math.max(...feet)-bottom,bodyHeight:body.height/Math.abs(svg.getScreenCTM()!.d)}
  })
 })
 for(const p of proportions){expect(p.exposed,JSON.stringify(p)).toBeLessThan(16);expect(p.exposed,JSON.stringify(p)).toBeGreaterThan(3);expect(p.bodyHeight,JSON.stringify(p)).toBeGreaterThan(['duck','chicken'].includes(p.species!)?35:40)}
 await page.screenshot({path:'/tmp/garden-short-legged-farm.png',fullPage:true})
 await page.locator('.garden-roaming-animals').evaluate(layer=>{
  const gallery=document.createElement('div');gallery.id='garden-short-legged-preview';gallery.style.cssText='position:fixed;inset:0 auto auto 0;z-index:99999;width:1024px;background:#e0efbc;display:grid;grid-template-columns:repeat(4,240px);padding:16px;gap:8px;font:18px sans-serif;color:#615844'
  for(const animal of layer.querySelectorAll<SVGSVGElement>('svg.garden-animal')){
   const card=document.createElement('div'),copy=animal.cloneNode(true) as SVGSVGElement
   copy.style.cssText='display:block;width:220px;height:202px;max-width:none;margin:0;filter:none'
   const label=document.createElement('div');label.textContent=animal.getAttribute('data-species');label.style.cssText='text-align:center;padding:8px'
   card.append(copy,label);gallery.append(card)
  }
  document.body.append(gallery)
 })
 await page.locator('#garden-short-legged-preview').screenshot({path:'/tmp/garden-short-legged-lineup.png'})
})


test('each species has recognizable anatomy and three distinct growth appearances',async({page})=>{
 test.setTimeout(90000)
 const controls=await setup(page),now=Date.now(),stages=['baby','growing','adult'],ages=[0,.65,1.5]
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000})
 const artwork:Record<string,string[]>={},bodies:Record<string,string[]>={}
 for(let stage=0;stage<3;stage++){
  const state=initial();state.pets=meadowAnimals.map(a=>({id:`anatomy-${a.id}`,species:a.id,bornAt:now-a.durationSeconds*1000*ages[stage]}));controls.setState(state)
  await page.goto('/garden')
  await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
  await expect(page.locator('.garden-swimmer')).toHaveCount(2)
  for(const a of meadowAnimals){
   const animal=page.locator(`svg.garden-animal[data-species="${a.id}"]`)
   await expect(animal).toHaveAttribute('data-stage',stages[stage])
   if(a.id==='chicken'){
    await expect(animal.locator('[data-anatomy=comb]')).toHaveCount(stage?1:0)
    await expect(animal.locator('[data-anatomy=wattle]')).toHaveCount(stage?1:0)
    await expect(animal.locator('[data-anatomy=beak]')).toHaveCount(1)
   }
   if(a.id==='duck'){
    await expect(animal.locator('[data-anatomy=bill]')).toHaveCount(1)
    await expect(animal.locator('[data-anatomy=webbed-foot]')).toHaveCount(2)
    await expect(animal.locator('[data-anatomy=comb]')).toHaveCount(0)
   }
   if(a.id==='cow'){
    await expect(animal.locator('[data-anatomy=horns]')).toHaveCount(stage?1:0)
    await expect(animal.locator('[data-anatomy=udder]')).toHaveCount(stage===2?1:0)
   }
   if(a.id==='cat'){
    await expect(animal.locator('[data-anatomy=calico-markings]')).toHaveCount(1)
    await expect(animal.locator('[data-anatomy=calico-face]')).toHaveCount(1)
   }
   if(a.id==='goldfish')await expect(animal.locator('[data-anatomy=fan-tail]')).toHaveCount(1)
   if(a.id==='koi'){
    await expect(animal.locator('[data-anatomy=forked-tail]')).toHaveCount(1)
    await expect(animal.locator('[data-anatomy=barbels]')).toHaveCount(stage===2?1:0)
   }
  }
  const illustrations=await page.locator('svg.garden-animal[data-animal-design]').evaluateAll(async nodes=>{
   for(const node of nodes){const pet=node.closest('.garden-roamer');if(pet)for(const animation of pet.getAnimations({subtree:true})){animation.pause();animation.currentTime=0}}
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
   return nodes.map(n=>{
    const copy=n.cloneNode(true) as SVGSVGElement;const pet=n.closest('.garden-roamer'),floor=pet?.getBoundingClientRect().top
    if(floor!==undefined)for(const foot of n.querySelectorAll<SVGGElement>('.garden-joint-foot')){const y=new DOMPoint(0,0).matrixTransform(foot.getScreenCTM()!).y;if(Math.abs(y-floor)>1.5)throw Error('Feet above lawn for '+n.getAttribute('data-species')+': '+(y-floor))}
    const size=n.closest('.garden-pet-size')??n.closest('button')?.querySelector(':scope>span'),scale=size?Math.abs(new DOMMatrixReadOnly(getComputedStyle(size).transform).a):1
    copy.style.cssText=`display:block;width:230px;height:211px;max-width:none;overflow:visible;filter:none;margin:0;transform:scale(${scale});transform-origin:50% 100%`
    return {species:n.getAttribute('data-species')!,markup:copy.outerHTML,body:n.querySelector('.garden-animal-body-shape,[data-anatomy=carp-body],[data-anatomy=goldfish-body]')!.getAttribute('d')!}
   })
  })
  for(const row of illustrations){(artwork[row.species]??=[]).push(row.markup);(bodies[row.species]??=[]).push(row.body)}
 }
 for(const a of meadowAnimals)expect(new Set(bodies[a.id]).size,a.id).toBe(3)
 await page.evaluate(({artwork,names})=>{
  const gallery=document.createElement('div');gallery.id='garden-species-growth-preview';gallery.style.cssText='position:absolute;left:0;top:0;z-index:99999;width:920px;padding:20px;background:#e3edcc;color:#544e40;font:16px sans-serif;display:grid;grid-template-columns:110px repeat(3,230px);gap:14px;align-items:center'
  for(const text of ['Loài','Con non','Đang lớn','Trưởng thành']){const title=document.createElement('strong');title.textContent=text;title.style.textAlign='center';gallery.append(title)}
  for(const a of names){const title=document.createElement('strong');title.textContent=a.name;gallery.append(title);for(const markup of artwork[a.id]){const cell=document.createElement('div');cell.innerHTML=markup;gallery.append(cell)}}
  document.body.append(gallery)
 },{artwork,names:meadowAnimals.map(({id,name})=>({id,name}))})
 await page.locator('#garden-species-growth-preview').screenshot({path:'/tmp/garden-species-growth-v9.png'})
})

test('animal shop counts the pets on the lawn and updates DUA after buying and reloading',async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=1000;state.animals={cow:9}
 state.pets=[{id:'owned-cow',species:'cow',bornAt:Date.now()-86400000}]
 controls.setState(state)
 await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-species=cow]')).toHaveCount(1)
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 const cow=page.locator('.garden-animal-catalog article').filter({has:page.getByRole('button',{name:'Mua Bò sữa',exact:true})})
 await expect(cow).toContainText('Trong sân: 1')
 await cow.getByRole('button',{name:'Mua Bò sữa',exact:true}).click()
 await expect(cow).toContainText('Trong sân: 2')
 await expect(page.locator('.garden-shop-balance')).toContainText('820 DUA')
 await expect(page.locator('.navigation-dua-coins strong')).toHaveText('820')
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await expect(page.locator('.garden-roamer[data-species=cow]')).toHaveCount(2)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('820')
 await page.reload()
 await expect(page.locator('.garden-roamer[data-species=cow]')).toHaveCount(2)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('820')
})

test('animal shop explains full capacity and insufficient DUA instead of silently disabling purchases',async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=1000;state.pets=Array.from({length:16},(_,i)=>({id:`full-${i}`,species:i<14?'cow':'koi',bornAt:Date.now()-86400000}));controls.setState(state)
 await page.goto('/garden')
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.locator('.garden-animal-capacity')).toContainText('16/16')
 await expect(page.locator('.garden-animal-capacity')).toContainText('Bán một vật nuôi trưởng thành')
 await expect(page.getByRole('button',{name:'Mua Bò sữa',exact:true})).toBeDisabled()
 await expect(page.getByRole('button',{name:'Mua Bò sữa',exact:true})).toHaveText('Đã đủ chỗ')
 state.pets=[];state.coins=10;state.version++;controls.setState(state)
 await page.reload()
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 const cow=page.locator('.garden-animal-catalog article').filter({has:page.getByRole('button',{name:'Mua Bò sữa',exact:true})})
 await expect(cow).toContainText('Cần thêm 170 DUA để mua')
 await expect(page.getByRole('button',{name:'Mua Bò sữa',exact:true})).toBeDisabled()
})

test('ready crops and mature land animals and fish are marked on the farm and sell buttons use distinct colors',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now(),cow=catalog.animals.find(a=>a.id==='cow')!,koi=catalog.animals.find(a=>a.id==='koi')!,flower=catalog.flowers[0]
 state.plots=[{flower:flower.id,growth:flower.growth},{flower:flower.id,growth:0},null]
 state.pets=[{id:'adult-cow',species:'cow',bornAt:now-cow.durationSeconds*1000-1000},{id:'baby-cow',species:'cow',bornAt:now},{id:'adult-koi',species:'koi',bornAt:now-koi.durationSeconds*1000-1000},{id:'baby-koi',species:'koi',bornAt:now}]
 state.animals={cow:2,koi:2};controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:1440,height:1000})
 await page.goto('/garden')
 await expect(page.locator('.garden-harvest-badge')).toHaveCount(1)
 await expect(page.locator('.garden-harvest-badge')).toBeVisible()
 await expect(page.locator('.garden-roamer[data-pet-id=adult-cow]>.garden-pet-ready')).toBeVisible()
 const badgeBounds=await page.locator('.garden-roamer[data-pet-id=adult-cow]>.garden-pet-ready').boundingBox(),animalBounds=await page.locator('.garden-roamer[data-pet-id=adult-cow] .garden-pet-hit').boundingBox()
 expect(badgeBounds!.y+badgeBounds!.height).toBeLessThan(animalBounds!.y+9)
 await expect(page.locator('.garden-roamer[data-pet-id=baby-cow]>.garden-pet-ready')).toHaveCount(0)
 await expect(page.locator('.garden-swimmer>.garden-pet-ready')).toHaveCount(1)
 await expect(page.locator('.garden-swimmer>.garden-pet-ready')).toBeVisible()
 await page.screenshot({path:'/tmp/garden-ready-markers-desktop.png',fullPage:true})
 await page.locator('.garden-tile').first().click()
 await page.getByRole('dialog').getByRole('button',{name:`Thu hoạch +${flower.coins} DUA`,exact:true}).click()
 await expect(page.locator('.garden-harvest-badge')).toHaveCount(0)
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 const ready=page.getByRole('button',{name:`Bán Bò sữa #1 · ${cow.sellCoins} DUA`,exact:true}),growing=page.getByRole('button',{name:`Bán Bò sữa #2 · ${cow.sellCoins} DUA`,exact:true})
 await expect(ready).toBeEnabled();await expect(ready).toContainText('Bán ngay')
 await expect(growing).toBeDisabled();await expect(growing).toContainText('Đang nuôi')
 expect(await ready.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(await growing.evaluate(el=>getComputedStyle(el).backgroundColor))
 await page.getByRole('dialog').screenshot({path:'/tmp/garden-ready-sale-colors.png'})
 await ready.click()
 await expect(page.locator('.garden-roamer>.garden-pet-ready')).toHaveCount(0)
 await expect(page.locator('.garden-swimmer>.garden-pet-ready')).toHaveCount(1)
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await page.setViewportSize({width:390,height:844})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('server time controls pet maturity even when the device clock is a day ahead',async({page})=>{
 const controls=await setup(page),state=initial(),serverNow=Date.now(),pig=catalog.animals.find(a=>a.id==='pig')!
 state.serverTime=serverNow;state.coins=100
 state.pets=[{id:'not-ready',species:'pig',bornAt:serverNow-pig.durationSeconds*1000+300000},{id:'ready',species:'pig',bornAt:serverNow-pig.durationSeconds*1000-1000}];state.animals={pig:2};controls.setState(state)
 await page.addInitScript(()=>{const realNow=Date.now.bind(Date);Date.now=()=>realNow()+86400000})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-pet-id=not-ready] .garden-pet-ready')).toHaveCount(0)
 await expect(page.locator('.garden-roamer[data-pet-id=ready] .garden-pet-ready')).toBeVisible()
 await page.getByRole('button',{name:'Heo hồng · Đang lớn',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Thời gian còn lại để trưởng thành')
 await expect(page.getByRole('dialog').getByRole('button',{name:/^Bán/})).toHaveCount(0)
 await page.getByRole('button',{name:'Để bạn ấy lớn',exact:true}).click()
 await page.getByRole('button',{name:'Heo hồng · Trưởng thành',exact:true}).click()
 await page.getByRole('button',{name:`Bán · ${pig.sellCoins} DUA`,exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await expect(page.locator('.garden-roamer')).toHaveCount(1)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText(String(100+pig.sellCoins))
})

test('snake slithers without legs while birds have two legs',async({page})=>{
 const controls=await setup(page),state=initial()
 state.pets=['snake','duck','chicken','rabbit'].map(species=>({id:`motion-${species}`,species,bornAt:Date.now()-86400000}))
 controls.setState(state)
 await page.goto('/garden')
 const snake=page.locator('.garden-roamer[data-species=snake]')
 await expect(snake).toHaveAttribute('data-ready','true')
 await expect(snake.locator('.garden-joint-socket')).toHaveCount(0)
 const head=await snake.locator('.garden-snake-head').boundingBox();expect(head!.width).toBeGreaterThan(25)
 for(const bird of ['duck','chicken'])await expect(page.locator(`.garden-roamer[data-species=${bird}] .garden-joint-socket`)).toHaveCount(2)
 const spine=snake.locator('.garden-snake-spine'),before=await spine.getAttribute('d')
 await expect.poll(()=>spine.getAttribute('d')).not.toBe(before)
 await page.screenshot({path:'/tmp/garden-snake.png'})
})

 test('rabbit hops with synchronized hind legs and tucked forepaws instead of walking',async({page})=>{
 const controls=await setup(page),state=initial()
 state.pets=[{id:'hopping-rabbit',species:'rabbit',bornAt:Date.now()-86400000}];controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 const rabbit=page.locator('.garden-roamer[data-species=rabbit]')
 await expect(rabbit).toHaveAttribute('data-ready','true')
 await expect(rabbit.locator('.garden-joint-socket')).toHaveCount(2)
 await expect(rabbit.locator('[data-anatomy=hind-leg]')).toHaveCount(2)
 await expect(rabbit.locator('[data-anatomy=tucked-forepaws]')).toHaveCount(1)
 const result=await rabbit.evaluate(async node=>{
  const tracks=node.getAnimations({subtree:true}),body=tracks.find(a=>a.id==='garden-body')!,position=tracks.find(a=>a.id==='garden-position')!,duration=Number(body.effect!.getTiming().duration),frames=(body.effect as KeyframeEffect).getKeyframes()
  const first=frames.findIndex(f=>new DOMMatrixReadOnly(f.transform as string).m42<-1)
  const takeoff=frames[first-1].computedOffset*duration
  let end=first;while(end+1<frames.length&&new DOMMatrixReadOnly(frames[end+1].transform as string).m42<0)end++
  let apex=first;for(let i=first;i<=end;i++)if(new DOMMatrixReadOnly(frames[i].transform as string).m42<new DOMMatrixReadOnly(frames[apex].transform as string).m42)apex=i
  const samples=[]
  for(const time of [0,takeoff,frames[apex].computedOffset*duration,frames[end+1].computedOffset*duration]){
   for(const track of tracks){track.pause();track.currentTime=time}
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
   const baseline=node.getBoundingClientRect().top,feet=Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-foot'),f=>new DOMPoint(0,0).matrixTransform(f.getScreenCTM()!).y-baseline)
   samples.push({feet,legs:Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-upper'),f=>f.style.transform),paws:node.querySelector<SVGGElement>('.garden-rabbit-forepaws')!.getBoundingClientRect().bottom-baseline})
  }
  position.pause()
  return {samples,paused:tracks.every(t=>t.playState==='paused'),bodyLift:new DOMMatrixReadOnly(frames[apex].transform as string).m42}
 })
 expect(result.bodyLift).toBeLessThan(-6)
 for(const sample of result.samples)expect(sample.legs[0]).toBe(sample.legs[1])
 for(let i=0;i<2;i++)expect(result.samples[2].feet[i]).toBeLessThan(result.samples[0].feet[i]-5)
 expect(result.samples[0].paws).toBeLessThan(Math.min(...result.samples[0].feet)-3)
 expect(result.paused).toBe(true)
 await page.screenshot({path:'/tmp/garden-rabbit-hop.png',fullPage:true})
})


test('keeper greets, changes idle dialogue and gives advice for the current garden',async({page})=>{
 const controls=await setup(page),state=initial();state.water=0;state.plots[0]={flower:'daisy',growth:1};controls.setState(state)
 await page.clock.install();await page.goto('/garden')
 const keeper=page.getByRole('button',{name:'Nói chuyện với Người giữ vườn'})
 await expect(keeper.locator('img')).toHaveAttribute('src','/images/garden/dua-keeper-flat-v3.png')
 await expect.poll(()=>keeper.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
 await expect(keeper).toContainText('Dứa đây!')
 await page.clock.fastForward(9000)
 await expect(keeper).toContainText('Bình nước của mình đang cạn')
 await keeper.click()
 await expect(page.getByRole('region',{name:'Trò chuyện với Dứa'}).getByRole('status')).toContainText('Bình nước của mình đang cạn')
 await page.screenshot({path:'/tmp/garden-keeper-cute-dialog.png',fullPage:true})
 await page.keyboard.press('Escape')
 await expect(keeper).toBeFocused()
})


test('snake office banter rotates above the pet and inspection still works on mobile',async({page})=>{
 const controls=await setup(page),state=initial();state.pets=[{id:'office-snake',species:'snake',bornAt:Date.now()-86400000}];controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/garden')
 const snake=page.locator('.garden-roamer[data-species=snake]'),speech=snake.locator('.garden-snake-speech')
 await expect(snake).toHaveAttribute('data-ready','true')
 await expect(speech).toContainText('Xin chào đồng nghiệp!')
 await page.clock.fastForward(8000)
 await expect(speech).toContainText('Khè khè')
 await page.clock.fastForward(8000)
 await expect(speech).toContainText('Gặp trên công ty, về vườn lại gặp nữa!')
 await snake.getByRole('button').scrollIntoViewIfNeeded()
 await expect(speech).toHaveCSS('pointer-events','none')
 await page.screenshot({path:'/tmp/garden-office-snake-mobile.png',fullPage:true})
 await snake.getByRole('button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
 await page.keyboard.press('Escape')
})


test('cow rotates office jokes and keeps pet inspection accessible',async({page})=>{
 const controls=await setup(page),state=initial();state.pets=[{id:'office-cow',species:'cow',bornAt:Date.now()-86400000}];controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/garden')
 const cow=page.locator('.garden-roamer[data-species=cow]'),speech=cow.locator('.garden-cow-speech')
 await expect(cow).toHaveAttribute('data-ready','true')
 await expect(speech).toContainText('Bòooo… nay lại họp đáng lẽ gửi mail là xong.')
 await page.clock.fastForward(8000)
 await expect(speech).toContainText('Mình nhai cỏ, không nhai lại biên bản họp nha.')
 await cow.getByRole('button').scrollIntoViewIfNeeded()
 await expect(speech).toHaveCSS('pointer-events','none')
 await page.screenshot({path:'/tmp/garden-office-cow-mobile.png',fullPage:true})
 await cow.getByRole('button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
})

test('animals yield by slowing their gait without sideways repulsion and resume after a crossing',async({page})=>{
 await setup(page);await page.goto('/garden')
 const result=await page.evaluate(async()=>{
  const {createHerdSpacing}=await import('/src/gardenHerdSpacing.ts')
  const herd=createHerdSpacing()
  const make=(from:{x:number;y:number},to:{x:number;y:number})=>{
   const node=document.createElement('span'),rates=[1,1]
   const position={currentTime:3000,playState:'running',updatePlaybackRate:(value:number)=>{rates[0]=value}}
   const gait={updatePlaybackRate:(value:number)=>{rates[1]=value}}
   herd.add({node,position:position as unknown as Animation,tracks:[position,gait] as unknown as Animation[],frames:[{offset:0,transform:`translate(${from.x}px,${from.y}px)`},{offset:1,transform:`translate(${to.x}px,${to.y}px)`}],duration:10000,width:50,height:50,clear:()=>true},3000)
   return {node,position,rates}
  }
  const a=make({x:100,y:200},{x:300,y:200}),b=make({x:200,y:100},{x:200,y:300})
  for(let now=0;now<=1000;now+=100)herd.update(now)
  const slowing={leader:a.rates[0],yielding:b.rates[0],gait:b.rates[1],offsets:[a.node.style.translate,b.node.style.translate]}
  b.position.currentTime=8000
  for(let now=1100;now<=3000;now+=100)herd.update(now)
  return {slowing,resumed:b.rates[0],resumedGait:b.rates[1]}
 })
 expect(result.slowing.leader).toBe(1)
 expect(result.slowing.yielding).toBeLessThan(.4)
 expect(result.slowing.gait).toBe(result.slowing.yielding)
 expect(result.slowing.offsets).toEqual(['',''])
 expect(result.resumed).toBeGreaterThan(.95)
 expect(result.resumedGait).toBe(result.resumed)
})


test('chickens rotate office banter and remain clickable',async({page})=>{
 const controls=await setup(page),state=initial();state.pets=[{id:'office-chicken',species:'chicken',bornAt:Date.now()-86400000}];controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 const chicken=page.locator('.garden-roamer[data-species=chicken]'),speech=chicken.locator('.garden-chicken-speech')
 await expect(chicken).toHaveAttribute('data-ready','true')
 await expect(speech).toContainText('Mấy con gà biết gì')
 await page.clock.fastForward(8000)
 await expect(speech).toContainText('Cục tác… task này ai nhận?')
 await chicken.getByRole('button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
})


test('every animal has distinct office dialogue and pond fish take turns speaking',async({page})=>{
 const controls=await setup(page),state=initial();state.pets=meadowAnimals.map(animal=>({id:`chat-${animal.id}`,species:animal.id,bornAt:Date.now()-864000000}));controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 for(const species of ['rabbit','duck','pig','sheep','cat']){
  const bubble=page.locator(`.garden-roamer[data-species=${species}] .garden-animal-speech`)
  await expect(bubble).not.toBeEmpty()
  await expect(bubble).toHaveCSS('pointer-events','none')
 }
 const pondSpeech=page.locator('.garden-pond-water>.garden-animal-speech')
 await expect(pondSpeech).toHaveCount(1)
 await expect(pondSpeech).toContainText('Cá vàng')
 await expect(pondSpeech).toContainText('Bạn nhắc lại giúp mình')
 const before=await page.locator('.garden-roamer[data-species=cat] .garden-animal-speech').innerText()
 await page.clock.fastForward(8000)
 await expect(page.locator('.garden-roamer[data-species=cat] .garden-animal-speech')).not.toHaveText(before)
 await page.clock.fastForward(8000)
 await expect(pondSpeech).toContainText('Cá chép Koi')
 await expect(pondSpeech).toContainText('Phần còn lại nhờ phong thủy')
 await page.locator('.garden-swimmer[data-species=koi] button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
 await page.keyboard.press('Escape')
 await page.screenshot({path:'/tmp/garden-all-office-dialogue.png',fullPage:true})
})


for(const width of [1440,390])test(`decorations sit on land and stay clear of crops and fish at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.decorations=['pot','fence','butterfly','lantern','starlight'];state.plots=Array.from({length:64},()=>null);controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-reference-world>.garden-decoration-layer')).toHaveCount(1)
 await expect(page.locator('.garden-yard .garden-scene')).toHaveCount(0)
 const placements=await page.locator('.garden-decoration-layer').evaluate(layer=>{
  const world=layer.parentElement!.getBoundingClientRect(),crops=layer.parentElement!.querySelector('.garden-field-grid')!.getBoundingClientRect(),pond={left:world.left,right:world.left+world.width*.22,top:world.top+world.height*.7,bottom:world.bottom}
  const overlap=(a:DOMRect|typeof pond,b:DOMRect|typeof pond)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
  return Array.from(layer.querySelectorAll('.garden-scene-object,.garden-scene-fence'),node=>{const b=node.getBoundingClientRect();return {id:node.getAttribute('data-decoration')??'fence',water:overlap(b,pond),crops:overlap(b,crops),inside:b.left>=world.left&&b.right<=world.right&&b.top>=world.top&&b.bottom<=world.bottom}})
 })
 expect(placements).toHaveLength(5)
 for(const item of placements){expect(item.water,JSON.stringify(item)).toBe(false);expect(item.inside,JSON.stringify(item)).toBe(true);if(item.id!=='butterfly')expect(item.crops,JSON.stringify(item)).toBe(false)}
 await page.locator('.garden-world-viewport').evaluate(node=>{node.scrollLeft=0})
 await page.screenshot({path:`/tmp/garden-decorations-land-${width}.png`,fullPage:true})
})

for(const width of [1440,390])test(`garden worlds show unlock conditions and premium content at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=6000;controls.setState(state)
 await page.setViewportSize({width,height:940});await page.goto('/garden')
 const brand=await page.locator('.navigation-brand').boundingBox(),account=await page.locator('.navigation-account-actions').boundingBox()
 expect(brand!.x+brand!.width).toBeLessThanOrEqual(account!.x)
 await page.getByRole('button',{name:'Chọn khu vườn',exact:true}).click()
 const worlds=page.getByRole('dialog',{name:'Những khu vườn của bạn'})
 await expect(worlds).toContainText('3/40 ô')
 await expect(worlds.getByRole('button',{name:'Mua vườn · 5.000 DUA'})).toBeDisabled()
 await page.screenshot({path:`/tmp/garden-worlds-locked-${width}.png`})
 await worlds.getByRole('button',{name:'Đóng Những khu vườn của bạn'}).click()
 state.activeGarden='valley';state.plots=[{flower:'rubyRose',growth:12},{flower:'royalGrape',growth:16},null]
 state.pets=[{id:'premium-deer',species:'deer',bornAt:Date.now()-86400000},{id:'premium-peacock',species:'peacock',bornAt:Date.now()-43200000}]
 state.version++;controls.setState(state)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.garden-valley-world')).toBeVisible()
 await expect(page.locator('.garden-premium-animal')).toHaveCount(2)
 await expect(page.locator('.garden-roamer[data-ready="true"]')).toHaveCount(2)
 await page.screenshot({path:`/tmp/garden-valley-${width}.png`})
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 3',exact:true}).click()
 const seeds=page.getByRole('dialog')
 await expect(seeds).toContainText('Hồng ngọc');await expect(seeds).toContainText('Nho hoàng gia')
 await expect(seeds.getByRole('button',{name:/Gieo Cúc họa mi|Mua hạt Cúc họa mi/})).toHaveCount(0)
 await seeds.getByRole('button',{name:'Đóng chọn hạt giống'}).click()
 await page.getByRole('button',{name:'Mở tiệm hạt và trang trí',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.getByRole('button',{name:'Mua Công xanh',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'Mua Hươu sao',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'Mua Bò sữa',exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('buy and switch gardens restores the meadow without another debit',async({page})=>{
 const controls=await setup(page),state=initial()
 state.coins=6000;state.plots=Array.from({length:40},()=>null);state.plots[0]={flower:'daisy',growth:4};controls.setState(state)
 await page.goto('/garden')
 await page.getByRole('button',{name:'Chọn khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Mua vườn · 5.000 DUA'}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await expect(page.locator('.garden-current-world')).toContainText('Thung lũng hoa')
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('1.000')
 await expect(page.locator('.garden-tile')).toHaveCount(3)
 await page.reload()
 await expect(page.locator('.garden-current-world')).toContainText('Thung lũng hoa')
 await page.getByRole('button',{name:'Chọn khu vườn',exact:true}).click()
 await page.getByRole('button',{name:'Ghé vườn',exact:true}).click()
 await expect(page.locator('.garden-current-world')).toContainText('Đồng cỏ')
 await expect(page.locator('.garden-tile')).toHaveCount(40)
 await expect(page.locator('.garden-tile.is-ready')).toHaveCount(1)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('1.000')
})
