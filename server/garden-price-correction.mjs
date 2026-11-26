import {upgradeGardenReturns} from './garden-returns.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
export function applyGardenPriceCorrection(db,catalog,plan,hash,now=Date.now()){
 if(plan.id!=='garden-current-price-20261107'||plan.cohortCheck!=='exact'||!Number.isSafeInteger(plan.until))throw Error('Unverified correction plan')
 db.exec(`CREATE TABLE IF NOT EXISTS garden_price_correction_runs(id TEXT PRIMARY KEY,hash TEXT NOT NULL,applied_at INTEGER NOT NULL,cutoff INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS garden_price_corrections(user_id TEXT NOT NULL,source_event TEXT NOT NULL,paid INTEGER NOT NULL,expected INTEGER NOT NULL,amount INTEGER NOT NULL,evidence TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,source_event));`)
 db.exec('BEGIN IMMEDIATE')
 try{
  const previous=db.prepare('SELECT hash FROM garden_price_correction_runs WHERE id=?').get(plan.id)
  if(previous){if(previous.hash!==hash)throw Error('Plan changed after application');db.exec('COMMIT');return {replayed:true,amount:0,users:[],repriced:0}}
  const adjustments=new Map(),seen=new Set()
  for(const row of plan.rows){
   if(seen.has(row.event))throw Error('Duplicate source event');seen.add(row.event)
   if(!Number.isSafeInteger(row.difference)||row.difference<=0||row.expected-row.assetPaid!==row.difference||row.created_at<plan.since||row.created_at>plan.until)throw Error('Invalid correction amount or window')
   const expected=row.items.reduce((sum,[group,id])=>{const item=catalog[group]?.find(i=>i.id===id);if(!item)throw Error('Unknown asset');return sum+(group==='flowers'?item.coins:item.sellCoins)},0)
   if(expected!==row.expected)throw Error('Catalog payout mismatch')
   const source=db.prepare('SELECT amount,created_at FROM garden_coin_events WHERE user_id=? AND event=?').get(row.user_id,row.event)
   if(!source||source.amount!==row.amount||source.created_at!==row.created_at||source.amount-row.assetPaid!==row.bonus)throw Error('Original payment mismatch')
   db.prepare('INSERT INTO garden_price_corrections VALUES(?,?,?,?,?,?,?)').run(row.user_id,row.event,row.assetPaid,row.expected,row.difference,JSON.stringify({source:row.source,items:row.items,oldItems:row.oldItems}),now)
   db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(row.user_id,`garden-price-correction:20261107:${row.event}`,row.difference,now)
   adjustments.set(row.user_id,(adjustments.get(row.user_id)??0)+row.difference)
  }
  let repriced=0;const users=[]
  for(const row of db.prepare('SELECT user_id,state FROM gardens').all()){
   const state=JSON.parse(row.state),before=state.coins,original=JSON.stringify(state),amount=adjustments.get(row.user_id)??0
   upgradeGardenReturns(state,catalog)
   if(amount){state.coins+=amount;if(!Number.isSafeInteger(state.coins))throw Error('Wallet overflow');state.history??=[];state.history.unshift({event:plan.id,label:`Bù chênh lệch giá thu hoạch/bán · +${formatDua(amount)} DUA`,at:now});state.history=state.history.slice(0,20);users.push({id:row.user_id,before,amount,after:state.coins})}
   if(state.coins!==before+amount)throw Error('Unexpected wallet change')
   if(original!==JSON.stringify(state)){state.version=(state.version??0)+1;db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),row.user_id);repriced++}
  }
  if(users.length!==adjustments.size)throw Error('Missing wallet')
  const amount=users.reduce((sum,u)=>sum+u.amount,0)
  if(amount!==plan.rows.reduce((sum,r)=>sum+r.difference,0))throw Error('Credit total mismatch')
  db.prepare('INSERT INTO garden_price_correction_runs VALUES(?,?,?,?)').run(plan.id,hash,now,plan.until)
  db.exec('COMMIT');return {replayed:false,amount,users,repriced}
 }catch(error){db.exec('ROLLBACK');throw error}
}
