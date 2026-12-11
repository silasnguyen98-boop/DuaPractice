import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {creditGardenCoins} from './garden.mjs'
import {petBankHour as H} from './pet-bank.mjs'
import {rankingPeriod} from './ranking-period.mjs'
const T=Date.parse('2026-11-08T00:00:00Z')
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@bank.test`,name:id,email_verified:true},86400000)
const fund=(s,u,n=12000000,t=T)=>creditGardenCoins(s.db,u.id,{event:'arena:pet-bank-test',amount:n,label:'Ví kiểm tra'},t)
function pet(s,u,key='pet-bank-box-request-0001'){const p=s.shop.buy(u,{productId:'mystery-egg',expectedPrice:2000000,requestId:key},T).pull;s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('cat',p.id);return {...p,species:'cat'}}
const op=(cardId,action,amount,requestId=`pet-bank-${action}-request-0001`)=>({cardId,action,amount,requestId})
const account=(s,u,p,now)=>s.shop.petBankSnapshot(u,now).accounts.find(a=>a.cardId===p.id)

test('three identical pulls upgrade one pet to Lv.3 with a shared 100,000 DUA vault',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'three-cats').user;fund(s,u)
  const pets=Array.from({length:3},(_,i)=>pet(s,u,`pet-bank-box-request-000${i}`));for(const p of pets)s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('cat',p.id)
  const home=s.shop.petBankSnapshot(u,T);assert.equal(home.ratePerHour,.025);assert.equal(home.pets[0].ratePerHour,.025);assert.equal(home.pets.length,1);assert.equal(home.pets[0].level,3);assert.equal(home.pets[0].capacity,1000000)
  s.shop.petBankAct(u,op(pets[0].id,'deposit',500000),T)
  s.shop.petBankAct(u,op(pets[1].id,'deposit',500000,'pet-bank-deposit-request-0002'),T)
  assert.equal(s.shop.petBankSnapshot(u,T).totals.principal,1000000)
  assert.throws(()=>s.shop.petBankAct(u,op(pets[2].id,'deposit',1,'pet-bank-deposit-request-0003'),T),/tối đa/)
 }finally{s.close()}
})
test('2.5% simple hourly interest: 100,0 DUA earns 60,0 in 24 hours, also while offline',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'simple-interest').user;fund(s,u);const p=pet(s,u),before=s.shop.snapshot(u).coins
  s.shop.petBankAct(u,op(p.id,'deposit',100000),T)
  assert.equal(account(s,u,p,T+H-1).interest,0);assert.equal(account(s,u,p,T+H).interest,2500)
  assert.equal(account(s,u,p,T+24*H).interest,60000);assert.equal(account(s,u,p,T+24*H).principal,100000)
  const result=s.shop.petBankAct(u,op(p.id,'claim'),T+24*H);assert.equal(result.coins,before-100000+60000)
  assert.equal(account(s,u,p,T+25*H).interest,2500,'interest is not automatically compounded')
 }finally{s.close()}
})
test('top-ups have separate hourly clocks; partial withdrawals retain earned interest and the remaining principal clock',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'top-ups').user;fund(s,u);const p=pet(s,u)
  s.shop.petBankAct(u,op(p.id,'deposit',100000),T)
  s.shop.petBankAct(u,op(p.id,'deposit',100000,'pet-bank-deposit-request-2'),T+H/2)
  assert.equal(account(s,u,p,T+H).interest,2500);assert.equal(account(s,u,p,T+1.5*H).interest,5000)
  s.shop.petBankAct(u,op(p.id,'withdraw',40000),T+1.5*H)
  assert.equal(account(s,u,p,T+2*H).principal,160000);assert.equal(account(s,u,p,T+2*H).interest,6500)
 }finally{s.close()}
})
test('fractional minor units carry across claims, empty vaults and later deposits',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'fractions').user;fund(s,u);const p=pet(s,u)
  s.shop.petBankAct(u,op(p.id,'deposit',1),T)
  assert.equal(account(s,u,p,T+39*H).interest,0)
  s.shop.petBankAct(u,op(p.id,'withdraw',1),T+39*H)
  s.shop.petBankAct(u,op(p.id,'deposit',1,'pet-bank-deposit-request-2'),T+40*H)
  assert.equal(account(s,u,p,T+41*H).interest,1)
  assert.equal(s.shop.petBankAct(u,op(p.id,'claim'),T+41*H).operation.amount,1)
 }finally{s.close()}
})
test('deposit, withdrawal and claim retries never debit/pay twice; mismatched IDs and overdrafts are rejected atomically',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'retries').user;fund(s,u);const p=pet(s,u),before=s.shop.snapshot(u).coins
  const deposit=op(p.id,'deposit',100000);s.shop.petBankAct(u,deposit,T)
  assert.equal(s.shop.petBankAct(u,deposit,T).coins,before-100000);assert.equal(s.db.prepare('SELECT COUNT(*) n FROM pet_bank_lots WHERE user_id=?').get(u.id).n,1)
  assert.throws(()=>s.shop.petBankAct(u,{...deposit,amount:1},T),/một yêu cầu khác/)
  const claimed=s.shop.petBankAct(u,op(p.id,'claim'),T+H);assert.equal(claimed.operation.amount,2500)
  assert.equal(s.shop.petBankAct(u,op(p.id,'claim'),T+H).coins,claimed.coins)
  const withdrawal=op(p.id,'withdraw',100000),withdrawn=s.shop.petBankAct(u,withdrawal,T+H)
  assert.equal(s.shop.petBankAct(u,withdrawal,T+H).coins,withdrawn.coins)
  assert.throws(()=>s.shop.petBankAct(u,op(p.id,'withdraw',1,'pet-bank-withdraw-request-2'),T+H),/vượt quá/)
  assert.throws(()=>s.shop.petBankAct(u,op(p.id,'deposit',Number.MAX_SAFE_INTEGER,'pet-bank-deposit-request-3'),T+H),/tối đa/)
  assert.equal(s.shop.snapshot(u).coins,withdrawn.coins)
  const ledger=s.db.prepare('SELECT SUM(amount) n FROM garden_coin_events WHERE user_id=?').get(u.id).n;assert.equal(ledger,withdrawn.coins)
 }finally{s.close()}
})
test('vault ownership, invalid amounts, disabled users and forged client time cannot create money',()=>{
 const s=createStore(':memory:');try{
  const a=sign(s,'owner').user,b=sign(s,'stranger').user;fund(s,a);fund(s,b);const p=pet(s,a)
  assert.throws(()=>s.shop.petBankAct(b,op(p.id,'deposit',1),T),/không thuộc/)
  for(const amount of[-1,0,.5,NaN,Infinity,'100'])assert.throws(()=>s.shop.petBankAct(a,op(p.id,'deposit',amount),T),/Nhập số/)
  s.shop.petBankAct(a,op(p.id,'deposit',100000),T)
  assert.throws(()=>s.shop.petBankAct(a,{...op(p.id,'claim'),now:T+999*H},T+1),/chưa có lãi/)
  assert.equal(s.shop.petBankSnapshot(b,T+24*H).accounts.length,0)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.id);assert.throws(()=>s.shop.petBankAct(a,op(p.id,'claim'),T+H),/không khả dụng/)
 }finally{s.close()}
})
test('persisted vaults and operation receipts survive restart and retain offline interest',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-pet-bank-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const u=sign(s,'persistent').user;fund(s,u);const p=pet(s,u),deposit=op(p.id,'deposit',100000)
  const first=s.shop.petBankAct(u,deposit,T);s.close();s=createStore(file)
  assert.equal(account(s,u,p,T+24*H).interest,60000);assert.equal(s.shop.petBankAct(u,deposit,T+24*H).coins,first.coins)
  assert.equal(s.shop.petBankAct(u,op(p.id,'claim'),T+24*H).operation.amount,60000)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('a legacy companion remains owned and its vault accessible after selecting another pet',()=>{
 const s=createStore(':memory:');try{
  const u=sign(s,'legacy').user;fund(s,u)
  s.db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?)').run(u.id,JSON.stringify({name:'Bé cũ',species:'rabbit',careDays:3,hidden:false,resting:false}))
  const legacy=s.shop.petBankSnapshot(u,T).pets[0];assert.equal(legacy.legacy,true)
  s.shop.petBankAct(u,op(legacy.id,'deposit',100000),T)
  const fresh=pet(s,u);s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('cat',fresh.id);s.shop.careCompanion(u,{action:'select',cardId:fresh.id})
  assert.equal(s.shop.petBankSnapshot(u,T).pets.length,2);assert.equal(account(s,u,legacy,T+H).interest,2500)
  s.shop.petBankAct(u,op(legacy.id,'withdraw',100000),T+H)
  s.shop.careCompanion(u,{action:'select',cardId:legacy.id});assert.equal(s.shop.snapshot(u).companion.cardId,legacy.id)
  assert.equal(s.shop.snapshot(u).collection.length,1,'legacy preservation does not fabricate blind-box purchases')
 }finally{s.close()}
})
test('returned principal does not inflate wealth rankings, profiles or weekly winner selection',()=>{
 const s=createStore(':memory:');try{
  const p=rankingPeriod('previous-week',T),a=sign(s,'bank-user').user,b=sign(s,'real-earner').user;fund(s,a,12000000,p.start+1);fund(s,b,13000000,p.start+1);const petA=pet(s,a)
  for(let i=0;i<3;i++){s.shop.petBankAct(a,op(petA.id,'deposit',500000,`ranking-bank-deposit-0${i}`),p.start+2);s.shop.petBankAct(a,op(petA.id,'withdraw',500000,`ranking-bank-withdraw-0${i}`),p.start+3)}
  const board=s.wealthLeaderboard(a.id,'previous-week',p.end+1);assert.equal(board.currentUser.points,12000000);assert.equal(board.currentUser.rank,2)
  assert.equal(s.memberProfile(board.currentUser.memberId).member.earned,12000000)
  s.db.prepare("UPDATE app_clocks SET value=? WHERE name='ranking-reward'").run(p.start);s.rankingRewards.settle(p.end)
  assert.equal(s.db.prepare("SELECT user_id FROM ranking_rewards WHERE board='wealth' AND period_start=?").get(p.start).user_id,b.id)
 }finally{s.close()}
})
test('bank API requires a session and same-origin POST; GET cannot expose another user vault',async()=>{
 const s=createStore(':memory:'),a=sign(s,'api');fund(s,a.user);const p=pet(s,a.user),origin='http://localhost',server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 try{
  assert.equal((await fetch(base+'/api/shop/pet-bank')).status,401)
  const headers={cookie:`datalab_session=${a.sessionToken}`,origin:'https://evil.test','Content-Type':'application/json'}
  assert.equal((await fetch(base+'/api/shop/pet-bank',{method:'POST',headers,body:JSON.stringify(op(p.id,'deposit',1000))})).status,403)
  headers.origin=origin;const response=await fetch(base+'/api/shop/pet-bank',{method:'POST',headers,body:JSON.stringify(op(p.id,'deposit',1000))});assert.equal(response.status,200);assert.equal((await response.json()).totals.principal,1000)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})
test('starter cap is 10,000 DUA, paid Lv.1 cap is 50,000; forged levels cannot bypass caps',()=>{
 const s=createStore(':memory:');try{
 const u=sign(s,'caps').user;fund(s,u);const starter=s.shop.claimStarter(u).collection.find(p=>p.species==='sprout')
 s.shop.petBankAct(u,op(starter.id,'deposit',100000),T)
 const before=s.shop.snapshot(u).coins
 assert.throws(()=>s.shop.petBankAct(u,{...op(starter.id,'deposit',1,'starter-cap-overflow-0001'),level:999,capacity:999999999},T),/tối đa/)
 assert.equal(s.shop.snapshot(u).coins,before)
 const p=pet(s,u);s.shop.petBankAct(u,op(p.id,'deposit',500000,'paid-cap-deposit-0001'),T)
 assert.throws(()=>s.shop.petBankAct(u,op(p.id,'deposit',1,'paid-cap-overflow-0001'),T),/tối đa/)
 s.shop.petBankAct(u,op(starter.id,'withdraw',1),T);s.shop.petBankAct(u,op(starter.id,'deposit',1,'starter-cap-refill-0001'),T)
 assert.equal(s.shop.petBankSnapshot(u,T).pets.find(p=>p.species==='sprout').level,1)
 }finally{s.close()}
})
test('old duplicate vaults combine principal, accrued interest, remainders and clocks without losing funds',()=>{
 const s=createStore(':memory:');try{
 const u=sign(s,'old-duplicates').user;fund(s,u);const a=pet(s,u,'old-duplicate-box-request-01'),b=pet(s,u,'old-duplicate-box-request-02')
 for(const p of [a,b]){
 s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('cat',p.id)
 s.db.prepare('INSERT INTO pet_bank_accounts(user_id,card_id,interest,remainder) VALUES(?,?,?,?)').run(u.id,p.id,123,250)
 s.db.prepare('INSERT INTO pet_bank_lots VALUES(?,?,?,?,?,?)').run('old-lot-'+p.id,u.id,p.id,1000000,T,T)
 }
 const home=s.shop.petBankSnapshot(u,T+H),p=home.pets[0];assert.equal(home.pets.length,1);assert.equal(p.level,2);assert.equal(p.capacity,750000)
 assert.equal(home.totals.principal,2000000);assert.equal(home.totals.interest,50247);assert.equal(home.accounts[0].remainingCapacity,0)
 assert.throws(()=>s.shop.petBankAct(u,op(b.id,'deposit',1,'old-over-cap-deposit-0001'),T+H),/tối đa/)
 const claimed=s.shop.petBankAct(u,op(b.id,'claim'),T+H);assert.equal(claimed.operation.amount,50247);assert.equal(s.shop.petBankSnapshot(u,T+H).totals.interest,0)
 assert.equal(s.shop.petBankAct(u,op(b.id,'claim'),T+H).coins,claimed.coins)
 assert.equal(s.shop.petBankSnapshot(u,T+2*H).totals.interest,50000)
 s.shop.petBankAct(u,op(a.id,'withdraw',2000000),T+2*H);assert.equal(s.shop.petBankSnapshot(u,T+2*H).totals.principal,0)
 s.shop.petBankAct(u,op(a.id,'deposit',750000,'old-after-withdraw-0001'),T+2*H)
 assert.equal(s.shop.petBankSnapshot(u,T+2*H).totals.principal,750000)
 }finally{s.close()}
})
test('Secret has 1m DUA initial capacity, gains 500k per duplicate, and earns double hourly simple interest',()=>{
 const s=createStore(':memory:');try{
 const u=sign(s,'secret-cap').user;fund(s,u,50000000)
 const p=pet(s,u);s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('unicorn',p.id)
 let home=s.shop.petBankSnapshot(u,T);assert.equal(home.pets[0].secret,true);assert.equal(home.pets[0].level,1);assert.equal(home.pets[0].capacity,10000000);assert.equal(home.pets[0].ratePerHour,.05)
 s.shop.petBankAct(u,op(p.id,'deposit',10000000),T)
 assert.throws(()=>s.shop.petBankAct(u,op(p.id,'deposit',1,'secret-overflow-request-01'),T),/tối đa/)
 assert.equal(account(s,u,p,T+H-1).interest,0);assert.equal(account(s,u,p,T+H).interest,500000);assert.equal(account(s,u,p,T+24*H).interest,12000000)
 const c=s.shop.petBankAct(u,op(p.id,'claim'),T+24*H);assert.equal(c.operation.amount,12000000);assert.equal(s.shop.petBankAct(u,op(p.id,'claim'),T+24*H).coins,c.coins)
 assert.equal(account(s,u,p,T+25*H).interest,500000)
 const duplicate=pet(s,u,'secret-duplicate-box-request-01');s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('unicorn',duplicate.id)
 home=s.shop.petBankSnapshot(u,T+25*H);assert.equal(home.pets.length,1);assert.equal(home.pets[0].level,2);assert.equal(home.pets[0].capacity,15000000);assert.equal(home.accounts[0].remainingCapacity,5000000)
 s.shop.petBankAct(u,op(duplicate.id,'deposit',5000000,'secret-extra-deposit-request-01'),T+25*H)
 assert.equal(s.shop.petBankSnapshot(u,T+26*H).totals.interest,1250000)
 }finally{s.close()}
})
test('Secret fractional interest carries precisely at double rate without compounding',()=>{
 const s=createStore(':memory:');try{
 const u=sign(s,'secret-fractions').user;fund(s,u);const p=pet(s,u);s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('unicorn',p.id)
 s.shop.petBankAct(u,op(p.id,'deposit',1),T)
 assert.equal(account(s,u,p,T+19*H).interest,0)
 assert.equal(s.shop.petBankAct(u,op(p.id,'claim'),T+20*H).operation.amount,1)
 assert.equal(account(s,u,p,T+39*H).interest,0);assert.equal(account(s,u,p,T+40*H).interest,1)
 }finally{s.close()}
})

test('claim all deducts 5% once from combined interest and safely retries',()=>{
 const s=createStore(':memory:')
 try{
  const u=sign(s,'claim-all').user;fund(s,u)
  const first=pet(s,u),second=pet(s,u,'pet-bank-box-request-0002')
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('duck',second.id)
  s.shop.petBankAct(u,op(first.id,'deposit',100_000),T)
  s.shop.petBankAct(u,op(second.id,'deposit',40_000,'pet-bank-deposit-request-0002'),T)
  const before=s.shop.petBankSnapshot(u,T+H)
  assert.equal(before.totals.interest,3_500)
  const request={action:'claimAll',requestId:'pet-bank-claim-all-request-0001'}
  const result=s.shop.petBankAct(u,request,T+H)
  assert.equal(result.operation.amount,3_325)
  assert.equal(result.coins,before.coins+3_325)
  assert.deepEqual(result.totals,{principal:140_000,interest:0})
  const retry=s.shop.petBankAct(u,request,T+2*H)
  assert.equal(retry.operation.alreadyProcessed,true)
  assert.equal(retry.coins,result.coins)
  assert.equal(retry.totals.interest,3_500)
  assert.throws(()=>s.shop.petBankAct(u,{...request,requestId:'pet-bank-claim-all-request-0002'},T+H),/chưa có lãi/)
 }finally{s.close()}
})

test('deposit all fills the higher-rate jar first, leaves wallet change and is safe to replay',()=>{
 const s=createStore(':memory:')
 try{
  const u=sign(s,'all-jar-deposit').user
  fund(s,u,20000000)
  const low=pet(s,u),high=pet(s,u,'pet-bank-box-request-0002')
  s.db.prepare('UPDATE blind_box_pulls SET species=? WHERE id=?').run('unicorn',high.id)
  s.shop.petBankAct(u,op(low.id,'deposit',1000),T)
  const before=s.shop.petBankSnapshot(u,T+H)
  const highCapacity=before.accounts.find(a=>a.cardId===high.id).capacity
  const request={action:'depositAll',amount:highCapacity+5000,requestId:'deposit-all-request-001'}
  const first=s.shop.petBankAct(u,request,T+H)
  assert.equal(first.coins,before.coins-request.amount)
  assert.equal(first.accounts.find(a=>a.cardId===high.id).principal,highCapacity)
  assert.equal(first.accounts.find(a=>a.cardId===low.id).principal,6000)
  assert.equal(first.accounts.find(a=>a.cardId===low.id).interest,25)
  assert.deepEqual(s.shop.petBankSummary(u,T+H),{totals:first.totals})
  const replay=s.shop.petBankAct(u,request,T+H)
  assert.equal(replay.operation.alreadyProcessed,true)
  assert.deepEqual(replay.totals,first.totals)
  const fill={action:'depositAll',amount:first.accounts.reduce((sum,a)=>sum+a.remainingCapacity,0),requestId:'deposit-all-request-002'}
  assert.throws(()=>s.shop.petBankAct(u,{...fill,amount:fill.amount+1},T+H),/Hạn mức đã thay đổi/)
  assert.deepEqual(s.shop.petBankSummary(u,T+H),{totals:first.totals})
  const filled=s.shop.petBankAct(u,fill,T+H)
  assert.equal(filled.coins,first.coins-fill.amount)
  assert.equal(filled.accounts.every(a=>a.remainingCapacity===0),true)
 }finally{s.close()}
})
