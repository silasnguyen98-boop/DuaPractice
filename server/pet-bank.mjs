import {isDuaStarterStyle} from '../shared/data-outfits.mjs'
import {withCafeCompanions} from './blind-box.mjs'
import {randomUUID} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
import {duaAmount} from '../src/duaCurrency.mjs'
import {blindBoxCatalog,blindBoxSeries} from './blind-box.mjs'
export const petBankHour=3600000,petBankRateDenominator=400,petBankRateNumerator=10,petBankRatePerHour=petBankRateNumerator/petBankRateDenominator
const formatter=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}),formatDua=value=>formatter.format(duaAmount(value))
const MAX=BigInt(Number.MAX_SAFE_INTEGER)
const safe=(value,fail)=>{if(value<0n||value>MAX)fail(409,'Số DUA vượt giới hạn xử lý. Bạn liên hệ quản trị viên nhé.');return Number(value)}
// Hourly simple interest. Keep the /400 remainder scale for existing accounts.
// 10/400 = 2.5% per hour; fractional minor units are carried, never rounded away.
export function projectPetInterest(lots,interest=0,remainder=0,now=Date.now(),multiplier=1,rateNumerator=petBankRateNumerator){
 let numerator=BigInt(remainder),nextInterestAt=null
 const matured=[]
 for(const lot of lots){
  const hours=Math.max(0,Math.floor((now-lot.lastAccrual)/petBankHour))
  numerator+=BigInt(lot.principal)*BigInt(hours)*BigInt(multiplier)*BigInt(rateNumerator)
  const lastAccrual=lot.lastAccrual+hours*petBankHour
  if(hours)matured.push({id:lot.id,lastAccrual})
  if(lot.principal>0)nextInterestAt=Math.min(nextInterestAt??Infinity,lastAccrual+petBankHour)
 }
 return {interest:BigInt(interest)+numerator/BigInt(petBankRateDenominator),remainder:Number(numerator%BigInt(petBankRateDenominator)),nextInterestAt,matured}
}
export function createPetBank(db,{collection,companion,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS pet_bank_legacy_pets(id TEXT PRIMARY KEY,user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,species TEXT NOT NULL,name TEXT NOT NULL,created_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS pet_bank_accounts(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,card_id TEXT NOT NULL,interest INTEGER NOT NULL DEFAULT 0 CHECK(interest>=0),remainder INTEGER NOT NULL DEFAULT 0 CHECK(remainder>=0 AND remainder<400),PRIMARY KEY(user_id,card_id));
 CREATE TABLE IF NOT EXISTS pet_bank_lots(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,card_id TEXT NOT NULL,principal INTEGER NOT NULL CHECK(principal>0),last_accrual INTEGER NOT NULL,created_at INTEGER NOT NULL,FOREIGN KEY(user_id,card_id) REFERENCES pet_bank_accounts(user_id,card_id) ON DELETE CASCADE);
 CREATE INDEX IF NOT EXISTS pet_bank_lots_owner ON pet_bank_lots(user_id,card_id);
 CREATE TABLE IF NOT EXISTS pet_bank_operations(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,card_id TEXT NOT NULL,action TEXT NOT NULL,requested_amount INTEGER NOT NULL,amount INTEGER NOT NULL,created_at INTEGER NOT NULL,UNIQUE(user_id,request_id));
 CREATE INDEX IF NOT EXISTS pet_bank_operations_owner_time ON pet_bank_operations(user_id,created_at DESC);`)
 const ownerAccounts=db.prepare('SELECT card_id AS cardId,interest,remainder FROM pet_bank_accounts WHERE user_id=?')
 const ownerLots=db.prepare('SELECT card_id AS cardId,id,principal,last_accrual AS lastAccrual,created_at AS createdAt FROM pet_bank_lots WHERE user_id=?')
 const insertAccount=db.prepare('INSERT OR IGNORE INTO pet_bank_accounts(user_id,card_id) VALUES(?,?)')
 const insertLot=db.prepare('INSERT INTO pet_bank_lots(id,user_id,card_id,principal,last_accrual,created_at) VALUES(?,?,?,?,?,?)')
 const clearAccrual=db.prepare('UPDATE pet_bank_accounts SET interest=0,remainder=0 WHERE user_id=? AND card_id=?')
 const readVaults=userId=>{
  const accounts=new Map(ownerAccounts.all(userId).map(row=>[row.cardId,{...row,lots:[]}]))
  for(const lot of ownerLots.all(userId))accounts.get(lot.cardId)?.lots.push(lot)
  return accounts
 }
 const legacyFor=user=>{
  const pet=companion(user.id)
  if(pet?.species&&!pet.cardId){
   db.prepare('INSERT OR IGNORE INTO pet_bank_legacy_pets(id,user_id,species,name,created_at) VALUES(?,?,?,?,?)').run(randomUUID(),user.id,pet.species,pet.name,pet.createdAt??Date.now())
   db.prepare('UPDATE pet_bank_legacy_pets SET name=? WHERE user_id=? AND species=? AND name<>?').run(pet.name,user.id,pet.species,pet.name)
  }
  return db.prepare('SELECT id,species,name,created_at AS createdAt FROM pet_bank_legacy_pets WHERE user_id=?').get(user.id)
 }
 const petsFor=user=>{
  const real=collection(user.id),legacy=legacyFor(user),groups=new Map()
  for(const p of [...real.map(p=>({...p,legacy:false})),...(legacy?[{...legacy,legacy:true}]:[])].sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id))){
   const group=groups.get(p.species)
   if(group){group.cardIds.push(p.id);group.level++;group.capacity+=group.upgradeCapacity;continue}
   const card=blindBoxCatalog.find(c=>c.id===p.species),secret=!!card?.secret
   const series=blindBoxSeries[card?.series??'friends'],bank=series[secret?'secret':'common']
   const rateNumerator=series.rateNumerator??petBankRateNumerator
   groups.set(p.species,{...p,name:p.legacy?p.name:p.species==='sprout'?'Mầm Nhỏ':isDuaStarterStyle(p.species)?'Dứa':card?.name??'Bạn nhỏ',serial:null,legacy:p.legacy,level:1,secret,ratePerHour:rateNumerator*(secret?2:1)/petBankRateDenominator,rateNumerator,interestMultiplier:secret?2:1,upgradeCapacity:bank.upgradeCapacity,capacity:p.starter?100000:bank.capacity,cardIds:[p.id]})
  }
  return [...groups.values()]
 }
 const vaultData=(pet,vaults)=>{
  const rows=pet.cardIds.flatMap(id=>vaults.has(id)?[vaults.get(id)]:[])
  return {rows,interest:rows.reduce((n,r)=>n+BigInt(r.interest),0n),remainder:rows.reduce((n,r)=>n+r.remainder,0),lots:rows.flatMap(row=>row.lots)}
 }
 const readAccount=(pet,vaults,now)=>{
  const data=vaultData(pet,vaults),projected=projectPetInterest(data.lots,data.interest,data.remainder,now,pet.interestMultiplier,pet.rateNumerator),principal=safe(data.lots.reduce((sum,l)=>sum+BigInt(l.principal),0n),fail)
  return {cardId:pet.id,principal,capacity:pet.capacity,remainingCapacity:Math.max(0,pet.capacity-principal),interest:safe(projected.interest,fail),nextInterestAt:projected.nextInterestAt}
 }
 const gardenFor=user=>{const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id);return row?JSON.parse(row.state):initialGardenState()}
 const balances=(user,now,vaults=readVaults(user.id))=>{
  const pets=petsFor(user),accounts=pets.map(p=>readAccount(p,vaults,now))
  return {pets,accounts,totals:{principal:safe(accounts.reduce((sum,a)=>sum+BigInt(a.principal),0n),fail),interest:safe(accounts.reduce((sum,a)=>sum+BigInt(a.interest),0n),fail)}}
 }
 const snapshot=(user,now=Date.now())=>{
  const {pets,accounts,totals}=balances(user,now),active=companion(user.id)
  const operations=db.prepare('SELECT id,card_id AS cardId,action,amount,created_at AS createdAt FROM pet_bank_operations WHERE user_id=? ORDER BY created_at DESC,rowid DESC LIMIT 20').all(user.id).map(row=>({...row}))
  return {pets,accounts,operations,coins:gardenFor(user).coins,activeCardId:pets.find(p=>p.cardIds.includes(active?.cardId))?.id??(active?.species?pets.find(p=>p.legacy)?.id:null)??null,serverNow:now,ratePerHour:petBankRatePerHour,interestMode:'simple',hourMs:petBankHour,totals}
 }
 const settle=(user,pet,vaults,now)=>{
  insertAccount.run(user.id,pet.id)
  const data=vaultData(pet,vaults),lots=data.lots.sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id)),result=projectPetInterest(lots,data.interest,data.remainder,now,pet.interestMultiplier,pet.rateNumerator),interest=safe(result.interest,fail)
  for(const l of result.matured)db.prepare('UPDATE pet_bank_lots SET last_accrual=? WHERE id=? AND user_id=?').run(l.lastAccrual,l.id,user.id)
  for(const row of data.rows)clearAccrual.run(user.id,row.cardId)
  db.prepare('UPDATE pet_bank_accounts SET interest=?,remainder=? WHERE user_id=? AND card_id=?').run(interest,result.remainder,user.id,pet.id)
  return {interest,lots,principal:safe(lots.reduce((sum,l)=>sum+BigInt(l.principal),0n),fail)}
 }
 return {snapshot,summary:(user,now=Date.now())=>{
  const vaults=readVaults(user.id)
  return {totals:vaults.size?balances(user,now,vaults).totals:{principal:0,interest:0}}
 },
  selectLegacy(user,cardId){
   const pet=legacyFor(user);if(!pet||pet.id!==cardId)return false
   const previous=companion(user.id)
   const state=withCafeCompanions(previous,{...previous,name:pet.name,species:pet.species,careDays:3,cardId:pet.id,hidden:previous?.hidden??false,resting:false})
   db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(user.id,JSON.stringify(state));return true
  },
  act(user,body,now=Date.now()){
   const depositAll=body?.action==='depositAll',claimAll=body?.action==='claimAll',bulk=depositAll||claimAll
   if(!['deposit','withdraw','claim','claimAll','depositAll'].includes(body?.action)||(!bulk&&typeof body.cardId!=='string')||typeof body.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Yêu cầu gửi/rút DUA không hợp lệ.')
   const cardId=bulk?'':body.cardId,claiming=claimAll||body.action==='claim'
   const requested=claiming?0:body.amount
   if(!claiming&&(!Number.isSafeInteger(requested)||requested<1))fail(400,'Nhập số DUA lớn hơn 0, tối đa một chữ số thập phân.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
    if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
    const pets=petsFor(user),pet=bulk?null:pets.find(p=>p.cardIds.includes(cardId));if(!bulk&&!pet)fail(404,'Bé pet này không thuộc sở hữu của bạn.')
    const previous=db.prepare('SELECT id,card_id AS cardId,action,requested_amount AS requested,amount FROM pet_bank_operations WHERE user_id=? AND request_id=?').get(user.id,body.requestId)
    if(previous){
     if(previous.cardId!==cardId||previous.action!==body.action||previous.requested!==requested)fail(409,'Mã giao dịch đã được dùng cho một yêu cầu khác.')
     const result={...snapshot(user,now),garden:gardenFor(user),operation:{id:previous.id,action:previous.action,cardId:pet?.id??cardId,amount:previous.amount,alreadyProcessed:true}}
     db.exec('COMMIT');return result
    }
    const garden=gardenFor(user),id=randomUUID()
    if(!Number.isSafeInteger(garden.coins)||garden.coins<0)fail(409,'Ví DUA cần được kiểm tra trước khi giao dịch.')
    let amount=requested,change=0,event='',label=''
    const vaults=readVaults(user.id)
    if(depositAll){
     if(garden.coins<requested)fail(409,'Số dư ví đã thay đổi. Tải lại hũ để xem số DUA có thể gửi.')
     let remaining=requested
     for(const member of [...pets].sort((a,b)=>b.ratePerHour-a.ratePerHour)){
      const allocated=Math.min(remaining,readAccount(member,vaults,now).remainingCapacity)
      if(!allocated)continue
      insertAccount.run(user.id,member.id)
      insertLot.run(randomUUID(),user.id,member.id,allocated,now,now)
      remaining-=allocated
      if(!remaining)break
     }
     if(remaining)fail(409,'Hạn mức đã thay đổi. Tải lại hũ để xem số DUA có thể gửi.')
     change=-requested;event=`pet-bank:deposit-all:${id}`;label=`Gửi ${formatDua(requested)} DUA cho các bé giữ`
    }else if(claimAll){
     let gross=0n
     for(const member of pets){
      if(!readAccount(member,vaults,now).interest)continue
      gross+=BigInt(settle(user,member,vaults,now).interest)
      db.prepare('UPDATE pet_bank_accounts SET interest=0 WHERE user_id=? AND card_id=?').run(user.id,member.id)
     }
     if(!gross)fail(409,'Các bé chưa có lãi đủ để nhận.')
     const fee=gross/20n
     amount=safe(gross-fee,fail)
     change=amount;event=`pet-bank:interest-all:${id}`;label=`Nhận hết ${formatDua(amount)} DUA tiền lãi (phí ${formatDua(Number(fee))} DUA)`
    }else{
     const vault=settle(user,pet,vaults,now)
     if(body.action==='deposit'){
      if(vault.principal+requested>pet.capacity)fail(409,`Bé Lv.${pet.level} giữ tối đa ${formatDua(pet.capacity)} DUA. Bạn còn có thể gửi ${formatDua(Math.max(0,pet.capacity-vault.principal))} DUA.`)
      if(garden.coins<requested)fail(409,'Ví của bạn chưa đủ DUA để gửi.')
      safe(BigInt(vault.principal)+BigInt(requested),fail)
      insertLot.run(randomUUID(),user.id,pet.id,requested,now,now)
      change=-requested;event=`pet-bank:deposit:${id}`;label=`Gửi ${formatDua(requested)} DUA cho ${pet.name} giữ`
     }else if(body.action==='withdraw'){
      if(vault.principal<requested)fail(409,'Số DUA rút vượt quá tiền gốc bé đang giữ.')
      let remaining=requested
      for(const lot of vault.lots){
       const taken=Math.min(remaining,lot.principal);if(!taken)continue
       if(taken===lot.principal)db.prepare('DELETE FROM pet_bank_lots WHERE id=? AND user_id=?').run(lot.id,user.id)
       else db.prepare('UPDATE pet_bank_lots SET principal=principal-? WHERE id=? AND user_id=?').run(taken,lot.id,user.id)
       remaining-=taken;if(!remaining)break
      }
      change=requested;event=`pet-bank:return:${id}`;label=`Rút ${formatDua(requested)} DUA tiền gốc từ ${pet.name}`
     }else{
      amount=vault.interest;if(!amount)fail(409,'Bé chưa có lãi đủ để nhận. Lãi được cộng sau mỗi giờ gửi đủ nhé.')
      db.prepare('UPDATE pet_bank_accounts SET interest=0 WHERE user_id=? AND card_id=?').run(user.id,pet.id)
      change=amount;event=`pet-bank:interest:${id}`;label=`Nhận ${formatDua(amount)} DUA tiền lãi từ ${pet.name}`
     }
    }
    const coins=safe(BigInt(garden.coins)+BigInt(change),fail)
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(user.id,'opening',garden.coins)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(user.id,event,change,now)
    garden.coins=coins;garden.version++;garden.history.unshift({event,label,at:now});garden.history=garden.history.slice(0,20)
    db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(user.id,JSON.stringify(garden))
    db.prepare('INSERT INTO pet_bank_operations(id,user_id,request_id,card_id,action,requested_amount,amount,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id,user.id,body.requestId,cardId,body.action,requested,amount,now)
    const result={...snapshot(user,now),garden,operation:{id,cardId:pet?.id??cardId,action:body.action,amount,alreadyProcessed:false}}
    db.exec('COMMIT');return result
   }catch(error){db.exec('ROLLBACK');throw error}
  },
 }
}
