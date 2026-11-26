import test from 'node:test'
import assert from 'node:assert/strict'
import {tieredPayouts,compareContributors} from './team-battle-payouts.mjs'
const players=(n,xp=100)=>Array.from({length:n},(_,i)=>({userId:String(i),name:String(i).padStart(4,'0'),xp}))
test('full tiers receive 50/30/20 percent with XP weighting and whole DUA',()=>{
 const rows=players(100),paid=tieredPayouts(rows,1000000)
 const sum=rs=>rs.reduce((s,r)=>s+paid.get(r.userId),0)
 assert.equal(sum(rows.slice(0,10)),500000)
 assert.equal(sum(rows.slice(10,30)),300000)
 assert.equal(sum(rows.slice(30)),200000)
 assert.equal(paid.get('0'),50000)
})
test('few players share missing tiers proportionally; sparse lower tiers cannot outpay higher ranks',()=>{
 assert.deepEqual([...tieredPayouts([{userId:'a',name:'a',xp:120},{userId:'b',name:'b',xp:100}],1000000).values()],[545455,454545])
 const rows=players(11),paid=tieredPayouts(rows,1000000)
 assert.equal([...paid.values()].reduce((a,b)=>a+b),1000000)
 assert.ok(paid.get('10')<=paid.get('9'))
 assert.equal(tieredPayouts([],1000000).size,0)
 assert.equal(tieredPayouts(players(1,0),1000000).size,0)
})
test('varied rosters conserve the budget, rank deterministically and never reward lower XP more',()=>{
 let seed=42
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 for(let run=0;run<1000;run++){
  const rows=players(1+random()%180).map(r=>({...r,xp:1+random()%10000})).sort(compareContributors)
  const budget=run%2?1000000:500000,paid=tieredPayouts(rows,budget)
  assert.equal([...paid.values()].reduce((a,b)=>a+b),budget)
  for(let i=1;i<rows.length;i++)assert.ok(paid.get(rows[i-1].userId)>=paid.get(rows[i].userId))
  assert.deepEqual(tieredPayouts([...rows].reverse(),budget),paid)
 }
})
test('single final finisher does not receive the whole tail bucket',()=>{
 const rows=players(31,100),paid=tieredPayouts(rows,1000000)
 assert.equal([...paid.values()].reduce((a,b)=>a+b),1000000)
 assert.ok(paid.get('30')<=paid.get('29'))
 const tail=paid.get('30')
 assert.ok(tail < 200000)
})

test('twelve eligible contributors never give ranks 11–12 more than any top ten member',()=>{
 const rows=players(12),paid=tieredPayouts(rows,10000000)
 for(const row of rows.slice(0,10))assert.equal(paid.get(row.userId),860000)
 for(const row of rows.slice(10))assert.equal(paid.get(row.userId),700000)
 assert.equal([...paid.values()].reduce((a,b)=>a+b,0),10000000)
})
test('every occupied tier remains eligible for rewards while respecting all higher ranks',()=>{
 for(const n of [11,12,20,21,30,31,32,33,50,100]){
  for(const unequal of [false,true]){
   const rows=players(n).map((r,i)=>({...r,xp:unequal?100+(n-i)*10:100})),paid=tieredPayouts(rows,10000000)
   assert.equal([...paid.values()].reduce((a,b)=>a+b,0),10000000)
   for(let i=0;i<n;i++){
    assert.ok(paid.get(rows[i].userId)>0,`rank ${i+1}/${n} should receive a share`)
    if(i)assert.ok(paid.get(rows[i-1].userId)>=paid.get(rows[i].userId),`rank ${i}/${n} must not receive less than rank ${i+1}`)
   }
  }
 }
 const paid=tieredPayouts(players(31),10000000)
 assert.equal(paid.get('30'),150000)
})
