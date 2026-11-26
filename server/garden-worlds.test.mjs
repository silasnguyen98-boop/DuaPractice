import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'

test('new gardens require full meadow, charge once and preserve each garden across visits',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'worlds',email:'worlds@test.local',email_verified:true},60000).user
  let state=store.garden(user.id),now=Date.now()
  const api=createGarden(store.db,{})
  const persist=()=>store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const act=body=>state=api.action(user.id,{...body,catalogVersion:2,version:state.version},now)
  state.coins=500000000;persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Mở đủ/)
  assert.throws(()=>act({type:'switch-garden',garden:'valley'}),/chưa sở hữu/)
  assert.throws(()=>act({type:'buy-seed',flower:'rubyRose'}),/chưa được mở khóa/)
  assert.throws(()=>act({type:'buy-animal',animal:'deer'}),/không hợp lệ/)
  state.plots=Array.from({length:39},()=>null);persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Mở đủ/)
  state.plots=Array.from({length:40},()=>null);state.coins=100;persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Chưa đủ/)
  state.coins=500000000;persist()
  act({type:'plant',flower:'daisy',plot:0})
  act({type:'buy-animal',animal:'cow'})
  act({type:'buy-decoration',decoration:'fence'})
  const meadowPet=state.pets[0].id,coins=state.coins,oldVersion=state.version
  act({type:'buy-garden',garden:'valley'})
  assert.equal(state.activeGarden,'valley');assert.equal(state.coins,coins-gardenCatalog.gardens.find(g=>g.id==='valley').price)
  assert.equal(state.plots.length,3);assert.deepEqual(state.pets,[]);assert.deepEqual(state.decorations,[])
  assert.throws(()=>api.action(user.id,{type:'expand',catalogVersion:2,version:oldVersion},now),/đã thay đổi/)
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/đã sở hữu/)
  assert.throws(()=>act({type:'buy-seed',flower:'daisy'}),/chưa được mở khóa/)
  assert.throws(()=>act({type:'plant',flower:'daisy',plot:0}),/chưa được mở khóa/)
  act({type:'buy-seed',flower:'rubyRose'});act({type:'plant',flower:'rubyRose',plot:0})
  act({type:'buy-animal',animal:'deer'});act({type:'buy-decoration',decoration:'pot'})
  const deer=state.pets[0].id
  act({type:'switch-garden',garden:'meadow'})
  assert.equal(state.plots.length,40);assert.equal(state.plots[0].flower,'daisy')
  assert.equal(state.pets[0].id,meadowPet);assert.deepEqual(state.decorations,['fence'])
  assert.throws(()=>act({type:'sell-animal',pet:deer}),/Không tìm thấy/)
  now+=86400000
  state=api.sync(user.id,now)
  act({type:'switch-garden',garden:'valley'})
  assert.equal(state.plots[0].growth,gardenCatalog.flowers.find(f=>f.id==='rubyRose').growth)
  assert.deepEqual(state.decorations,['pot']);assert.equal(state.pets[0].id,deer)
  act({type:'harvest',plot:0});act({type:'sell-animal',pet:deer})
  assert.equal(state.plots[0],null);assert.equal(state.pets.length,0)
  const saved=JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state)
  assert.equal(saved.activeGarden,'valley');assert.equal(saved.gardenPlots.meadow.pets[0].id,meadowPet)
 }finally{store.close()}
})

test('valley boutique keeps its own plants and leads, lotus and koi, with separate inventories',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'valley-diversity',email:'valley-diversity@test.local',email_verified:true},60000).user
  let state=store.garden(user.id),now=Date.now()
  state.coins=500000000;state.plots=Array.from({length:40},()=>null)
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const api=createGarden(store.db,{}),act=body=>state=api.action(user.id,{...body,catalogVersion:2,version:state.version},now)
  act({type:'buy-garden',garden:'valley'})
  const supported=item=>item.gardens?.includes('valley')||item.garden==='valley'
  assert.equal(gardenCatalog.flowers.filter(supported).length,8)
  assert.equal(gardenCatalog.animals.filter(supported).length,8)
  const flowers=['rubyRose','royalGrape','lotus','cherryBlossom','magnolia','wisteria','jacaranda','osmanthus']
  for(const flower of flowers)act({type:'buy-seed',flower})
  act({type:'plant',flower:'lotus',plot:0})
  for(const animal of ['peacock','deer','fox','owl','bear','elephant','swan','koi'])act({type:'buy-animal',animal})
  assert.equal(state.pets.length,8)
  assert.equal(state.plots[0].flower,'lotus')
  const fish=state.pets.find(p=>p.species==='koi')
  act({type:'switch-garden',garden:'meadow'})
  assert.equal(state.pets.length,0)
  assert.equal(state.plots[0],null)
  assert.throws(()=>act({type:'sell-animal',pet:fish.id}),/Không tìm thấy/)
  act({type:'switch-garden',garden:'valley'})
  assert.equal(state.pets.length,8)
  now+=86400000;state=api.sync(user.id,now)
  act({type:'sell-animal',pet:fish.id})
  assert.equal(state.pets.length,7)
  assert.ok(!state.pets.some(p=>p.id===fish.id))
 }finally{store.close()}
})

test('five valley leads and five trees keep premium prices, timed growth and world isolation',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'valley-leads',email:'leads@example.test',email_verified:true},60000).user
  let state=store.garden(user.id),now=Date.now()
  state.coins=500000000;state.plots=Array.from({length:40},()=>null)
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const api=createGarden(store.db,{}),act=body=>state=api.action(user.id,{...body,catalogVersion:2,version:state.version},now)
  const leads=['fox','owl','bear','elephant','swan'],trees=['cherryBlossom','magnolia','wisteria','jacaranda','osmanthus']
  for(const animal of leads)assert.throws(()=>act({type:'buy-animal',animal}),/không hợp lệ/)
  for(const flower of trees)assert.throws(()=>act({type:'buy-seed',flower}),/chưa được mở khóa/)
  act({type:'buy-garden',garden:'valley'})
  for(const id of leads){
   const species=gardenCatalog.animals.find(item=>item.id===id),before=state.coins
   assert.ok(species.price>1200);assert.ok(species.durationSeconds>86400)
   act({type:'buy-animal',animal:id})
   assert.equal(state.coins,before-species.price)
   const pet=state.pets.at(-1)
   assert.throws(()=>act({type:'sell-animal',pet:pet.id}),/chưa trưởng thành/)
  }
  now+=96*3600000;state=api.sync(user.id,now)
  for(const pet of [...state.pets]){
   const before=state.coins,species=gardenCatalog.animals.find(item=>item.id===pet.species)
   act({type:'sell-animal',pet:pet.id});assert.equal(state.coins,before+species.sellCoins)
  }
  for(const id of trees){
   const species=gardenCatalog.flowers.find(item=>item.id===id),before=state.coins
   assert.ok(species.price>400);assert.ok(species.durationSeconds>57600)
   act({type:'buy-seed',flower:id});act({type:'plant',flower:id,plot:0})
   assert.equal(state.coins,before-species.price)
   assert.throws(()=>act({type:'harvest',plot:0}),/chưa nở/)
   now+=species.durationSeconds*500;state=api.sync(user.id,now)
   assert.ok(state.plots[0].growth>0&&state.plots[0].growth<species.growth)
   now+=species.durationSeconds*500;state=api.sync(user.id,now)
   assert.equal(state.plots[0].growth,species.growth)
   const coins=state.coins;act({type:'harvest',plot:0});assert.equal(state.coins,coins+species.coins)
  }
 }finally{store.close()}
})

test('retired shared valley species cannot be bought but owned plants and pets still mature and sell',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'legacy-valley',email:'legacy@example.test',email_verified:true},60000).user
  let now=Date.now(),state=store.garden(user.id)
  state.coins=500000000;state.plots=Array.from({length:40},()=>null)
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const api=createGarden(store.db,{}),act=body=>state=api.action(user.id,{...body,catalogVersion:2,version:state.version},now)
  act({type:'buy-garden',garden:'valley'})
  // Model inventory purchased while these species were available in the valley.
  state.pets=[{id:'old-rabbit',species:'rabbit',bornAt:now}]
  state.plots[0]={flower:'hydrangea',growth:0,care:0,plantedAt:now}
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  state=api.sync(user.id,now)
  assert.equal(state.pets[0].species,'rabbit')
  for(const animal of ['rabbit','duck','goldfish','pig','sheep','cat','snake'])assert.throws(()=>act({type:'buy-animal',animal}),/không hợp lệ/)
  for(const flower of ['tulip','lavender','hydrangea','peony','watermelon','pineapple','coconut'])assert.throws(()=>act({type:'buy-seed',flower}),/chưa được mở khóa/)
  now+=86400000;state=api.sync(user.id,now)
  const before=state.coins
  act({type:'sell-animal',pet:'old-rabbit'});act({type:'harvest',plot:0})
  assert.equal(state.coins,before+gardenCatalog.animals.find(a=>a.id==='rabbit').sellCoins+gardenCatalog.flowers.find(f=>f.id==='hydrangea').coins)
  act({type:'switch-garden',garden:'meadow'})
  act({type:'buy-animal',animal:'rabbit'});act({type:'buy-seed',flower:'hydrangea'})
  assert.equal(state.pets[0].species,'rabbit')
 }finally{store.close()}
})

test('Pine hill and cloud garden unlock in sequence, have six exclusive species each and preserve timed inventories',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'prestige-worlds',email:'prestige@example.test',email_verified:true},60000).user
  let state=store.garden(user.id),now=Date.now()
  state.coins=500000000;state.plots=Array.from({length:40},()=>null)
  const persist=()=>store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  persist()
  const api=createGarden(store.db,{}),act=body=>state=api.action(user.id,{...body,catalogVersion:2,version:state.version},now)
  assert.throws(()=>act({type:'buy-garden',garden:'executive'}),/Thung lũng hoa/)
  assert.throws(()=>act({type:'buy-garden',garden:'heaven'}),/Đồi thông/)
  act({type:'buy-garden',garden:'valley'})
  assert.throws(()=>act({type:'buy-garden',garden:'executive'}),/Thung lũng hoa/)
  state.plots=Array.from({length:40},()=>null);persist()
  act({type:'buy-garden',garden:'executive'})
  const executiveCoins=state.coins
  assert.throws(()=>act({type:'buy-garden',garden:'executive'}),/đã sở hữu/)
  assert.equal(api.sync(user.id,now).coins,executiveCoins)
  for(const world of ['executive','heaven']){
   if(world==='heaven'){state.plots=Array.from({length:40},()=>null);persist();act({type:'buy-garden',garden:'heaven'})}
   const animals=gardenCatalog.animals.filter(a=>a.garden===world),flowers=gardenCatalog.flowers.filter(f=>f.garden===world)
   assert.equal(animals.length,6);assert.equal(flowers.length,6)
   const older=world==='executive'?['meadow','valley']:['meadow','valley','executive']
   const oldAnimals=gardenCatalog.animals.filter(a=>older.includes(a.garden??'meadow')),oldFlowers=gardenCatalog.flowers.filter(f=>older.includes(f.garden??'meadow'))
   for(const animal of animals){assert.ok(animal.price>Math.max(...oldAnimals.map(a=>a.price)));assert.ok(animal.durationSeconds>Math.max(...oldAnimals.map(a=>a.durationSeconds)));act({type:'buy-animal',animal:animal.id})}
   assert.throws(()=>act({type:'sell-animal',pet:state.pets[0].id}),/chưa trưởng thành/)
   assert.throws(()=>act({type:'buy-animal',animal:world==='heaven'?'lionCEO':'heavenDragon'}),/không hợp lệ/)
   for(const flower of flowers){
    assert.ok(flower.price>Math.max(...oldFlowers.map(f=>f.price)));assert.ok(flower.durationSeconds>Math.max(...oldFlowers.map(f=>f.durationSeconds)))
    act({type:'buy-seed',flower:flower.id});act({type:'plant',flower:flower.id,plot:0})
    assert.throws(()=>act({type:'harvest',plot:0}),/chưa nở/)
    now+=flower.durationSeconds*500;state=api.sync(user.id,now);assert.ok(state.plots[0].growth>0&&state.plots[0].growth<flower.growth)
    now+=flower.durationSeconds*500;state=api.sync(user.id,now);act({type:'harvest',plot:0})
   }
   const pet=state.pets[0],before=state.coins;act({type:'sell-animal',pet:pet.id});assert.equal(state.coins,before+animals.find(a=>a.id===pet.species).sellCoins)
  }
  assert.equal(state.activeGarden,'heaven')
  act({type:'switch-garden',garden:'executive'});assert.equal(state.pets.length,5)
  act({type:'switch-garden',garden:'heaven'});assert.equal(state.pets.length,5)
  const publicGarden=api.visit(user.id,now)
  assert.equal(publicGarden.activeGarden,'heaven');assert.equal(publicGarden.coins,0);assert.equal(publicGarden.gardenPlots,undefined)
 }finally{store.close()}
})
