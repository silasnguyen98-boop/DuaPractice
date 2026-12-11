import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {blindBoxCatalog,cafeCompanionSlot,pickBlindBox} from './blind-box.mjs'
import {createStore} from './store.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000).user
function fund(s,user,amount){s.garden(user.id);const state=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state);state.coins=amount;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)}
const box=(requestId='blind-box-request-0001',expectedPrice=2000000)=>({productId:'mystery-egg',requestId,expectedPrice})
test('the catalog has exactly 7 regulars and 1 secret; every random outcome matches published odds',()=>{
 const friends=blindBoxCatalog.filter(c=>(c.series??'friends')==='friends');assert.equal(friends.length,8);assert.equal(friends.filter(c=>c.secret).length,1)
 const counts={}
 for(let i=0;i<100;i++){const id=pickBlindBox(i);counts[id]=(counts[id]??0)+1}
 for(const card of friends)assert.equal(counts[card.id],card.chance)
 assert.equal(pickBlindBox(98),'unicorn');assert.equal(pickBlindBox(99),'unicorn')
 assert.throws(()=>pickBlindBox(100));assert.throws(()=>pickBlindBox(-1))
})
test('repeated boxes debit once per request, keep every pull and do not silently replace the active companion',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'collector'),other=sign(s,'other');fund(s,user,6000000)
  assert.throws(()=>s.shop.buy(user,box('short')),/không hợp lệ/)
  assert.throws(()=>s.shop.buy(user,box(undefined,1)),/Giá/)
  assert.equal(s.shop.snapshot(user).coins,6000000)
  const first=s.shop.buy(user,box(),1234)
  assert.equal(first.coins,4000000);assert.equal(first.collection.length,1)
  assert.equal(first.companion.cardId,first.pull.id);assert.equal(first.companion.species,first.pull.species)
  const retry=s.shop.buy(user,box(),5678)
  assert.equal(retry.pull.id,first.pull.id);assert.equal(retry.coins,4000000);assert.equal(retry.alreadyPurchased,true)
  const second=s.shop.buy(user,box('blind-box-request-0002'),9999)
  assert.equal(second.coins,2000000);assert.equal(second.collection.length,2)
  assert.equal(second.companion.cardId,first.pull.id)
  assert.equal(s.shop.careCompanion(user,{action:'select',cardId:second.pull.id}).companion.cardId,second.pull.id)
  assert.throws(()=>s.shop.careCompanion(other,{action:'select',cardId:second.pull.id}),/chưa sở hữu/)
  assert.equal(s.shop.snapshot(other).collection.length,0);assert.equal(s.shop.snapshot(null).collection.length,0)
  s.shop.buy(user,box('blind-box-request-0003'))
  assert.throws(()=>s.shop.buy(user,box('blind-box-request-0004')),/chưa đủ/)
  assert.equal(s.shop.snapshot(user).collection.length,3)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(user.id).amount,-6000000)
 }finally{s.close()}
})
test('collection, duplicates, active card, and safe retries survive restart and an administrator price change',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-blind-box-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const user=sign(s,'persistent'),admin=sign(s,'admin');admin.role='admin';fund(s,user,6000000)
  const first=s.shop.buy(user,box())
  s.shop.careCompanion(user,{action:'visibility',hidden:true})
  const second=s.shop.buy(user,box('blind-box-request-0002'))
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run(first.pull.species,second.pull.id)
  s.shop.configure(admin,{id:'mystery-egg',price:450000,description:'Giá mới',enabled:true})
  s.db.exec('ALTER TABLE blind_box_pulls DROP COLUMN product_id')
  s.close();s=createStore(file)
  const snapshot=s.shop.snapshot(user)
  assert.equal(snapshot.collection.length,2);assert.equal(snapshot.collection[0].species,snapshot.collection[1].species)
  assert.equal(snapshot.companion.cardId,first.pull.id);assert.equal(snapshot.companion.hidden,true)
  const replay=s.shop.buy(user,box())
  assert.equal(replay.pull.id,first.pull.id);assert.equal(replay.coins,2000000)
  assert.throws(()=>s.shop.buy(user,box('blind-box-request-0003')),/Giá/)
  assert.equal(s.shop.snapshot(user).coins,2000000)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('legacy catalog migrates once and keeps old companions, prices, and administrator edits',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-box-migration-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const user=sign(s,'legacy'),admin=sign(s,'admin');admin.role='admin'
  s.db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?)').run(user.id,JSON.stringify({name:'Mít',species:'cat',careDays:3,hidden:false,resting:true}))
  s.shop.configure(admin,{id:'mystery-egg',price:10000,description:'Mô tả trứng cũ',enabled:false})
  s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261107-blind-box-v1');s.close();s=createStore(file)
  const product=s.shop.snapshot(user).products.find(p=>p.id==='mystery-egg')
  assert.match(product.name,/Blind Box/);assert.equal(product.price,10000);assert.equal(product.enabled,false)
  assert.equal(s.shop.snapshot(user).companion.name,'Mít')
  s.shop.configure(admin,{id:product.id,price:10000,description:'Mô tả riêng',enabled:true});s.close();s=createStore(file)
  assert.equal(s.shop.snapshot(user).products.find(p=>p.id===product.id).description,'Mô tả riêng')
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})

test('Dứa & Friend release updates the live product once to 200,000 DUA and preserves old pulls, balances and safe retries',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-box-200k-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const user=sign(s,'old-price-collector'),admin=sign(s,'release-admin');admin.role='admin';fund(s,user,3000000)
  s.shop.configure(admin,{id:'mystery-egg',price:300000,description:'Mô tả giữ lại',enabled:true})
  const receipt=s.shop.buy(user,box('old-price-pull-request-0001',300000),1234)
  s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261108-blind-box-dua-friend-200k')
  s.close();s=createStore(file)
  const product=s.shop.snapshot(user).products.find(p=>p.id==='mystery-egg')
  assert.equal(product.name,'Blind Box - Dứa & Friend');assert.equal(product.price,2000000);assert.equal(product.description,'Mô tả giữ lại')
  assert.equal(s.shop.snapshot(user).coins,2700000);assert.equal(s.shop.snapshot(user).collection[0].price,300000)
  assert.equal(s.shop.snapshot(user).companion.cardId,receipt.pull.id)
  const replay=s.shop.buy(user,box('old-price-pull-request-0001',300000));assert.equal(replay.pull.id,receipt.pull.id);assert.equal(replay.coins,2700000)
  assert.throws(()=>s.shop.buy(user,box('new-price-pull-request-0002',300000)),/Giá/)
  const fresh=s.shop.buy(user,box('new-price-pull-request-0002'));assert.equal(fresh.coins,700000);assert.equal(fresh.pull.price,2000000)
  s.shop.configure(admin,{id:'mystery-egg',price:2500000,description:'Điều chỉnh sau đợt phát hành',enabled:false});s.close();s=createStore(file)
  const changed=s.shop.snapshot(user).products.find(p=>p.id==='mystery-egg');assert.equal(changed.price,2500000);assert.equal(changed.enabled,false)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})


test('each series has its own published 7+1 odds and never draws another series',()=>{
 for(const series of ['friends','data','noel','dreamers']){const cards=blindBoxCatalog.filter(c=>(c.series??'friends')===series),counts={};assert.equal(cards.length,8);assert.equal(cards.filter(c=>c.secret).length,1);for(let n=0;n<100;n++){const id=pickBlindBox(n,series);assert.ok(cards.some(c=>c.id===id));counts[id]=(counts[id]??0)+1}for(const c of cards)assert.equal(counts[c.id],c.chance)}
 assert.equal(pickBlindBox(98,'data'),'data-oracle');assert.throws(()=>pickBlindBox(0,'unknown'))
})
test('Data Squad pulls unlock outfits without replacing the main character or charging a retry',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'data-squad'),other=sign(s,'data-other')
  fund(s,user,10_000_000)
  const body={productId:'data-squad-box',expectedPrice:2_000_000,requestId:'data-squad-request-0001'}
  const first=s.shop.buy(user,body)
  assert.match(first.pull.species,/^data-/)
  assert.equal(first.coins,8_000_000)
  assert.equal(first.companion,null)
  assert.equal(s.shop.buy(user,body).coins,8_000_000)
  assert.throws(()=>s.shop.buy(user,{...body,productId:'mystery-egg'}),/bộ khác/)
  assert.throws(()=>s.shop.buy(user,{...body,requestId:'data-squad-bad-price-01',expectedPrice:1}),/Giá/)
  assert.throws(()=>s.shop.careCompanion(other,{action:'select',cardId:first.pull.id}),/chưa sở hữu/)
  const second=s.shop.buy(user,{...body,requestId:'data-squad-request-0002'})
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id IN (?,?)').run('data-oracle',first.pull.id,second.pull.id)
  const pet=s.shop.petBankSnapshot(user).pets.find(p=>p.species==='data-oracle')
  assert.deepEqual([pet.level,pet.capacity,pet.ratePerHour],[2,15_000_000,.05])
  assert.throws(()=>s.shop.careCompanion(user,{action:'select',cardId:first.pull.id}),/Trang phục/)
  const equipped=s.shop.equip(user,{outfitSet:'data-oracle',cardId:first.pull.id})
  assert.deepEqual(equipped.companion.outfits[first.pull.id],{
   top:'outfit-set-oracle-top',bottom:'outfit-set-oracle-bottom',accessory:'outfit-set-oracle-accessory'
  })
 }finally{s.close()}
})


test('ten bags debit atomically, preserve independent pulls and retry without charging again',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'batch-collector');fund(s,user,215000000)
  for(const [productId,series] of [['mystery-egg','friends'],['data-squad-box','data'],['dreamers-box','dreamers'],['fallen-box','fallen'],['choice-box','choice']]){
   const price={dreamers:5000000,fallen:5000000,choice:7500000}[series]??2000000
   const body={...box(`batch-${productId}-request-0001`,price),productId,quantity:10}
   const before=s.shop.snapshot(user),result=s.shop.buy(user,body)
   assert.equal(result.pulls.length,10);assert.equal(new Set(result.pulls.map(p=>p.id)).size,10)
   assert.equal(result.coins,before.coins-10*price);assert.equal(result.collection.length,before.collection.length+10)
   const species=new Set(blindBoxCatalog.filter(card=>(card.series??'friends')===series).map(card=>card.id))
   assert.ok(result.pulls.every(p=>species.has(p.species)))
   if(['dreamers','fallen','choice'].includes(series)){
    const chosen=s.shop.careCompanion(user,{action:'select',cardId:result.pull.id}).companion
    assert.equal(chosen.species,result.pull.species)
    assert.equal(cafeCompanionSlot(chosen.species),'cafeCharacter')
   }
   const retry=s.shop.buy(user,body);assert.deepEqual(retry.pulls,result.pulls);assert.equal(retry.coins,result.coins);assert.equal(retry.alreadyPurchased,true)
   assert.throws(()=>s.shop.buy(user,{...body,quantity:1}),/số lượng/)
  }
  fund(s,user,19000000)
  const before=s.shop.snapshot(user),events=s.db.prepare('SELECT COUNT(*) AS n FROM garden_coin_events').get().n
  assert.throws(()=>s.shop.buy(user,{...box('batch-insufficient-request-01'),quantity:10}),/chưa đủ/)
  assert.equal(s.shop.snapshot(user).coins,before.coins);assert.equal(s.shop.snapshot(user).collection.length,before.collection.length)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM garden_coin_events').get().n,events)
  for(const quantity of [0,2,11,1.5,'10'])assert.throws(()=>s.shop.buy(user,{...box(),quantity}),/1 hoặc 10/)
 }finally{s.close()}
})

test('Noel box debits 1,000,000 DUA and uses the Noel vault limits',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'noel-collector')
  fund(s,user,40_000_000)
  const body={productId:'noel-box',expectedPrice:10_000_000,requestId:'noel-box-request-0001'}
  const first=s.shop.buy(user,body)
  assert.match(first.pull.species,/^noel-/)
  assert.equal(first.coins,30_000_000)
  assert.equal(s.shop.buy(user,body).coins,first.coins)
  const second=s.shop.buy(user,{...body,requestId:'noel-box-request-0002'})
  const third=s.shop.buy(user,{...body,requestId:'noel-box-request-0003'})
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id IN (?,?)').run('noel-santa',first.pull.id,second.pull.id)
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('noel-ice-queen',third.pull.id)
  const bank=s.shop.petBankSnapshot(user),santa=bank.pets.find(p=>p.species==='noel-santa'),queen=bank.pets.find(p=>p.species==='noel-ice-queen')
  assert.deepEqual([santa.level,santa.capacity,santa.upgradeCapacity,santa.ratePerHour],[2,3_750_000,1_250_000,.025])
  assert.deepEqual([queen.level,queen.capacity,queen.upgradeCapacity,queen.ratePerHour],[1,20_000_000,10_000_000,.05])
  const equipped=s.shop.careCompanion(user,{action:'select',cardId:third.pull.id}).companion
  assert.equal(equipped.name,'Dứa')
  assert.equal(equipped.species,'noel-ice-queen')
  assert.equal(equipped.cardId,third.pull.id)
 }finally{s.close()}
})


for(const [series,common,secret,price,vaults] of [
 ['dreamers','dream-moon','dream-wish',5000000,[[4500000,500000,.03],[30000000,10000000,.06]]],
 ['fallen','fallen-king','fallen-heart',5000000,[[4500000,500000,.03],[30000000,10000000,.06]]],
 ['choice','choice-crossroads','choice-self',7500000,[[6750000,750000,.035],[45000000,15000000,.07]]],
])test(`${series} vaults apply the series limits and hourly interest`,()=>{
 const cards=blindBoxCatalog.filter(card=>card.series===series)
 assert.equal(cards.length,8)
 assert.equal(cards.filter(card=>card.secret).length,1)
 const outcomes=Array.from({length:100},(_,roll)=>pickBlindBox(roll,series))
 for(const card of cards)assert.equal(outcomes.filter(species=>species===card.id).length,card.secret?2:14)
 const s=createStore(':memory:')
 try{
  const user=sign(s,`${series}-vaults`);fund(s,user,10*price)
  const {pulls}=s.shop.buy(user,{...box(`${series}-bank-purchase`,price),productId:`${series}-box`,quantity:10})
  const assign=s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?')
  pulls.slice(0,8).forEach(pull=>assign.run(common,pull.id))
  pulls.slice(8).forEach(pull=>assign.run(secret,pull.id))
  fund(s,user,1000000)
  const now=Date.now(),pets=s.shop.petBankSnapshot(user,now).pets
  for(const [species,capacity,upgradeCapacity,rate] of [[common,...vaults[0]],[secret,...vaults[1]]]){
   const pet=pets.find(p=>p.species===species)
   assert.equal(pet.capacity,capacity)
   assert.equal(pet.upgradeCapacity,upgradeCapacity)
   assert.equal(pet.ratePerHour,rate)
   s.shop.petBankAct(user,{action:'deposit',cardId:pet.id,amount:10000,requestId:`${series}-bank-deposit-${species}`},now)
   const account=s.shop.petBankSnapshot(user,now+3600000).accounts.find(a=>a.cardId===pet.id)
   assert.equal(account.interest,Math.round(10000*rate))
  }
 }finally{s.close()}
})

test('maximum opening groups 1,001 pulls, preserves change and replays without a second debit',()=>{
 const s=createStore(':memory:')
 try{
  const u=sign(s,'maximum-box-open'),quantity=1001,price=2000000,spent=price*quantity
  fund(s,u,spent+37)
  const purchase={...box('blind-box-maximum-0001'),quantity:'max',expectedQuantity:quantity}
  assert.throws(()=>s.shop.buy(u,{...purchase,expectedQuantity:quantity-1}),/Số dư đã đổi/)
  assert.equal(s.shop.blindBoxSummary(u).coins,spent+37)
  const result=s.shop.buy(u,purchase)
  assert.equal(result.quantity,quantity)
  assert.equal(result.spent,spent)
  assert.equal(result.coins,37)
  assert.ok(result.groups.length<=8)
  assert.equal(result.groups.reduce((sum,group)=>sum+group.count,0),quantity)
  assert.deepEqual(Object.fromEntries(result.groups.map(group=>[group.pull.species,group.count])),result.speciesCounts)
  assert.equal(result.pulls,undefined)
  assert.equal(result.collection,undefined)
  assert.equal(s.shop.snapshot(u).collection.length,quantity)
  const replay=s.shop.buy(u,purchase)
  assert.equal(replay.alreadyPurchased,true)
  assert.deepEqual(replay.groups,result.groups)
  assert.equal(replay.coins,37)
  const ledger=s.db.prepare("SELECT count(*) AS n,SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(u.id)
  assert.equal(ledger.n,1)
  assert.equal(ledger.amount,-spent)
 }finally{s.close()}
})
