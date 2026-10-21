import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {levelFromXP} from './experience.mjs'
test('XP from knowledge and practice is shared by leaderboard and garden; currency does not change ranks',()=>{
 const store=createStore(':memory:')
 const add=sub=>store.signIn({sub,name:sub,email:`${sub}@test.local`,email_verified:true},60000).user
 const done=(user,course,lesson)=>store.saveProgress(user.id,{course,lesson,completed:true})
 try{
  const a=add('An'),b=add('Binh'),c=add('Chi')
  done(a,'theory/python','py-zero-01-01')
  done(a,'practice/sql','sql-basic-select-01')
  done(a,'practice/sql','sql-basic-select-01')
  done(b,'practice/sql','sql-basic-select-01')
  done(b,'theory/python','unknown-lesson')
  done(c,'theory/python','py-zero-01-01')
  let board=store.leaderboard(a.id)
  assert.deepEqual(board.entries.map(p=>[p.name,p.level,p.points]),[['An',1,30],['Binh',1,20],['Chi',1,10]])
  assert.equal(store.garden(a.id).xp,30)
  const state=store.garden(c.id);state.coins=999999;state.xp=999999;state.level=999;state.seeds.rose=9
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),c.id)
  assert.equal(store.leaderboard(c.id).currentUser.rank,3)
  const migrated=store.garden(c.id)
  assert.equal(migrated.xp,10);assert.equal(migrated.level,1);assert.equal(migrated.coins,999999);assert.equal(migrated.seeds.rose,9)
  const valid=['sql-basic-order-02','sql-basic-aggregate-02','sql-basic-group-having-04','sql-basic-join-01']
  for(const lesson of valid)done(a,'practice/sql',lesson)
  board=store.leaderboard(a.id)
  assert.equal(board.currentUser.points,110);assert.equal(board.currentUser.level,2)
  assert.equal(store.garden(a.id).xp,110);assert.equal(store.garden(a.id).level,2)
  assert.equal(levelFromXP(99),1);assert.equal(levelFromXP(100),2)
  assert.equal(board.metric,'level-xp')
 }finally{store.close()}
})

test('progressive XP thresholds agree with SQLite ranking and reset only the level progress',async()=>{
 const {xpForLevel,levelProgress}=await import('../src/experienceCurve.mjs')
 const store=createStore(':memory:')
 try{
  for(let level=1;level<=100;level++){
   const start=xpForLevel(level),required=100+(level-1)*50
   assert.equal(xpForLevel(level+1)-start,required)
   for(const [xp,expected] of [[start,level],[start+required-1,level],[start+required,level+1]]){
    assert.equal(levelFromXP(xp),expected)
    assert.equal(store.db.prepare('SELECT learning_level(?) AS level').get(xp).level,expected)
   }
   assert.deepEqual(levelProgress(start),{level,current:0,required,remaining:required})
  }
  assert.deepEqual([1,2,3,4,5,6].map(xpForLevel),[0,100,250,450,700,1000])
  assert.deepEqual(levelProgress(135),{level:2,current:35,required:150,remaining:115})
  assert.equal(levelFromXP(-10),1)
 }finally{store.close()}
})
