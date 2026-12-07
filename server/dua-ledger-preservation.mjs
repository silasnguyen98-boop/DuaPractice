import {migrationHistory} from './database-consolidation.mjs'
// Repair the original 10:1 release using its exact pre-migration ledger.
// Existing balances and every event earned/spent after that snapshot stay untouched.
export function preserveLegacyDuaLedger(db,legacyDb){
 const marker='20261107-dua-earned-preservation-v1'
 const history=migrationHistory(db,'dua-currency')
 db.exec('BEGIN IMMEDIATE')
 try{
  if(!history.record(marker)){db.exec('COMMIT');return {alreadyApplied:true}}
  const wallets=new Map(db.prepare('SELECT user_id,state FROM gardens').all().map(r=>[r.user_id,JSON.parse(r.state).coins??0]))
  const old=legacyDb.prepare('SELECT user_id,event,amount FROM garden_coin_events').all()
  const find=db.prepare('SELECT amount FROM garden_coin_events WHERE user_id=? AND event=?')
  const update=db.prepare('UPDATE garden_coin_events SET amount=? WHERE user_id=? AND event=?')
  for(const r of old){
   const existing=find.get(r.user_id,r.event),amount=r.amount*10
   if(!Number.isSafeInteger(amount)||!existing||existing.amount!==r.amount)throw Error('Legacy ledger differs from backup; repair aborted')
   update.run(amount,r.user_id,r.event)
  }
  db.prepare("DELETE FROM garden_coin_events WHERE event='currency-balance-preservation-20261107'").run()
  for(const [id,coins] of wallets){
   const sum=db.prepare('SELECT COALESCE(SUM(amount),0) n FROM garden_coin_events WHERE user_id=?').get(id).n
   if(sum!==coins)throw Error('Wallet reconciliation failed; repair aborted')
  }
  db.exec('COMMIT')
  return {wallets:wallets.size,legacyEvents:old.length,balancesUnchanged:true}
 }catch(error){db.exec('ROLLBACK');throw error}
}
