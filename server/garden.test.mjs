import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createGarden} from './garden.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
const identity=sub=>({sub,email:`${sub}@test.local`,email_verified:true})
function action(store,id,body){const garden=store.garden(id);return store.gardenAction(id,{...body,catalogVersion:2,version:garden.version})}
test('plant, care, harvest, shop and expansion persist and prevent replay or overspending',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-garden-')),path=join(dir,'garden.sqlite')
 let store=createStore(path)
 try{
  const {user}=store.signIn(identity('gardener'),60000),id=user.id
  const initial=store.garden(id)
  assert.equal(initial.plots.length,3);assert.equal(initial.seeds.daisy,3);assert.equal(initial.water,4)
  let g=store.gardenAction(id,{type:'plant',plot:0,flower:'daisy',catalogVersion:2,version:initial.version})
  assert.equal(g.seeds.daisy,2)
  assert.throws(()=>store.gardenAction(id,{type:'plant',plot:1,flower:'daisy',catalogVersion:2,version:initial.version}),/đã thay đổi/)
  assert.throws(()=>action(store,id,{type:'harvest',plot:0}),/chưa nở/)
  assert.throws(()=>action(store,id,{type:'plant',plot:0,flower:'daisy'}),/đã có cây/)
  assert.throws(()=>action(store,id,{type:'buy-seed',flower:'rose'}),/Chưa đủ/)
  assert.throws(()=>action(store,id,{type:'plant',plot:-1,flower:'daisy'}),/không hợp lệ/)
  assert.throws(()=>action(store,id,{type:'plant',plot:1,flower:'orchid'}),/chưa được mở/)
  g=action(store,id,{type:'water',plot:0});assert.equal(g.water,3);assert.equal(g.plots[0].growth,4)
  assert.throws(()=>action(store,id,{type:'fertilize',plot:0}),/đã nở/)
  assert.equal(store.garden(id).fertilizer,1)
  assert.throws(()=>action(store,id,{type:'water',plot:0}),/đã nở/)
  g=action(store,id,{type:'harvest',plot:0});assert.equal(g.coins,902);assert.equal(g.harvested,1);assert.equal(g.plots[0],null)
  assert.throws(()=>action(store,id,{type:'harvest',plot:0}),/gieo hạt/)
  g=action(store,id,{type:'buy-seed',flower:'daisy'});assert.equal(g.coins,402);assert.equal(g.seeds.daisy,3)
  action(store,id,{type:'plant',plot:1,flower:'daisy'})
  const before=store.garden(id)
  store.close();store=createStore(path)
  const after=store.garden(id)
  assert.deepEqual(after.plots,before.plots);assert.equal(after.coins,402)
  assert.throws(()=>action(store,id,{type:'expand'}),/Chưa đủ/)
  const other=store.signIn(identity('garden-other'),60000).user
  assert.equal(store.garden(other.id).harvested,0)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
test('daily, lesson, exercise, course and streak rewards are idempotent and ignore unknown lessons',()=>{
 const store=createStore(':memory:')
 try{
  const {user}=store.signIn(identity('rewards'),60000),id=user.id
  const now=Date.now()
  for(let i=6;i>=0;i--)store.attendance(id,now-i*86400000)
  let g=store.garden(id)
  assert.equal(g.seeds.daisy,10);assert.deepEqual(g.decorations,['pot'])
  const seedCount=g.seeds.daisy
  g=store.garden(id);assert.equal(g.seeds.daisy,seedCount)
  store.saveProgress(id,{course:'practice/python',lesson:'unknown-garden-lesson',completed:true})
  assert.equal(store.garden(id).water,6)
  const course=Object.keys(catalog).find(c=>c.startsWith('practice/')&&catalog[c].length)
  const lesson=catalog[course][0]
  store.saveProgress(id,{course,lesson,completed:false});assert.equal(store.garden(id).water,6)
  store.saveProgress(id,{course,lesson,completed:true})
  store.saveProgress(id,{course,lesson,completed:true})
  g=store.garden(id);assert.equal(g.water,8);assert.equal(g.fertilizer,2)
  for(const lesson of catalog[course])store.saveProgress(id,{course,lesson,completed:true})
  g=store.garden(id);assert.deepEqual(g.unlocks,['orchid']);assert.equal(g.seeds.orchid,1)
  assert.equal(store.garden(id).seeds.orchid,1)
  const stale=g.version
  g=store.gardenAction(id,{type:'plant',plot:0,flower:'orchid',catalogVersion:2,version:stale});assert.equal(g.seeds.orchid,0)
  const lessonCoins=catalog[course].length*20000;assert.equal(g.coins,lessonCoins)
  for(let i=0;i<3;i++)g=action(store,id,{type:'water',plot:0})
  g=action(store,id,{type:'harvest',plot:0});assert.equal(g.coins,lessonCoins+7350)
  g.coins+=10000;store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(g),id)
  store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(id,'test-decor-budget',10000,Date.now())
  g=action(store,id,{type:'buy-decoration',decoration:'butterfly'});assert.equal(g.coins,lessonCoins+9350);assert.ok(g.decorations.includes('butterfly'))
  assert.throws(()=>action(store,id,{type:'buy-decoration',decoration:'butterfly'}),/đã sở hữu/)
  g=action(store,id,{type:'expand'});assert.equal(g.plots.length,4);assert.equal(g.coins,lessonCoins+6850)

 }finally{store.close()}
})
test('garden API requires session, enforces origin, validates input and isolates users',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const a=store.signIn(identity('api-garden'),60000),b=store.signIn(identity('api-other'),60000)
 const server=createAuthServer({store,origin,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/learning/garden`
 const headers={Cookie:`datalab_session=${a.sessionToken}`,Origin:origin,'Content-Type':'application/json'}
 try{
  assert.equal((await fetch(url)).status,401)
  const {garden}=await (await fetch(url,{headers})).json()
  let response=await fetch(url,{method:'POST',headers:{...headers,Origin:'https://wrong.test'},body:JSON.stringify({type:'plant',plot:0,flower:'daisy',catalogVersion:2,version:garden.version})})
  assert.equal(response.status,403)
  response=await fetch(url,{method:'POST',headers,body:JSON.stringify({type:'plant',plot:0,flower:'daisy',catalogVersion:2,version:garden.version})})
  assert.equal(response.status,200)
  const changed=await response.json();assert.equal(changed.garden.plots[0].flower,'daisy')
  response=await fetch(url,{method:'POST',headers,body:'null'});assert.equal(response.status,400)
  const other=await (await fetch(url,{headers:{Cookie:`datalab_session=${b.sessionToken}`}})).json()
  assert.equal(other.garden.plots[0],null)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})

test('buy and plant is atomic, charges once, and keeps existing safeguards',()=>{
 const store=createStore(':memory:')
 try {
  const {user}=store.signIn(identity('quick-sow'),60000),id=user.id
  for(let plot=0;plot<3;plot++)action(store,id,{type:'plant',plot,flower:'daisy'})
  const before=store.garden(id)
  assert.throws(()=>action(store,id,{type:'buy-and-plant',plot:0,flower:'daisy'}),/đã có cây/)
  assert.equal(store.garden(id).coins,before.coins)
  const ready=Date.now()+86400000
  const api=createGarden(store.db,catalog)
  const current=store.garden(id)
  api.action(id,{type:'harvest',plot:0,catalogVersion:2,version:current.version},ready)
  const empty=api.sync(id,ready)
  const flowers=JSON.parse(readFileSync(new URL('../src/gardenCatalog.json',import.meta.url),'utf8')).flowers
  const daisy=flowers.find(f=>f.id==='daisy')
  const planted=api.action(id,{type:'buy-and-plant',plot:0,flower:'daisy',catalogVersion:2,version:empty.version},ready)
  assert.equal(planted.plots[0].flower,'daisy')
  assert.equal(planted.seeds.daisy,0)
  assert.equal(planted.coins,empty.coins-daisy.price)
  assert.equal(planted.version,empty.version+1)
  assert.throws(()=>api.action(id,{type:'buy-and-plant',plot:0,flower:'daisy',catalogVersion:2,version:empty.version},ready),/đã thay đổi/)
  assert.equal(api.sync(id,ready).coins,planted.coins)
  const later=ready+86400000
  const harvested=api.action(id,{type:'harvest',plot:0,catalogVersion:2,version:planted.version},later)
  assert.throws(()=>api.action(id,{type:'buy-and-plant',plot:0,flower:'orchid',catalogVersion:2,version:harvested.version},later),/chưa được mở/)
  assert.throws(()=>api.action(id,{type:'buy-and-plant',plot:0,flower:'lotus',catalogVersion:2,version:harvested.version},later),/Chưa đủ/)
  const unchanged=api.sync(id,later)
  assert.equal(unchanged.coins,harvested.coins)
  assert.equal(unchanged.plots[0],null)
 } finally {store.close()}
})
