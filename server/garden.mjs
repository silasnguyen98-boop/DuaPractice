import {advanceGardenPlant,gardenCareSeconds} from './garden-growth.mjs'
import {gardenBulkQuote} from '../src/gardenBulk.mjs'
import {upgradeGardenReturns} from './garden-returns.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {lessonXP} from './experience.mjs'
import {createDailyMissionActivity} from './daily-mission-activity.mjs'
import {applyGardenProgression,gardenLevel,dayAt} from './garden-progression.mjs'
export const gardenCatalog=JSON.parse(readFileSync(new URL('../src/gardenCatalog.json',import.meta.url),'utf8'))
const lessonDuaRewards=JSON.parse(readFileSync(new URL('../src/lessonDuaRewards.json',import.meta.url),'utf8'))
const legacyPrices=JSON.parse(readFileSync(new URL('./garden-legacy-prices.json',import.meta.url),'utf8'))
export function initialGardenState(){return {returnPolicyVersion:2,economyVersion:2,legacySeeds:{},welcomeGift:'pending',water:4,fertilizer:1,coins:0,animals:{},seeds:Object.fromEntries(gardenCatalog.flowers.map(f=>[f.id,f.id==='daisy'?3:0])),plots:[null,null,null],decorations:[],unlocks:[],harvested:0,history:[],version:0}}

// A persistent event key makes external rewards safe to retry, even after Arena history expires.
export function creditGardenCoins(db,userId,{event,amount,label},now=Date.now()) {
 if(!Number.isSafeInteger(amount)||amount<=0||!['arena:','quiz:','attendance:'].some(prefix=>event.startsWith(prefix)))throw new Error('Invalid DUA reward')
 db.exec('SAVEPOINT garden_coin_credit')
 try {
  const claimed=db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) VALUES(?,?,?)').run(userId,event,now)
  if(!claimed.changes){db.exec('RELEASE garden_coin_credit');return false}
  const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId)
  const state=row?JSON.parse(row.state):initialGardenState()
  db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(userId,'opening',state.coins)
  db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(userId,event,amount,now)
  state.coins+=amount;state.version++
  state.history.unshift({event,label,at:now});state.history=state.history.slice(0,20)
  db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify(state))
  db.exec('RELEASE garden_coin_credit');return true
 }catch(error){db.exec('ROLLBACK TO garden_coin_credit');db.exec('RELEASE garden_coin_credit');throw error}
}

const gardenFields=['plots','pets','animals','decorations']
function saveGarden(state){
 state.gardenPlots??={}
 state.gardenPlots[state.activeGarden??'meadow']=Object.fromEntries(gardenFields.map(key=>[key,state[key]]))
}
function changeGarden(state,id){
 saveGarden(state)
 const target=state.gardenPlots[id]
 for(const key of gardenFields)state[key]=target[key]
 state.activeGarden=id
}
function allowedInGarden(item,state){const active=state.activeGarden??'meadow';return item?.gardens?item.gardens.includes(active):(item?.garden??'meadow')===active}

export function createGarden(db,catalog) {
 const dailyActivity=createDailyMissionActivity(db)
 const careActions=new Set(['plant','buy-and-plant','plant-all','plant-batch','water','fertilize','harvest','harvest-all'])
 const validLessons=new Map(Object.entries(catalog).map(([course,lessons])=>[course,new Set(lessons)]))
 db.exec(`CREATE TABLE IF NOT EXISTS gardens(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,state TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS garden_rewards(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,event TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,event));
 CREATE TABLE IF NOT EXISTS garden_study_days(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,seconds REAL NOT NULL DEFAULT 0,PRIMARY KEY(user_id,day));
 CREATE TABLE IF NOT EXISTS garden_study_presence(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,session TEXT NOT NULL,course TEXT NOT NULL,last_at INTEGER NOT NULL,active INTEGER NOT NULL);`)
 // Signed coin movements preserve earnings independently of later purchases.
 db.exec(`CREATE TABLE IF NOT EXISTS garden_coin_events(
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event TEXT NOT NULL,amount INTEGER NOT NULL,created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,event));
  CREATE INDEX IF NOT EXISTS garden_coin_events_time ON garden_coin_events(created_at,user_id);
  INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at)
   SELECT user_id,'opening',COALESCE(json_extract(state,'$.coins'),0),0 FROM gardens;`)

 db.exec(`CREATE TABLE IF NOT EXISTS garden_asset_sales(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),created_at INTEGER NOT NULL,type TEXT NOT NULL,items TEXT NOT NULL,gross INTEGER NOT NULL,fee INTEGER NOT NULL,net INTEGER NOT NULL);CREATE INDEX IF NOT EXISTS garden_asset_sales_user_time ON garden_asset_sales(user_id,created_at);`)
 function recordSale(userId,type,items,fee,now){
  const gross=items.reduce((sum,item)=>sum+item.coins,0)
  db.prepare('INSERT INTO garden_asset_sales VALUES(?,?,?,?,?,?,?,?)').run(randomUUID(),userId,now,type,JSON.stringify(items),gross,fee,gross-fee)
 }
 // Existing completions are recorded without a payout when this feature is installed.
 // Subsequent lesson claims are inserted in the same transaction as wallet/ledger updates.
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='lesson_dua_claims'").get()){
  db.exec('BEGIN IMMEDIATE')
  try{
   db.exec(`CREATE TABLE lesson_dua_claims(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,course TEXT NOT NULL,lesson TEXT NOT NULL,amount INTEGER NOT NULL,claimed_at INTEGER NOT NULL,PRIMARY KEY(user_id,course,lesson));
    INSERT INTO lesson_dua_claims(user_id,course,lesson,amount,claimed_at) SELECT user_id,course,lesson,0,0 FROM learning_progress WHERE completed=1;`)
   db.exec('COMMIT')
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 function transact(userId,operation,now=Date.now()) {
  db.exec('BEGIN IMMEDIATE')
  try {
   const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId)
   const state=row?JSON.parse(row.state):initialGardenState()
   // Wallet/study sync may create a garden before its owner ever opens the garden page.
   // Missing eligibility on an older record means the welcome gift is still unclaimed.
   state.welcomeGift??='pending'
   for(const flower of gardenCatalog.flowers)state.seeds[flower.id]??=0
   state.animals??={}
   // Existing animals begin their growth clock on their first visit after migration.
   if(!Array.isArray(state.pets))state.pets=gardenCatalog.animals.flatMap(animal=>Array.from({length:state.animals[animal.id]??0},()=>({id:randomUUID(),species:animal.id,bornAt:now})))
   // The individual pets are the inventory; counts are only a derived summary.
   state.animals=Object.fromEntries(gardenCatalog.animals.flatMap(animal=>{
    const count=state.pets.filter(pet=>pet.species===animal.id).length
    return count?[[animal.id,count]]:[]
   }))
   if(state.economyVersion!==2){
    state.legacySeeds=Object.fromEntries(Object.entries(state.seeds).filter(([,n])=>n>0))
    for(const area of [state,...Object.values(state.gardenPlots??{})]){
     for(const plant of area.plots??[])if(plant)plant.harvestCoins??=legacyPrices.flowers[plant.flower]
     for(const pet of area.pets??[])pet.sellCoins??=legacyPrices.animals[pet.species]
     if(!Array.isArray(area.pets))area.pets=Object.entries(area.animals??{}).flatMap(([species,n])=>Array.from({length:n},()=>({id:randomUUID(),species,bornAt:now,sellCoins:legacyPrices.animals[species]})))
    }
    state.legacySeedCoins=legacyPrices.flowers
    state.economyVersion=2
   }
   state.legacySeeds??={}
   upgradeGardenReturns(state,gardenCatalog)
   const beforeCoins=state.coins
   db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(userId,'opening',beforeCoins)
   state.activeGarden??='meadow'
   const earnedEvents=new Set(db.prepare('SELECT event FROM garden_rewards WHERE user_id=?').all(userId).map(row=>row.event))
   const result=operation(state,earnedEvents)
   saveGarden(state)
   state.xp=db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1').all(userId).filter(p=>validLessons.get(p.course)?.has(p.lesson)).reduce((sum,p)=>sum+lessonXP(p.course),0)
   gardenLevel(state)
   for(let level=2;level<=state.level;level++){
    if(earnedEvents.has(`level:${level}`))continue
    if(!db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) VALUES(?,?,?)').run(userId,`level:${level}`,now).changes)continue
    state.water+=2;state.seeds.sunflower++
    state.history.unshift({event:`level:${level}`,label:`Lên cấp ${level} · +2 nước, +1 hạt hướng dương`,at:now});state.history=state.history.slice(0,20)
   }
   const coinChange=state.coins-beforeCoins
   if(coinChange)db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(userId,randomUUID(),coinChange,now)
   const changed=!row || JSON.stringify(state)!==row.state
   if(changed)state.version++
   if(changed)db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify(state))
   db.exec('COMMIT')
   return result??{...state,serverTime:now}
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 function advance(state,now){
  for(const plant of state.plots){
   if(!plant)continue
   const flower=gardenCatalog.flowers.find(f=>f.id===plant.flower)
   advanceGardenPlant(plant,flower,now)
  }
 }
 function sync(userId,now=Date.now()) {
  return transact(userId,(state,earnedEvents)=>{
   const grantReward=db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) VALUES(?,?,?)')
   const reward=(event,label,apply)=>{
    if(earnedEvents.has(event)||!grantReward.run(userId,event,now).changes)return
    earnedEvents.add(event)
    apply();state.history.unshift({event,label,at:now});state.history=state.history.slice(0,20)
   }
   const days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? ORDER BY day').all(userId)
   // Only today's login grants a seed; lesson rewards also recognize existing progress once.
   if(days.some(({day})=>day===dayAt(now)))reward(`login:${dayAt(now)}`,'Điểm danh hôm nay · +1 hạt cúc',()=>state.seeds.daisy++)
   let run=0,longest=0,previous=null
   for(const {day} of days){run=previous&&Date.parse(day)-Date.parse(previous)===86400000?run+1:1;longest=Math.max(longest,run);previous=day}
   if(longest>=7)reward('streak:7','Chuỗi 7 ngày · chậu gốm đặc biệt',()=>{if(!state.decorations.includes('pot'))state.decorations.push('pot')})
   const entries=db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1').all(userId).filter(p=>validLessons.get(p.course)?.has(p.lesson))
   const completed=new Set(entries.map(p=>`${p.course}:${p.lesson}`))
   const eligible=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId)
   const claimLesson=db.prepare('INSERT OR IGNORE INTO lesson_dua_claims(user_id,course,lesson,amount,claimed_at) VALUES(?,?,?,?,?)')
   for(const p of entries){
    const amount=p.course.startsWith('theory/')?lessonDuaRewards.theory:p.course.startsWith('practice/')?lessonDuaRewards.practice:0
    if(amount&&eligible&&!eligible.disabled&&eligible.role!=='admin'&&claimLesson.run(userId,p.course,p.lesson,amount,now).changes){
     reward(`lesson-dua:${p.course}:${p.lesson}`,`Hoàn thành bài mới · +${formatDua(amount)} DUA`,()=>state.coins+=amount)
    }
    reward(`lesson:${p.course}:${p.lesson}`,'Hoàn thành bài học · +2 nước',()=>state.water+=2)
    if(p.course.startsWith('practice/'))reward(`exercise:${p.course}:${p.lesson}`,'Vượt qua bài thực hành · +1 phân bón',()=>state.fertilizer++)
   }
   for(const [course,lessons] of Object.entries(catalog))if(lessons.length && lessons.every(lesson=>completed.has(`${course}:${lesson}`)))reward(`course:${course}`,'Hoàn thành lớp · mở khóa lan ánh trăng và +1 hạt',()=>{if(!state.unlocks.includes('orchid'))state.unlocks.push('orchid');state.seeds.orchid++})
   applyGardenProgression(db,userId,state,entries,now,reward,longest)
   advance(state,now)
  },now)
 }
 function plantSeed(state,body,now){
  if(!Number.isInteger(body.plot)||body.plot<0||body.plot>=state.plots.length)throw new Error('Ô đất không hợp lệ.')
  const plant=state.plots[body.plot],flower=gardenCatalog.flowers.find(item=>item.id===body.flower)
     if(plant)throw new Error('Ô đất đã có cây.')
     if(!flower || !allowedInGarden(flower,state) || (flower.rare&&!state.unlocks.includes(flower.id)))throw new Error('Loài hoa chưa được mở khóa.')
     if(body.type==='buy-and-plant'&&!(state.seeds[flower.id]>0)){
      if(state.coins<flower.price)throw new Error('Chưa đủ DUA Coins.')
      state.coins-=flower.price;state.seeds[flower.id]=1
     }
     if(!(state.seeds[flower.id]>0))throw new Error('Bạn đã hết hạt giống này.')
     const legacy=(state.legacySeeds[flower.id]??0)>0
     if(legacy)state.legacySeeds[flower.id]--
     state.seeds[flower.id]--;state.plots[body.plot]={harvestCoins:legacy?(state.legacySeedCoins?.[flower.id]??legacyPrices.flowers[flower.id]):flower.coins,flower:flower.id,growth:0,care:0,careSeconds:0,plantedAt:now,readyAt:now+flower.durationSeconds*1000}
 }
 function action(userId,body,now=Date.now()) {
  if(!body || typeof body!=='object')throw new Error('Thao tác không hợp lệ.')
  return transact(userId,state=>{
   if(!Number.isSafeInteger(body.version)||body.version!==state.version)throw new Error('Khu vườn đã thay đổi. Hãy thử lại với dữ liệu mới nhất.')
   const spending=['buy-and-plant','buy-seed','expand','buy-animal','buy-decoration','buy-garden','plant-all'].includes(body.type)||(body.type==='plant-batch'&&Array.isArray(body.actions)&&body.actions.some(item=>item?.type==='buy-and-plant'))
   if(spending&&body.catalogVersion!==gardenCatalog.settings.economyVersion)throw new Error('Bảng giá vườn đã thay đổi. Hãy tải lại trang trước khi mua.')
   advance(state,now)
   const flower=gardenCatalog.flowers.find(f=>f.id===body.flower)
   if(body.type==='plant-all'||body.type==='harvest-all'){
    const quote=gardenBulkQuote(state,gardenCatalog,body.type,body.flower,now)
    if(!quote.count)throw Error(body.type==='plant-all'?'Không có ô trống hoặc hạt giống phù hợp để gieo.':'Chưa có cây chín để thu hoạch.')
    if(!body.bulkQuote||['count','value','fee'].some(key=>body.bulkQuote[key]!==quote[key]))throw Error('Số lượng hoặc phí đã thay đổi. Hãy xem lại và xác nhận thao tác.')
    if(body.type==='plant-all'){
     if(state.coins<quote.fee)throw Error('Chưa đủ DUA để trả phí gieo tất cả.')
     for(const plot of quote.plots)plantSeed(state,{type:'plant',plot,flower:body.flower},now)
     state.coins-=quote.fee
    }else{
     recordSale(userId,body.type,quote.plots.map(plot=>({kind:'plant',species:state.plots[plot].flower,plot,plantedAt:state.plots[plot].plantedAt,coins:state.plots[plot].harvestCoins??gardenCatalog.flowers.find(f=>f.id===state.plots[plot].flower).coins})),quote.fee,now)
     for(const plot of quote.plots){state.plots[plot]=null;state.harvested++}
     state.coins+=quote.value-quote.fee
    }
    state.history.unshift({event:`bulk:${state.version+1}`,label:`${body.type==='plant-all'?'Gieo':'Thu hoạch'} ${quote.count} cây · Phí ${formatDua(quote.fee)} DUA`,at:now});state.history=state.history.slice(0,20)
   }else if(body.type==='plant-batch'){
    if(!Array.isArray(body.actions)||!body.actions.length||body.actions.length>Math.min(state.plots.length,128))throw new Error('Lượt gieo không hợp lệ.')
    const plots=new Set()
    for(const item of body.actions){
     if(!item||!['plant','buy-and-plant'].includes(item.type)||plots.has(item.plot))throw new Error('Lượt gieo không hợp lệ.')
     plots.add(item.plot);plantSeed(state,item,now)
    }
   }else if(body.type==='claim-welcome-gift'){
    if(state.welcomeGift!=='pending')throw new Error('Bạn đã nhận quà chào mừng rồi.')
    if(!['cow','snake'].includes(body.animal))throw new Error('Hãy chọn một chú bò hoặc một chú rắn nhé.')
    if(state.activeGarden!=='meadow')changeGarden(state,'meadow')
    if(state.pets.length>=gardenCatalog.settings.maxAnimals)throw new Error('Vườn đã đầy. Hãy dành một chỗ cho bạn mới nhé.')
    const animal=gardenCatalog.animals.find(item=>item.id===body.animal)
    state.pets.push({id:randomUUID(),species:animal.id,bornAt:now,basisPrice:animal.price,sellCoins:animal.sellCoins})
    state.animals[animal.id]=(state.animals[animal.id]??0)+1
    state.welcomeGift=animal.id
    state.history.unshift({event:'welcome-gift',label:`Quà chào mừng · +1 ${animal.name}`,at:now});state.history=state.history.slice(0,20)
   }else if(body.type==='buy-garden'){
    const target=gardenCatalog.gardens.find(item=>item.id===body.garden)
    if(!target||target.id==='meadow')throw new Error('Khu vườn không hợp lệ.')
    if(state.gardenPlots?.[target.id])throw new Error('Bạn đã sở hữu khu vườn này.')
    const previousId=target.previousGarden||'meadow',previous=state.activeGarden===previousId?state:state.gardenPlots?.[previousId]
    const previousName=gardenCatalog.gardens.find(world=>world.id===previousId)?.name||'Đồng cỏ'
    if(!previous||previous.plots.length<gardenCatalog.settings.maxPlots)throw new Error('Mở đủ ô đất ở '+previousName+' trước khi mua vườn mới.')
    if(state.coins<target.price)throw new Error('Chưa đủ DUA Coins để mua vườn mới.')
    state.coins-=target.price
    state.gardenPlots??={}
    state.gardenPlots[target.id]={plots:[null,null,null],pets:[],animals:{},decorations:[]}
    changeGarden(state,target.id)
    state.history.unshift({event:`garden:${target.id}`,label:`Mở khu vườn ${target.name}`,at:now});state.history=state.history.slice(0,20)
   }else if(body.type==='switch-garden'){
    if(!gardenCatalog.gardens.some(item=>item.id===body.garden)||!state.gardenPlots?.[body.garden])throw new Error('Bạn chưa sở hữu khu vườn này.')
    changeGarden(state,body.garden);advance(state,now)
   }else if(['plant','buy-and-plant','water','fertilize','harvest'].includes(body.type)) {
    if(!Number.isInteger(body.plot)||body.plot<0||body.plot>=state.plots.length)throw new Error('Ô đất không hợp lệ.')
    const plant=state.plots[body.plot]
    if(body.type==='plant'||body.type==='buy-and-plant'){
     plantSeed(state,body,now)
    }else{
     if(!plant)throw new Error('Hãy gieo hạt trước nhé.')
     const species=gardenCatalog.flowers.find(f=>f.id===plant.flower)
     if(body.type==='harvest'){
      if(plant.growth<species.growth)throw new Error(species.kind==='crop'?'Cây chưa sẵn sàng để thu hoạch.':'Hoa chưa nở để thu hoạch.')
      recordSale(userId,'harvest',[{kind:'plant',species:species.id,plot:body.plot,plantedAt:plant.plantedAt,coins:plant.harvestCoins??species.coins}],0,now)
      state.coins+=plant.harvestCoins??species.coins;state.harvested++;state.plots[body.plot]=null
     }else{
      if(plant.growth>=species.growth)throw new Error('Hoa đã nở. Bạn có thể thu hoạch!')
      const resource=body.type==='water'?'water':'fertilizer'
      if(state[resource]<1)throw new Error(body.type==='water'?'Hết nước rồi. Hoàn thành bài học để nhận thêm nhé.':'Hết phân bón. Làm đúng bài thực hành để nhận thêm nhé.')
      state[resource]--;plant.careSeconds=Math.min(species.durationSeconds,(plant.careSeconds??0)+gardenCareSeconds[body.type]);advance(state,now)
     }
    }
   }else if(body.type==='buy-seed'){
    if(!flower || !allowedInGarden(flower,state) || (flower.rare&&!state.unlocks.includes(flower.id)))throw new Error('Loài hoa chưa được mở khóa.')
    const quantity=body.quantity===undefined?1:body.quantity
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000)throw new Error('Số lượng phải là số nguyên từ 1 đến 1000 hạt.')
    const total=flower.price*quantity
    if(!Number.isSafeInteger(total)||!Number.isSafeInteger(state.seeds[flower.id]+quantity))throw new Error('Số lượng hạt không hợp lệ.')
    if(state.coins<total)throw new Error('Chưa đủ DUA Coins.')
    state.coins-=total;state.seeds[flower.id]+=quantity
   }else if(body.type==='expand'){
    if(state.plots.length>=gardenCatalog.settings.maxPlots)throw new Error(`Khu vườn đã có đủ ${gardenCatalog.settings.maxPlots} ô đất.`)
    const pricing=gardenCatalog.settings.plotPrices.find(p=>p.garden===(state.activeGarden??'meadow'))??gardenCatalog.settings.plotPrices[0]
    const cost=pricing.base+(state.plots.length-3)*pricing.step
    if(state.coins<cost)throw new Error('Chưa đủ DUA Coins để mở đất.')
    state.coins-=cost;state.plots.push(null)
   }else if(body.type==='buy-animal'){
    const animal=gardenCatalog.animals.find(item=>item.id===body.animal)
    if(!animal||!allowedInGarden(animal,state))throw new Error('Động vật không hợp lệ.')
    if(Object.values(state.animals).reduce((sum,count)=>sum+count,0)>=gardenCatalog.settings.maxAnimals)throw new Error(`Khu vườn đã có đủ ${gardenCatalog.settings.maxAnimals} động vật.`)
    if(state.coins<animal.price)throw new Error('Chưa đủ DUA Coins để đón bạn mới.')
    state.coins-=animal.price;state.animals[animal.id]=(state.animals[animal.id]??0)+1
    state.pets.push({id:randomUUID(),species:animal.id,bornAt:now,basisPrice:animal.price,sellCoins:animal.sellCoins})
   }else if(body.type==='sell-all-animals'){
    if(!Array.isArray(body.pets)||body.pets.length<1||body.pets.length>gardenCatalog.settings.maxAnimals||body.pets.some(id=>typeof id!=='string')||new Set(body.pets).size!==body.pets.length)throw new Error('Danh sách vật nuôi cần bán không hợp lệ.')
    const selected=body.pets.map(id=>{
     const pet=state.pets.find(item=>item.id===id),animal=gardenCatalog.animals.find(item=>item.id===pet?.species)
     if(!pet||!animal)throw new Error('Không tìm thấy vật nuôi trong vườn.')
     if(now<pet.bornAt+animal.durationSeconds*1000)throw new Error('Vật nuôi chưa trưởng thành để bán.')
     return {pet,animal}
    })
    const total=selected.reduce((sum,item)=>sum+(item.pet.sellCoins??item.animal.sellCoins),0),ids=new Set(body.pets)
    recordSale(userId,body.type,selected.map(({pet,animal})=>({kind:'animal',species:animal.id,pet:pet.id,coins:pet.sellCoins??animal.sellCoins})),0,now)
    state.coins+=total
    for(const {pet} of selected)state.animals[pet.species]--
    state.pets=state.pets.filter(pet=>!ids.has(pet.id))
    state.history.unshift({event:`sell-all-animals:${now}`,label:`Bán ${selected.length} vật nuôi trưởng thành · +${formatDua(total)} DUA`,at:now});state.history=state.history.slice(0,20)
   }else if(body.type==='sell-animal'){
    const index=state.pets.findIndex(pet=>pet.id===body.pet)
    if(index<0)throw new Error('Không tìm thấy vật nuôi trong vườn.')
    const pet=state.pets[index],animal=gardenCatalog.animals.find(item=>item.id===pet.species)
    if(now<pet.bornAt+animal.durationSeconds*1000)throw new Error('Vật nuôi chưa trưởng thành để bán.')
    const sale=pet.sellCoins??animal.sellCoins
    recordSale(userId,body.type,[{kind:'animal',species:animal.id,pet:pet.id,coins:sale}],0,now)
    state.coins+=sale;state.animals[pet.species]--;state.pets.splice(index,1)
    state.history.unshift({event:`sell-animal:${pet.id}`,label:`Bán ${animal.name} trưởng thành · +${formatDua(sale)} DUA`,at:now});state.history=state.history.slice(0,20)
   }else if(body.type==='buy-decoration'){
    const decoration=gardenCatalog.decorations.find(d=>d.id===body.decoration)
    if(!decoration||decoration.rewardOnly||state.decorations.includes(decoration.id))throw new Error('Vật phẩm không hợp lệ hoặc đã sở hữu.')
    if(state.coins<decoration.price)throw new Error('Chưa đủ DUA Coins.')
    state.coins-=decoration.price;state.decorations.push(decoration.id)
   }else throw new Error('Thao tác không hợp lệ.')
   if(careActions.has(body.type))dailyActivity.record(userId,'garden',now)
  },now)
 }
 function study(userId,body,now=Date.now()) {
  if(!body || typeof body.course!=='string' || !catalog[body.course]?.length || typeof body.active!=='boolean' || (body.session!==undefined && (typeof body.session!=='string'||body.session.length>64)))throw new Error('Phiên học không hợp lệ.')
  const today=dayAt(now)
  let session=body.session
  const current=db.prepare('SELECT session FROM garden_study_presence WHERE user_id=?').get(userId)
  if((body.session && current && current.session!==body.session) || (!body.session && !body.active))return {session:null,garden:sync(userId,now),rewards:[]}
  const before=new Set(db.prepare('SELECT event FROM garden_rewards WHERE user_id=?').all(userId).map(row=>row.event))
  db.exec('BEGIN IMMEDIATE')
  try{
   const previous=db.prepare('SELECT * FROM garden_study_presence WHERE user_id=?').get(userId)
   const same=previous && previous.session===session && previous.course===body.course
   const elapsed=previous?now-previous.last_at:0
   if(same && elapsed>=0 && elapsed<=45000 && previous.active && body.active){
    // Credit only real server elapsed time in the current Vietnam day, at most 30s per heartbeat.
    const midnight=Date.parse(`${today}T00:00:00+07:00`)
    const seconds=Math.min(elapsed,30000,Math.max(0,now-midnight))/1000
    db.prepare('INSERT INTO garden_study_days(user_id,day,seconds) VALUES(?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET seconds=seconds+excluded.seconds').run(userId,today,seconds)
   }
   if(!same)session=randomUUID()
   db.prepare('INSERT INTO garden_study_presence(user_id,session,course,last_at,active) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET session=excluded.session,course=excluded.course,last_at=MAX(last_at,excluded.last_at),active=excluded.active').run(userId,session,body.course,now,body.active?1:0)
   db.exec('COMMIT')
  }catch(error){db.exec('ROLLBACK');throw error}
  const garden=sync(userId,now)
  const rewards=garden.history.filter(item=>!before.has(item.event)&&(item.event.startsWith('study:')||item.event.startsWith('mission:')))
  return {session,garden,rewards}
 }
 function visit(userId,now=Date.now()){
  const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId)
  const state=row?JSON.parse(row.state):initialGardenState()
  advance(state,now)
  // Viewing a garden never grants rewards or changes the owner's state.
  return {activeGarden:state.activeGarden??'meadow',serverTime:now,plots:state.plots,decorations:state.decorations,animals:state.animals??{},pets:state.pets??[],water:0,fertilizer:0,coins:0,seeds:{},unlocks:[],harvested:0,history:[],version:state.version}
 }
 return {sync,action,study,visit}
}
