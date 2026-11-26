import {convertLegacyDuaText,duaUnitVersion} from '../src/duaCurrency.mjs'
export function migrateDuaCurrency(db){
 db.exec('CREATE TABLE IF NOT EXISTS dua_currency_updates(id TEXT PRIMARY KEY)')
 if(db.prepare('SELECT 1 FROM dua_currency_updates WHERE id=?').get(duaUnitVersion))return
 db.exec('BEGIN IMMEDIATE')
 try{
  for(const row of db.prepare('SELECT user_id,state FROM gardens').all()){
   const state=JSON.parse(row.state);let changed=false
   const previous=state.coins??0,next=previous*10
   if(!Number.isSafeInteger(previous)||previous<0||!Number.isSafeInteger(next))throw Error('Invalid wallet during currency conversion')
   if(previous>0){
    state.coins=next;changed=true
   }
   for(const item of state.history??[]){const label=convertLegacyDuaText(item.label);if(label!==item.label){item.label=label;changed=true}}
   if(changed)db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),row.user_id)
  }
  for(const row of db.prepare('SELECT id,config FROM shop_products').all()){
   const config=JSON.parse(row.config),description=convertLegacyDuaText(config.description)
   if(description!==config.description)db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...config,description}),row.id)
  }
  for(const [table,fields] of [['attendance_gifts',['reward']],['notifications',['title','body']],['shop_orders',['description']],['shop_membership_orders',['description']]]){
   if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))continue
   for(const row of db.prepare(`SELECT rowid AS conversion_rowid,${fields.join(',')} FROM ${table}`).all()){
    const values=fields.map(key=>convertLegacyDuaText(row[key]))
    if(values.some((v,i)=>v!==row[fields[i]]))db.prepare(`UPDATE ${table} SET ${fields.map(key=>`${key}=?`).join(',')} WHERE rowid=?`).run(...values,row.conversion_rowid)
   }
  }
  for(const row of db.prepare('SELECT user_id,event,amount FROM garden_coin_events').all()){
   const next=row.amount*10;if(!Number.isSafeInteger(next))throw Error('Invalid legacy ledger amount')
   db.prepare('UPDATE garden_coin_events SET amount=? WHERE user_id=? AND event=?').run(next,row.user_id,row.event)
  }
  db.prepare('INSERT INTO dua_currency_updates VALUES(?)').run(duaUnitVersion)
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
