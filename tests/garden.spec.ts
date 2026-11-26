import {gardenBulkQuote,gardenBulkFee} from '../src/gardenBulk.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {test,expect} from '@playwright/test'
import catalog from '../src/gardenCatalog.json' with {type:'json'}
import type {GardenState} from '../src/gardenModel'
const meadowFlowers=catalog.flowers.filter(item=>!item.garden)
const meadowAnimals=catalog.animals.filter(item=>!item.garden)
const initial=():GardenState=>({water:4,fertilizer:1,coins:40,seeds:{daisy:3,sunflower:0,rose:0,orchid:0},plots:[null,null,null],decorations:[],unlocks:[],harvested:0,history:[{event:'login:today',label:'Điểm danh hôm nay · +1 hạt cúc',at:Date.now()}],version:1})
async function setup(page:import('@playwright/test').Page){
 let state=initial(),fail=false,delay=0
 const posts:Record<string,unknown>[]=[]
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'garden-ui',name:'Minh Anh',email:'garden@test.local',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 await page.route('**/api/learning/garden',async r=>{
  if(r.request().method()==='POST'){
   const request=r.request().postDataJSON();posts.push(request)
   if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
   if(fail)return r.fulfill({status:400,json:{error:'Chưa đủ DUA Coins.'}})
   expect(request.version).toBe(state.version)
   for(const body of request.type==='plant-batch'?request.actions:[request]){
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
   if(body.type==='plant'||body.type==='buy-and-plant'){if(body.type==='buy-and-plant'&&!(state.seeds[body.flower]>0)){state.coins-=catalog.flowers.find(f=>f.id===body.flower)!.price;state.seeds[body.flower]=1}state.seeds[body.flower]--;state.plots[body.plot]={flower:body.flower,growth:0}}
   if(body.type==='water'){state.water--;state.plots[body.plot]!.growth++}
   if(body.type==='fertilize'){state.fertilizer--;state.plots[body.plot]!.growth+=2}
   if(body.type==='plant-all'){const quote=gardenBulkQuote(state,catalog,'plant-all',body.flower);for(const plot of quote.plots){state.plots[plot]={flower:body.flower,growth:0};state.seeds[body.flower]--}state.coins-=quote.fee}
   if(body.type==='harvest-all'){state.coins-=gardenBulkQuote(state,catalog,'harvest-all').fee;state.plots=state.plots.map(plant=>{const species=catalog.flowers.find(f=>f.id===plant?.flower);if(!plant||!species||plant.growth<species.growth)return plant;state.coins+=plant.harvestCoins??species.coins;state.harvested++;return null})}
   if(body.type==='harvest'){state.coins+=catalog.flowers.find(f=>f.id===state.plots[body.plot]!.flower)!.coins;state.plots[body.plot]=null;state.harvested++}
   if(body.type==='buy-seed'){const quantity=Number(body.quantity??1);state.coins-=catalog.flowers.find(f=>f.id===body.flower)!.price*quantity;state.seeds[body.flower]=(state.seeds[body.flower]??0)+quantity}
   if(body.type==='expand'){state.coins-=30;state.plots.push(null)}
   if(body.type==='claim-welcome-gift'){state.welcomeGift=body.animal;state.pets=[{id:'welcome-pet',species:body.animal,bornAt:Date.now()}];state.animals={[body.animal]:1}}
   if(body.type==='buy-animal'){state.pets??=[];state.pets.push({id:`pet-${state.version}`,species:body.animal,bornAt:Date.now()});state.coins-=catalog.animals.find(a=>a.id===body.animal)!.price;state.animals??={};state.animals[body.animal]=(state.animals[body.animal]??0)+1}
   if(body.type==='sell-all-animals'){for(const pet of state.pets!.filter(p=>body.pets.includes(p.id))){state.coins+=catalog.animals.find(a=>a.id===pet.species)!.sellCoins;state.animals![pet.species]--}state.pets=state.pets!.filter(p=>!body.pets.includes(p.id))}
   if(body.type==='sell-animal'){const pet=state.pets!.find(pet=>pet.id===body.pet)!;state.coins+=catalog.animals.find(a=>a.id===pet.species)!.sellCoins;state.animals![pet.species]--;state.pets=state.pets!.filter(pet=>pet.id!==body.pet)}
   if(body.type==='buy-decoration'){state.coins-=25;state.decorations.push(body.decoration)}
   }
   state.version++
  }
  return r.fulfill({json:{garden:state}})
 })
 return {setFail:(value=true)=>{fail=value},setDelay:(value:number)=>{delay=value},posts,getState:()=>structuredClone(state),setState:(next:GardenState)=>{state=next}}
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
 await expect(page.getByRole('status')).toContainText('Cây chưa sẵn sàng thu hoạch')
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

for(const width of [1440,390])test(`buy and plant seeds in one click without visiting shop at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.seeds.daisy=0;controls.setState(state)
 await page.setViewportSize({width,height:900});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Chọn hạt cho ô đất 1',exact:true})
 const flower=catalog.flowers.find(f=>f.id==='daisy')!
 await expect(dialog.getByRole('button',{name:`Mua và gieo Cúc họa mi, ${flower.price} DUA`,exact:true})).toBeEnabled()
 await expect(dialog.getByRole('button',{name:'Gieo Lan ánh trăng, 0 hạt, chưa mở khóa',exact:true})).toBeDisabled()
 await dialog.getByRole('button',{name:`Mua và gieo Cúc họa mi, ${flower.price} DUA`,exact:true}).click()
 await expect(dialog).toHaveCount(0)
 await expect(page.locator('.garden-tool-hint')).toContainText('Cúc họa mi')
 await expect(page.getByRole('dialog',{name:'Tiệm hạt & đồ xinh'})).toHaveCount(0)

 await expect(dialog).toHaveCount(0);await expect(page.locator('.garden-tile').first()).toContainText('Cúc họa mi')
})
test('inline seed buying keeps the dialog open on failure and blocks unaffordable seeds',async({page})=>{
 const controls=await setup(page),state=initial();state.coins=0;state.seeds.daisy=0;controls.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Chọn hạt cho ô đất 1',exact:true}),flower=catalog.flowers.find(f=>f.id==='daisy')!
 await expect(dialog.getByRole('button',{name:`Mua và gieo Cúc họa mi, ${flower.price} DUA, cần thêm ${flower.price} DUA`,exact:true})).toBeDisabled()
 await page.getByRole('button',{name:'Đóng chọn hạt giống'}).click();controls.setState({...state,coins:40,version:2});controls.setFail()
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await dialog.getByRole('button',{name:`Mua và gieo Cúc họa mi, ${flower.price} DUA`,exact:true}).click()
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
 await expect(page.locator('.garden-sale-effect')).toHaveCount(0)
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
 await expect(page.locator('.garden-sale-effect .garden-harvest-coins')).toHaveText('+70 DUA')
 await expect(page.locator('.garden-sale-effect .garden-harvest-coins')).toBeVisible()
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
  await expect(node.locator('image,mask,.garden-joint-socket clipPath')).toHaveCount(0)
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
 await expect(keeper.locator('svg.data-squad-art[data-species="data-gardener"]')).toBeVisible()
 await expect(keeper).toContainText('Dứa đây!')
 await page.clock.fastForward(9000)
 await expect(keeper).toContainText('Bình nước của mình đang cạn')
 await keeper.click()
 const dialog=page.getByRole('dialog',{name:'Nhiệm vụ nông trại'})
 await expect(dialog.locator('svg.data-squad-art[data-species="data-gardener"]')).toBeVisible()
 await dialog.getByText('Trò chuyện với Dứa',{exact:true}).click()
 await expect(dialog.getByRole('status')).toContainText('Bình nước của mình đang cạn')
 await page.screenshot({path:'/tmp/garden-keeper-cute-dialog.png',fullPage:true})
 await page.keyboard.press('Escape')
 await expect(keeper).toBeFocused()
})


test('snake office banter rotates above the pet and inspection still works on mobile',async({page})=>{
 const controls=await setup(page),state=initial();state.pets=[{id:'office-snake',species:'snake',bornAt:Date.now()-86400000}];controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/garden')
 const snake=page.locator('.garden-roamer[data-species=snake]'),speech=snake.locator('.garden-snake-speech')
 await expect(snake).toHaveAttribute('data-ready','true')
 await page.clock.fastForward(2600)
 await expect(speech).toContainText('Xin chào đồng nghiệp!')
 await page.clock.fastForward(14000)
 await expect(speech).toContainText('Khè khè')
 await page.clock.fastForward(14000)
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
 await page.clock.fastForward(2600)
 await expect(speech).toContainText('Bòooo… nay lại họp đáng lẽ gửi mail là xong.')
 await page.clock.fastForward(14000)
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
 await page.clock.fastForward(2600)
 await expect(speech).toContainText('Mấy con gà biết gì')
 await page.clock.fastForward(14000)
 await expect(speech).toContainText('Cục tác… task này ai nhận?')
 await chicken.getByRole('button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
})


for(const width of [1440,390])test(`only a few animals talk at once with quiet gaps at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.pets=meadowAnimals.map(animal=>({id:`chat-${animal.id}`,species:animal.id,bornAt:Date.now()-864000000}));controls.setState(state)
 await page.clock.install();await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer button').first()).toBeVisible()
 const bubbles=page.locator('.garden-animal-speech'),limit=width<600?1:2,seen=new Set<string>()
 let quiet=false
 for(let second=0;second<95;second++){
  await page.clock.fastForward(1000)
  const count=await bubbles.count();expect(count).toBeLessThanOrEqual(limit)
  if(second>8&&count===0)quiet=true
  for(const species of await bubbles.evaluateAll(nodes=>nodes.map(node=>node.closest('[data-species]')?.getAttribute('data-species')??'pond')))seen.add(species!)
 }
 expect(quiet).toBe(true)
 expect(seen.size).toBeGreaterThanOrEqual(4)
 await page.locator('.garden-swimmer[data-species=koi] button').click()
 await expect(page.getByRole('dialog')).toContainText('Bạn nhỏ đã trưởng thành!')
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
 const brand=await page.locator('.navigation-brand').boundingBox(),account=await page.locator('.auth-account summary').boundingBox()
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

for(const animal of [{id:'cow',name:'Bò sữa',joke:'không chăm họp'},{id:'snake',name:'Rắn xanh',joke:'không luồn lách deadline'}])test(`new farmer welcomes ${animal.id} once on mobile`,async({page})=>{
 const controls=await setup(page),state=initial();state.welcomeGift='pending';state.coins=0;controls.setState(state)
 await page.setViewportSize({width:390,height:844});await page.goto('/garden')
 const gift=page.getByRole('dialog',{name:'Quà nhập hội nông dân'})
 await expect(gift).toHaveCount(0)
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click()
 await expect(gift).toBeVisible()
 await gift.screenshot({path:`/tmp/garden-welcome-${animal.id}-mobile.png`})
 expect(await gift.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true)
 await page.keyboard.press('Escape');await expect(gift).toHaveCount(0)
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click();await expect(gift).toBeVisible()
 await gift.getByRole('button',{name:`Nhận ${animal.name}`,exact:true}).click()
 await expect(gift).toHaveCount(0)
 await expect(page.locator('.garden-v2-message')).toContainText(animal.joke)
 await expect(page.locator(`.garden-roamer[data-species=${animal.id}]`)).toHaveCount(1)
 await expect(page.locator('.garden-play-resource.coins strong')).toHaveText('0')
 await page.reload()
 await expect(page.locator(`.garden-roamer[data-species=${animal.id}]`)).toHaveCount(1)
 await expect(gift).toHaveCount(0)
})

test('welcome gift stays available after a failed claim',async({page})=>{
 const controls=await setup(page),state=initial();state.welcomeGift='pending';controls.setState(state);controls.setFail()
 await page.goto('/garden')
 const gift=page.getByRole('dialog',{name:'Quà nhập hội nông dân'})
 await expect(gift).toHaveCount(0)
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click()
 await gift.getByRole('button',{name:'Nhận Bò sữa',exact:true}).click()
 await expect(gift.getByRole('alert')).toContainText('Chưa đủ DUA Coins.')
 await expect(gift.getByRole('button',{name:'Nhận Rắn xanh',exact:true})).toBeEnabled()
 await expect(page.locator('.garden-roamer')).toHaveCount(0)
})

test('level 2 animals walk with bending knees and alternating steps',async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 state.pets=['deer','peacock','fox','owl','bear','elephant','swan'].map(species=>({id:`joints-${species}`,species,bornAt:now-864000000}));controls.setState(state)
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1440,height:1000});await page.goto('/garden')
 await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(7)
 for(const species of ['deer','peacock','fox','owl','bear','elephant','swan']){
  const node=page.locator(`.roamer-${species}`),count=['peacock','owl','swan'].includes(species)?2:4
  await expect(node.locator('.garden-joint-socket')).toHaveCount(count)
  await expect(node.locator('image,mask,.garden-joint-socket clipPath')).toHaveCount(0)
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
 await page.screenshot({path:'/tmp/garden-valley-walking-desktop.png',fullPage:true})
})

test('full farm can dismiss and reopen an unclaimed welcome gift without trapping the farmer',async({page})=>{
 const controls=await setup(page),state=initial();state.welcomeGift='pending'
 state.pets=Array.from({length:catalog.settings.maxAnimals},(_,i)=>({id:`full-${i}`,species:'cow',bornAt:Date.now()-864000000}))
 controls.setState(state);await page.goto('/garden')
 const gift=page.getByRole('dialog',{name:'Quà nhập hội nông dân'})
 await expect(page.getByRole('button',{name:'Nhận quà chào mừng',exact:true})).toBeVisible()
 await expect(gift).toHaveCount(0)
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click()
 await expect(gift).toContainText('Đồng cỏ đã đầy vật nuôi')
 await expect(gift.getByRole('button',{name:'Nhận Bò sữa',exact:true})).toBeDisabled()
 await gift.getByRole('button',{name:'Để sau',exact:true}).click();await expect(gift).toHaveCount(0)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await expect(gift).toHaveCount(0)
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click()
 await gift.getByRole('button',{name:'Đóng Quà nhập hội nông dân',exact:true}).click();await expect(gift).toHaveCount(0)
 state.pets.pop();state.version++;controls.setState(state)
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await page.getByRole('button',{name:'Nhận quà chào mừng',exact:true}).click()
 await expect(gift.getByRole('button',{name:'Nhận Bò sữa',exact:true})).toBeEnabled()
 await page.keyboard.press('Escape');await expect(gift).toHaveCount(0)
})

 test('remember seed for consecutive plots and let learner change it',async({page})=>{
  await setup(page);await page.goto('/garden')
  await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
  await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
  await expect(page.locator('.garden-tile').nth(1)).toContainText('Cúc họa mi')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button',{name:'Đổi loại hạt',exact:true}).click()
  await page.getByRole('button',{name:'Gieo hạt ở ô đất 3',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Chọn hạt cho ô đất 3',exact:true})).toBeVisible()
 })

for(const width of [1440,390])test(`valley diversity supports planting and stocking its pond at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial()
 state.activeGarden='valley';state.coins=20000;state.pets=[];state.animals={}
 controls.setState(state)
 await page.setViewportSize({width,height:1000})
 await page.goto('/garden')
 await expect(page.locator('.garden-valley-world')).toBeVisible()
 await page.getByRole('button',{name:'Thả cá vào hồ',exact:true}).click()
 await expect(page.getByRole('button',{name:'Động vật',exact:true})).toHaveAttribute('aria-pressed','true')
 await expect(page.locator('.garden-animal-catalog>article')).toHaveCount(8)
 for(const name of ['Cá chép Koi','Cáo chiến lược','Cú thông thái','Gấu ấm áp','Voi vững vàng','Thiên nga thanh lịch'])await expect(page.getByRole('button',{name:`Mua ${name}`,exact:true})).toBeVisible()
 for(const name of ['Cá vàng','Thỏ trắng','Heo hồng','Cừu bông'])await expect(page.getByRole('button',{name:`Mua ${name}`,exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Mua Cá chép Koi',exact:true}).click()
 await page.getByRole('button',{name:'Mua Cáo chiến lược',exact:true}).click()
 await page.getByRole('button',{name:'Hạt giống',exact:true}).click()
 await expect(page.locator('.garden-shop-item')).toHaveCount(8)
 for(const name of ['Hồng ngọc','Nho hoàng gia','Sen hồng','Anh đào hồng','Tử đằng tím'])await expect(page.getByRole('button',{name:`Mua hạt ${name}`,exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh'}).click()
 await expect(page.locator('.garden-swimmer[data-species="koi"]')).toHaveCount(1)
 await expect(page.locator('.garden-roamer[data-species="fox"]')).toHaveCount(1)
 await expect(page.getByRole('button',{name:'Thả cá vào hồ',exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await expect(page.locator('.garden-seed-option')).toHaveCount(8)
 await page.getByRole('button',{name:'Mua và gieo Anh đào hồng, 600 DUA',exact:true}).click()
 await expect(page.locator('.garden-tile[data-flower="cherryBlossom"],.garden-tile [data-flower="cherryBlossom"]')).toHaveCount(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/valley-diversity-${width}.png`})
})


test('rapid planting appears immediately and saves three plots in one request',async({page})=>{
 const controls=await setup(page);controls.setDelay(800)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 3',exact:true}).click()
 await expect(page.locator('.garden-tile.is-planted')).toHaveCount(3)
 expect(controls.getState().plots.filter(Boolean)).toHaveLength(0)
 await expect.poll(()=>controls.posts.length).toBe(1)
 expect(controls.posts[0].type).toBe('plant-batch')
 expect(controls.posts[0].actions).toHaveLength(3)
 await expect.poll(()=>controls.getState().plots.filter(Boolean).length).toBe(3)
 expect(controls.getState().seeds.daisy).toBe(0)
 await expect(page.locator('.garden-v2-message')).toContainText('Đã lưu')
 await page.reload();await expect(page.locator('.garden-tile.is-planted')).toHaveCount(3)
 expect(controls.posts).toHaveLength(1)
})
test('more seeds can be queued while the previous planting request is still saving',async({page})=>{
 const controls=await setup(page);controls.setDelay(900)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect.poll(()=>controls.posts.length).toBe(1)
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 3',exact:true}).click()
 await expect(page.locator('.garden-tile.is-planted')).toHaveCount(3)
 await expect.poll(()=>controls.getState().plots.filter(Boolean).length).toBe(3)
 expect(controls.posts).toHaveLength(2)
 expect(controls.posts[1].version).toBe(2)
 expect(controls.posts[1].actions).toHaveLength(2)
 expect(controls.getState().seeds.daisy).toBe(0)
})
test('failed planting batches restore server state and never silently retry purchases',async({page})=>{
 const controls=await setup(page);controls.setFail();controls.setDelay(400)
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 2',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Chưa đủ DUA Coins.')
 await expect(page.locator('.garden-tile.is-planted')).toHaveCount(0)
 expect(controls.getState().seeds.daisy).toBe(3)
 expect(controls.posts).toHaveLength(1)
 controls.setFail(false)
 await page.getByRole('button',{name:'Gieo Cúc họa mi, 3 hạt',exact:true}).click()
 await expect.poll(()=>controls.getState().plots.filter(Boolean).length).toBe(1)
 expect(controls.getState().seeds.daisy).toBe(2)
})

for(const width of [1440,390])test(`valley leads have three growth stages and five distinct trees at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial(),now=Date.now()
 const leads=['fox','owl','bear','elephant','swan'],trees=['cherryBlossom','magnolia','wisteria','jacaranda','osmanthus']
 state.activeGarden='valley';state.coins=100000
 state.pets=leads.flatMap(species=>{
  const duration=catalog.animals.find(a=>a.id===species)!.durationSeconds*1000
  return [0,.65,1.1].map((age,index)=>({id:`lead-${species}-${index}`,species,bornAt:now-duration*age}))
 })
 state.plots=trees.map(flower=>({flower,growth:20}))
 controls.setState(state)
 await page.setViewportSize({width,height:1000})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/garden')
 await expect(page.locator('.garden-valley-world')).toBeVisible()
 await expect(page.locator('[data-anatomy=fitted-outfit],[data-anatomy=executive-outfit]')).toHaveCount(0)
 for(const species of leads){
  for(const stage of ['baby','growing','adult'])await expect(page.locator(`.roamer-${species} svg[data-stage=${stage}]`)).toHaveCount(1)
  const animal=page.locator(`.roamer-${species}`).first()
  await expect(animal).toHaveAttribute('data-ready','true')
  await expect(animal.locator('.garden-joint-socket')).toHaveCount(['owl','swan'].includes(species)?2:4)
 }
 for(const flower of trees)await expect(page.locator(`.garden-valley-tree[data-flower=${flower}][data-stage=bloom]`)).toHaveCount(1)
 await page.screenshot({path:`/tmp/dua-valley-leads-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Mở tiệm hạt và trang trí',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 for(const name of ['Cáo chiến lược','Cú thông thái','Gấu ấm áp','Voi vững vàng','Thiên nga thanh lịch'])await expect(page.getByRole('button',{name:`Mua ${name}`,exact:true})).toBeEnabled()
 for(const role of ['Lead · Chiến lược','Lead · Data','Lead · Nhân sự','Lead · Kỹ thuật','Lead · Sản phẩm'])await expect(page.locator('.garden-role-badge').filter({hasText:role})).toHaveCount(1)
 await page.getByRole('button',{name:'Hạt giống',exact:true}).click()
 for(const name of ['Anh đào hồng','Mộc lan trắng','Tử đằng tím','Phượng tím','Quế hoa vàng'])await expect(page.getByRole('button',{name:`Mua hạt ${name}`,exact:true})).toBeEnabled()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

for(const world of ['executive','heaven'])for(const width of [1440,390])test(`prestige ${world} has six exclusive species, growing artwork and moving joints at ${width}px`,async({page})=>{
 test.setTimeout(90000)
 const controls=await setup(page),state=initial(),animals=catalog.animals.filter(a=>a.garden===world),flowers=catalog.flowers.filter(f=>f.garden===world)
 state.activeGarden=world;state.coins=1000000;state.welcomeGift='cow'
 await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'})
 for(const [stage,age] of [['baby',.05],['growing',.65],['adult',1.1]] as const){
  const now=Date.now()
  state.pets=animals.map(a=>({id:'prestige-'+a.id,species:a.id,bornAt:now-a.durationSeconds*1000*age}))
  state.plots=flowers.map(f=>({flower:f.id,growth:Math.min(f.growth,Math.floor(f.growth*age))}))
  state.version++;controls.setState(state)
  await page.goto('/garden')
  await expect(page.locator('.garden-'+world+'-world')).toBeVisible()
  await expect(page.locator('.garden-roamer svg[data-stage='+stage+']')).toHaveCount(6)
  await expect(page.locator('[data-anatomy=fitted-outfit],[data-anatomy=executive-outfit]')).toHaveCount(0)
  await expect(page.locator('.garden-roamer[data-ready=true]')).toHaveCount(6)
  await expect(page.locator('.garden-tile .garden-prestige-plant')).toHaveCount(6)
  for(const animal of animals){
   const pet=page.locator('.roamer-'+animal.id)
   const rig=await pet.evaluate(async node=>{
    const tracks=node.getAnimations({subtree:true}),motion=tracks.find(a=>a.id==='garden-position')!,duration=Number(motion.effect!.getTiming().duration)
    const poses:string[][]=[]
    for(const phase of [.12,.31,.57,.81]){
     for(const track of tracks){track.pause();track.currentTime=duration*phase}
     await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
     poses.push(Array.from(node.querySelectorAll<SVGGElement>('.garden-joint-upper'),n=>n.style.transform))
    }
    return {travel:(motion.effect as KeyframeEffect).getKeyframes().length,joints:poses[0].length,bending:poses[0].some((p,i)=>poses.some(pose=>pose[i]!==p))}
   })
   expect(rig.travel).toBeGreaterThan(10);expect(rig.joints).toBeGreaterThanOrEqual(2);expect(rig.bending).toBe(true)
  }
  await page.screenshot({path:`/tmp/dua-${world}-${stage}-${width}.png`,fullPage:true})
 }
 await expect(page.getByRole('button',{name:'Thả cá vào hồ',exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Mở tiệm hạt và trang trí',exact:true}).click()
 await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await expect(page.locator('.garden-animal-catalog>article')).toHaveCount(6)
 for(const animal of animals)await expect(page.getByRole('button',{name:'Mua '+animal.name,exact:true})).toBeEnabled()
 await expect(page.getByRole('button',{name:'Mua Thỏ trắng',exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Hạt giống',exact:true}).click()
 await expect(page.locator('.garden-shop-item')).toHaveCount(6)
 for(const flower of flowers)await expect(page.getByRole('button',{name:'Mua hạt '+flower.name,exact:true})).toBeEnabled()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('four world cards show the correct predecessor for each unlock',async({page})=>{
 await setup(page);await page.goto('/garden')
 await page.getByRole('button',{name:'Chọn khu vườn',exact:true}).click()
 const cards=page.locator('.garden-world-selector article')
 await expect(cards).toHaveCount(4)
 await expect(cards.filter({has:page.getByRole('heading',{name:'Đỉnh cao C-level',exact:true})})).toContainText('Mở đủ đất Thung lũng hoa')
 await expect(cards.filter({has:page.getByRole('heading',{name:'Thiên đường hoàng kim',exact:true})})).toContainText('Mở đủ đất Đỉnh cao C-level')
 await expect(page.getByRole('button',{name:'Mua vườn · 45.000 DUA',exact:true})).toBeDisabled()
 await expect(page.getByRole('button',{name:'Mua vườn · 150.000 DUA',exact:true})).toBeDisabled()
})

for(const width of [1440,390])test(`buy several seeds in one request at ${width}px`,async({page})=>{
 const api=await setup(page);await page.setViewportSize({width,height:950})
 const state=api.getState();state.coins=200;api.setState(state)
 await page.goto('/garden')
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click()
 const card=page.locator('.garden-seed-shop-item').filter({has:page.getByRole('heading',{name:'Cúc họa mi',exact:true})})
 await card.getByRole('button',{name:'10 hạt',exact:true}).click()
 await expect(card.getByRole('spinbutton')).toHaveValue('10')
 const price=catalog.flowers.find(f=>f.id==='daisy')!.price
 await expect(card.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true})).toContainText(String(price*10))
 api.setDelay(300)
 await card.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true}).click()
 await expect(card.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true})).toBeDisabled()
 await expect.poll(()=>api.getState().seeds.daisy).toBe(state.seeds.daisy+10)
 expect(api.posts.filter(p=>p.type==='buy-seed')).toHaveLength(1)
 expect(api.posts.find(p=>p.type==='buy-seed')?.quantity).toBe(10)
 expect(api.getState().coins).toBe(200-price*10)
 await card.getByRole('spinbutton').fill('1001')
 await expect(card.getByRole('button',{name:'Mua hạt Cúc họa mi',exact:true})).toBeDisabled()
 await card.getByRole('button',{name:'Tối đa',exact:true}).click()
 await expect(card.getByRole('spinbutton')).toHaveValue(String(Math.min(1000,Math.floor(api.getState().coins/price))))
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/garden-bulk-${width}.png`})
})

for(const width of [1440,390])test(`harvest all ripe plants once with effects at ${width}px`,async({page})=>{
 const api=await setup(page);await page.setViewportSize({width,height:950})
 const state=api.getState(),a=catalog.flowers.find(f=>f.id==='daisy')!,b=catalog.flowers.find(f=>f.id==='rose')!
 state.plots=[{flower:a.id,growth:a.growth},{flower:'sunflower',growth:0},{flower:b.id,growth:b.growth}];const expectedCoins=state.coins+a.coins+b.coins-gardenBulkFee(a.coins+b.coins),expectedHarvested=state.harvested+2;api.setState(state)
 await page.goto('/garden')
 const all=page.getByRole('button',{name:'Thu hoạch tất cả',exact:true})
 await expect(all).toContainText('2 cây chín');api.setDelay(300)
 await all.click();expect(api.posts.filter(p=>p.type==='harvest-all')).toHaveLength(0);await expect(page.getByRole('dialog')).toContainText('Phí thao tác hàng loạt · 5%');await page.getByRole('button',{name:'Xác nhận thu hoạch 2 cây',exact:true}).click();await expect(page.getByRole('button',{name:'Đang xử lý…',exact:true})).toBeDisabled()
 await expect(page.locator('.garden-harvest-effect')).toHaveCount(2)
 expect(api.posts.filter(p=>p.type==='harvest-all')).toHaveLength(1)
 expect(api.getState().coins).toBe(expectedCoins)
 expect(api.getState().harvested).toBe(expectedHarvested)
 expect(api.getState().plots[1]?.flower).toBe('sunflower')
 await expect(page.getByRole('button',{name:/Chăm sóc ô đất 2: Hướng dương/})).toBeVisible()
 await page.screenshot({path:`/tmp/garden-harvest-all-${width}.png`})
 await expect(page.locator('.garden-harvest-effect')).toHaveCount(0)
 await expect(all).toBeDisabled();await expect(all).toContainText('0 cây chín')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('failed harvest shows no reward effects and leaves the plants intact',async({page})=>{
 const api=await setup(page),state=api.getState(),f=catalog.flowers[0]
 state.plots=[{flower:f.id,growth:f.growth},null,null];api.setState(state);api.setFail()
 await page.goto('/garden');await page.getByRole('button',{name:'Thu hoạch tất cả',exact:true}).click()
 await page.getByRole('button',{name:'Xác nhận thu hoạch 1 cây',exact:true}).click()
 await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible()
 await expect(page.locator('.garden-harvest-effect')).toHaveCount(0)
 expect(api.getState().plots[0]?.flower).toBe(f.id);expect(api.getState().coins).toBe(state.coins)
})
test('single plot harvest also shows the reward effect',async({page})=>{
 const api=await setup(page),state=api.getState(),f=catalog.flowers[0],expected=state.coins+f.coins
 state.plots=[{flower:f.id,growth:f.growth},null,null];api.setState(state)
 await page.goto('/garden')
 await page.getByRole('button',{name:/Chăm sóc ô đất 1:/}).click()
 await page.getByRole('button',{name:`Thu hoạch +${f.coins} DUA`,exact:true}).click()
 await expect(page.locator('.garden-harvest-effect')).toHaveCount(1)
 await expect(page.locator('.garden-harvest-coins')).toContainText(String(f.coins))
 expect(api.getState().coins).toBe(expected);expect(api.getState().plots[0]).toBeNull()
})

test('bulk pet sale confirms only mature pets and preserves babies',async({page})=>{
 const controls=await setup(page),state=initial(),species=catalog.animals.find(a=>a.id==='chicken')!,now=Date.now()
 state.welcomeGift='chicken';state.pets=[{id:'adult-a',species:'chicken',bornAt:now-species.durationSeconds*1000-1000},{id:'adult-b',species:'chicken',bornAt:now-species.durationSeconds*1000-1000},{id:'baby',species:'chicken',bornAt:now}];state.animals={chicken:3};controls.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click();await page.getByRole('button',{name:'Động vật',exact:true}).click()
 await page.getByRole('button',{name:'Bán tất cả thú cưng trưởng thành (2)',exact:true}).click();await expect(page.getByRole('group',{name:'Xác nhận bán thú cưng trưởng thành'})).toContainText('Thú cưng còn bé được giữ lại.');expect(controls.posts.filter(p=>p.type==='sell-all-animals')).toHaveLength(0)
 await page.getByRole('button',{name:'Hủy',exact:true}).click();expect(controls.getState().pets).toHaveLength(3)
 await page.getByRole('button',{name:'Bán tất cả thú cưng trưởng thành (2)',exact:true}).click();await page.getByRole('button',{name:'Xác nhận bán',exact:true}).click();await expect.poll(()=>controls.getState().pets?.length).toBe(1);expect(controls.getState().pets?.[0].id).toBe('baby');expect(controls.getState().coins).toBe(40+2*species.sellCoins)
 await expect(page.getByRole('dialog').locator('.garden-sale-effect .garden-harvest-coins')).toHaveText(`+${(2*species.sellCoins).toLocaleString('vi-VN')} DUA`)
 await expect(page.getByRole('dialog').locator('.garden-sale-effect .garden-harvest-coins')).toBeVisible()
 await expect(page.locator('.garden-sale-effect')).toHaveCount(0,{timeout:4000})
})
test('bulk harvest collects ripe plants and leaves growing plants in place',async({page})=>{
 const controls=await setup(page),state=initial(),flower=catalog.flowers.find(f=>f.id==='daisy')!
 state.welcomeGift='chicken';state.plots=[{flower:'daisy',growth:flower.growth},{flower:'sunflower',growth:0},null];controls.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Thu hoạch tất cả',exact:true}).click();await page.getByRole('button',{name:'Xác nhận thu hoạch 1 cây',exact:true}).click();await expect.poll(()=>controls.getState().harvested).toBe(1);expect(controls.getState().plots[0]).toBe(null);expect(controls.getState().plots[1]?.flower).toBe('sunflower');expect(controls.getState().coins).toBe(40+flower.coins-gardenBulkFee(flower.coins))
})

for(const [width,height] of [[1440,900],[390,844],[320,568]])test(`seed picker is compact with persistent close and shop controls at ${width}px`,async({page})=>{
 const controls=await setup(page),state=initial();state.coins=50000;controls.setState(state)
 await page.setViewportSize({width,height});await page.goto('/garden')
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 const dialog=page.getByRole('dialog'),options=dialog.locator('.garden-seed-options')
 await expect(dialog).toBeVisible()
 const size=await dialog.boundingBox();expect(size!.width).toBeLessThanOrEqual(560);expect(size!.height).toBeLessThanOrEqual(height-20)
 const columns=await options.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);expect(columns).toBe(width>540?3:2)
 await options.evaluate(el=>{el.scrollTop=el.scrollHeight})
 const close=dialog.getByRole('button',{name:'Đóng chọn hạt giống'}),shop=dialog.getByRole('button',{name:'Mở tiệm vườn'})
 await expect(close).toBeInViewport();await expect(shop).toBeInViewport()
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
 await dialog.screenshot({path:`/tmp/garden-seed-compact-${width}.png`})
 await close.click();await expect(dialog).not.toBeVisible()
 await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click()
 await page.getByRole('button',{name:'Gieo Cúc họa mi',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await expect.poll(()=>controls.posts.some(p=>p.type==='plant-batch'||p.type==='plant')).toBe(true)
})

for(const width of [1440,390,320])test(`bulk planting confirms fees and keeps tools aligned at ${width}px`,async({page})=>{
 const api=await setup(page);await page.setViewportSize({width,height:900});const state=initial();state.coins=100000;state.seeds.daisy=2;api.setState(state)
 await page.goto('/garden');const toolbox=page.getByRole('region',{name:'Thao tác làm vườn'});await expect(toolbox).toBeVisible()
 const tools=page.getByRole('group',{name:'Công cụ làm vườn'}).getByRole('button');const boxes=await tools.evaluateAll(nodes=>nodes.map(n=>{const b=n.getBoundingClientRect();return {top:b.top,height:b.height}}));expect(boxes[1].top).toBeGreaterThan(boxes[0].top+boxes[0].height);expect(boxes[2].top).toBeGreaterThan(boxes[1].top+boxes[1].height);expect(new Set(boxes.map(b=>Math.round(b.height))).size).toBe(1)
 const box=await toolbox.boundingBox();expect(box!.width).toBeLessThanOrEqual(100);expect(box!.x).toBeGreaterThan(width-150);expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width)
 await page.evaluate(()=>{const layer=document.createElement('div');layer.id='pet-layer-check';layer.className='garden-roaming-animals';Object.assign(layer.style,{position:'fixed',inset:'0',zIndex:'2',pointerEvents:'auto'});document.querySelector('.garden-reference-world')!.append(layer)})
 await tools.first().click();await expect(tools.first()).toHaveAttribute('aria-pressed','true');await page.evaluate(()=>document.querySelector('#pet-layer-check')!.remove())
 await page.screenshot({path:`/tmp/garden-toolbox-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Gieo tất cả',exact:true}).click();const dialog=page.getByRole('dialog');await expect(dialog).toContainText('Gieo 2/3 ô trống');const fee=gardenBulkFee(2*catalog.flowers.find(f=>f.id==='daisy')!.price);await expect(dialog).toContainText(`${formatDua(fee)} DUA`);expect(api.posts).toHaveLength(0)
 await dialog.getByRole('button',{name:'Để sau',exact:true}).click();expect(api.getState().seeds.daisy).toBe(2)
 await page.getByRole('button',{name:'Gieo tất cả',exact:true}).click();await page.screenshot({path:`/tmp/garden-bulk-confirm-${width}.png`});await page.getByRole('button',{name:'Xác nhận gieo 2 ô',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0)
 expect(api.posts.filter(p=>p.type==='plant-all')).toHaveLength(1);expect(api.getState().plots.filter(Boolean)).toHaveLength(2);expect(api.getState().coins).toBe(100000-fee);expect(api.getState().seeds.daisy).toBe(0)
})
test('bulk planting shows missing service funds without submitting',async({page})=>{
 const api=await setup(page),state=initial();state.coins=0;api.setState(state);await page.goto('/garden');await page.getByRole('button',{name:'Gieo tất cả',exact:true}).click();await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Bạn thiếu');await expect(page.getByRole('button',{name:'Xác nhận gieo 3 ô',exact:true})).toBeDisabled();expect(api.posts).toHaveLength(0)
})

test('repriced grape inventory, shop and existing plant show the same current payout',async({page})=>{
 const api=await setup(page),state=initial(),grape=catalog.flowers.find(f=>f.id==='royalGrape')!;state.returnPolicyVersion=2;state.activeGarden='valley';state.coins=1000000;state.seeds.royalGrape=2;state.legacySeeds={};state.legacySeedCoins={};state.plots=[null,{flower:'royalGrape',growth:grape.growth,harvestCoins:grape.coins},null];api.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click();let dialog=page.getByRole('dialog');const card=dialog.locator('.garden-seed-option').filter({has:page.getByRole('heading',{name:'Nho hoàng gia',exact:true})});await expect(card).toContainText(`Thu hoạch ${formatDua(grape.coins)} DUA`);await dialog.getByRole('button',{name:'Đóng chọn hạt giống'}).click()
 await page.getByRole('button',{name:'Mở cửa hàng khu vườn',exact:true}).click();dialog=page.getByRole('dialog');const shop=dialog.locator('.garden-seed-shop-item').filter({has:page.getByRole('heading',{name:'Nho hoàng gia',exact:true})});await expect(shop).toContainText(`thu ${formatDua(grape.coins)} DUA`);await dialog.getByRole('button',{name:'Đóng Tiệm hạt & đồ xinh',exact:true}).click()
 await page.getByRole('button',{name:/Chăm sóc ô đất 2: Nho hoàng gia/}).click();dialog=page.getByRole('dialog');await expect(dialog).toContainText(`Thu hoạch cây này: ${formatDua(grape.coins)} DUA`);await expect(dialog.getByRole('button',{name:`Thu hoạch +${formatDua(grape.coins)} DUA`,exact:true})).toBeVisible()
})
test('new grape seed picker matches shop payout without a second interest formula',async({page})=>{
 const api=await setup(page),state=initial(),grape=catalog.flowers.find(f=>f.id==='royalGrape')!;state.activeGarden='valley';state.coins=1000000;state.seeds.royalGrape=1;api.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:'Gieo hạt ở ô đất 1',exact:true}).click();const card=page.getByRole('dialog').locator('.garden-seed-option').filter({has:page.getByRole('heading',{name:'Nho hoàng gia',exact:true})});await expect(card).toContainText(`Thu hoạch ${formatDua(grape.coins)} DUA`)
})

test('care panel explains fixed time reductions on a long-growing crop',async({page})=>{
 const api=await setup(page),state=initial(),f=catalog.flowers.find(f=>f.id==='starlightRose')!,now=Date.now();state.activeGarden='heaven';state.water=10;state.fertilizer=10;state.plots=[{flower:f.id,growth:0,care:0,careSeconds:0,plantedAt:now,readyAt:now+f.durationSeconds*1000,harvestCoins:f.coins},null,null];api.setState(state)
 await page.goto('/garden');await page.getByRole('button',{name:/Chăm sóc ô đất 1: Hồng tinh tú/}).click();const dialog=page.getByRole('dialog');await expect(dialog.getByRole('button',{name:'Tưới nước ô 1',exact:true})).toContainText('−15 phút');await expect(dialog.getByRole('button',{name:'Bón phân ô 1',exact:true})).toContainText('−1 giờ');await expect(dialog).toContainText('Có thể thu hoạch sau khoảng');await page.screenshot({path:'/tmp/garden-fixed-care-panel.png'})
})

test('herd reuses parsed paths across frames without changing collision behavior',async({page})=>{
 await setup(page);await page.goto('/garden')
 const result=await page.evaluate(async()=>{
  const {createHerdSpacing}=await import('/src/gardenHerdSpacing.ts'),Native=window.DOMMatrixReadOnly;let parses=0
  window.DOMMatrixReadOnly=new Proxy(Native,{construct(target,args){parses++;return Reflect.construct(target,args)}})
  try{
   const herd=createHerdSpacing(),frames=Array.from({length:40},(_,i)=>({offset:i/39,transform:`translate(${100+Math.sin(i)*50}px,${200+Math.cos(i)*50}px)`}))
   for(let i=0;i<16;i++){const position={currentTime:3000+i*5,playState:'running',updatePlaybackRate:()=>{}};herd.add({node:document.createElement('span'),position:position as unknown as Animation,tracks:[position] as unknown as Animation[],frames,duration:10000,width:50,height:50,clear:()=>true},3000)}
   const initial=parses;for(let i=0;i<120;i++)herd.update(i*16.667)
   return {initial,additional:parses-initial}
  }finally{window.DOMMatrixReadOnly=Native}
 })
 expect(result.initial).toBe(40);expect(result.additional).toBe(0)
})

test('garden companion stays idle without per-frame DOM writes and still walks on command',async({page})=>{
 await setup(page)
 await page.route('**/api/shop',r=>r.fulfill({json:{products:[],orders:[],coins:40,companion:{species:'bear',name:'Bé thử',hidden:false,resting:false}}}))
 await page.goto('/garden');const buddy=page.locator('.garden-buddy');await expect(buddy).toHaveAttribute('data-x',/\d+/)
 const result=await buddy.evaluate(async node=>{let mutations=0;const observer=new MutationObserver(records=>{mutations+=records.length});observer.observe(node,{attributes:true,attributeFilter:['style','data-x','data-y']});await new Promise(resolve=>setTimeout(resolve,350));observer.disconnect();return mutations})
 expect(result).toBe(0)
 await page.getByRole('button',{name:/Dạo vườn/}).click();await page.getByRole('button',{name:'Đi phải',exact:true}).click()
 await expect(buddy).toHaveClass(/is-walking/)
 await page.getByRole('button',{name:/Chăm vườn/}).click();await expect(buddy).not.toHaveClass(/is-walking/)
})
