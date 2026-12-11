import {isDuaCharacter} from '../shared/data-outfits.mjs'
import {readFileSync} from 'node:fs'
import {randomInt,randomUUID} from 'node:crypto'
export const blindBoxCatalog=JSON.parse(readFileSync(new URL('../src/blindBoxCatalog.json',import.meta.url),'utf8'))
export const duaStarterCatalog=JSON.parse(readFileSync(new URL('../src/duaStarterCatalog.json',import.meta.url),'utf8'))
export const blindBoxSeries=JSON.parse(readFileSync(new URL('../src/blindBoxSeries.json',import.meta.url),'utf8'))
const cardsBySeries=new Map(Object.keys(blindBoxSeries).map(series=>[series,blindBoxCatalog.filter(card=>(card.series??'friends')===series)]))
const largestPurchase=50000
export const cafeCompanionSlot = species => isDuaCharacter(species) ? 'cafeCharacter' : 'cafePet'

export function withCafeCompanions(previous, selected) {
 const line = {cafeCharacter:previous?.cafeCharacter,cafePet:previous?.cafePet}
 if(previous?.species) line[cafeCompanionSlot(previous.species)] = {species:previous.species,name:previous.name,cardId:previous.cardId}
 line[cafeCompanionSlot(selected.species)] = {species:selected.species,name:selected.name,cardId:selected.cardId}
 return {...selected,...line,outfits:previous?.outfits}
}

export function pickBlindBox(roll=randomInt(100),series='friends'){
 if(!Number.isInteger(roll)||roll<0||roll>=100)throw Error('Invalid blind box roll')
 let upper=0
 const cards=cardsBySeries.get(series);if(cards?.reduce((n,c)=>n+c.chance,0)!==100)throw Error('Invalid blind box series');return cards.find(card=>roll<(upper+=card.chance)).id
}
export const personalityMascotRequest = 'quiz:personality:reward'
export function grantPersonalityMascot(db,userId,species,now=Date.now()){
 db.prepare(`INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at,product_id,after_bank_merge)
  VALUES(?,?,?,?,0,?,'personality-reward',1) ON CONFLICT(user_id,request_id) DO NOTHING`)
  .run(randomUUID(),userId,personalityMascotRequest,species,now)
}
export function createBlindBox(db,{charge,companion,snapshot,summary,balance,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS blind_box_pulls(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,species TEXT NOT NULL,price INTEGER NOT NULL,created_at INTEGER NOT NULL,UNIQUE(user_id,request_id))`)
 db.exec(`CREATE TABLE IF NOT EXISTS starter_pets(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,id TEXT NOT NULL UNIQUE,created_at INTEGER NOT NULL)`)
 if(!db.prepare('PRAGMA table_info(starter_pets)').all().some(c=>c.name==='species'))db.exec("ALTER TABLE starter_pets ADD COLUMN species TEXT NOT NULL DEFAULT 'sprout'")
 if(!db.prepare('PRAGMA table_info(blind_box_pulls)').all().some(c=>c.name==='product_id'))db.exec("ALTER TABLE blind_box_pulls ADD COLUMN product_id TEXT NOT NULL DEFAULT 'mystery-egg'")
 db.exec(`CREATE TABLE IF NOT EXISTS blind_box_batches(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,product_id TEXT NOT NULL,pulls TEXT NOT NULL,PRIMARY KEY(user_id,request_id))`)
 if(!db.prepare('PRAGMA table_info(blind_box_pulls)').all().some(c=>c.name==='after_bank_merge'))db.exec('ALTER TABLE blind_box_pulls ADD COLUMN after_bank_merge INTEGER NOT NULL DEFAULT 0')
 db.exec('CREATE INDEX IF NOT EXISTS blind_box_pulls_owner_species ON blind_box_pulls(user_id,species)')
 const starter=userId=>{const r=db.prepare('SELECT id,species,created_at AS createdAt FROM starter_pets WHERE user_id=?').get(userId);return r?[{...r,price:0,starter:true}]:[]}
 const collection=userId=>db.prepare('SELECT id,species,price,created_at AS createdAt,after_bank_merge AS afterBankMerge FROM blind_box_pulls WHERE user_id=? ORDER BY created_at DESC,rowid DESC').all(userId).concat(starter(userId))
 const insertPull=db.prepare('INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at,product_id,after_bank_merge) VALUES(?,?,?,?,?,?,?,1)')
 const countSpecies=db.prepare('SELECT species,count(*) AS n FROM blind_box_pulls WHERE user_id=? GROUP BY species')
 const speciesCounts=userId=>Object.fromEntries(countSpecies.all(userId).map(row=>[row.species,row.n]))
 const equip=(userId,card)=>{
  const previous=companion(userId)
  const state=withCafeCompanions(previous,{name:card.species==='sprout'?'Mầm Nhỏ':isDuaCharacter(card.species)?'Dứa':blindBoxCatalog.find(c=>c.id===card.species).name,species:card.species,careDays:3,lastCareDay:null,hidden:previous?.hidden??false,resting:false,createdAt:card.createdAt,cardId:card.id})
  db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify(state))
 }
 return {collection,equip,speciesCounts,
  claimStarter(user,body,now=Date.now()){
   db.exec('BEGIN IMMEDIATE')
   try{
    const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
    if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
    let card=starter(user.id)[0]
    const autoFor=body?.feature
    if(autoFor){
     if(!['cafe','bank','outfit','garden'].includes(autoFor))fail(400,'Tính năng nhận bé không hợp lệ.')
     const active=companion(user.id),owned=collection(user.id)
     const eligible=autoFor==='outfit'?item=>isDuaCharacter(item.species):item=>!!item.species
     const existing=owned.find(eligible)
     if(eligible(active??{})||existing||card){
      if((autoFor==='cafe'||autoFor==='garden')&&!active?.species)equip(user.id,existing??card)
      db.exec('COMMIT');return snapshot(user)
     }
    }
    if(!autoFor&&body?.species&&!duaStarterCatalog.starters.some(pet=>pet.id===body.species))fail(400,'Chọn một bộ trang phục khởi đầu.')
    if(!autoFor&&!card&&body?.species&&collection(user.id).some(item=>isDuaCharacter(item.species))){
     db.exec('COMMIT');return snapshot(user)
    }
    const newChoice=!autoFor&&!card&&Boolean(body?.species)
    if(!card){
     const species=autoFor?'data-starter-lime':body?.species??'sprout'
     if(species!=='sprout'&&!duaStarterCatalog.starters.some(pet=>pet.id===species))fail(400,'Chọn một trong hai bé Dứa khởi đầu.')
     card={id:randomUUID(),species,createdAt:now}
     db.prepare('INSERT INTO starter_pets(user_id,id,created_at,species) VALUES(?,?,?,?)').run(user.id,card.id,now,species)
    }
    if(newChoice||!companion(user.id)?.species)equip(user.id,card)
    db.exec('COMMIT');return snapshot(user)
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  buy(user,body,product,now){
   const requested=body.quantity??1,maximum=requested==='max'
   if(!maximum&&![1,10].includes(requested))fail(400,'Chọn xé 1 hoặc 10 túi, hoặc xé tối đa.')
   const resultSnapshot=maximum||body.compact===true?summary:snapshot
   if(typeof body.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Yêu cầu mở túi không hợp lệ. Vui lòng tải lại tiệm.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
    if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
    const batch=db.prepare('SELECT product_id AS productId,pulls FROM blind_box_batches WHERE user_id=? AND request_id=?').get(user.id,body.requestId)
    if(batch){
     const stored=JSON.parse(batch.pulls)
     if(batch.productId!==product.id)fail(409,'Mã xé túi đã dùng cho bộ khác.')
     if(maximum ? Array.isArray(stored)||stored.quantity!==body.expectedQuantity : !Array.isArray(stored)||stored.length!==requested)fail(409,'Mã xé túi đã dùng cho số lượng khác.')
     db.exec('COMMIT')
     return {...resultSnapshot(user),...(maximum?stored:{pull:stored[0],pulls:stored}),alreadyPurchased:true}
    }
    const previous=db.prepare('SELECT id,species,price,product_id AS productId,created_at AS createdAt FROM blind_box_pulls WHERE user_id=? AND request_id=?').get(user.id,body.requestId)
    if(previous){if(requested!==1)fail(409,'Mã xé túi đã dùng cho số lượng khác.');if(previous.productId!==product.id)fail(409,'Mã xé túi đã dùng cho bộ khác.');db.exec('COMMIT');return {...resultSnapshot(user),pull:previous,alreadyPurchased:true}}
    if(!product.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Túi mù chưa mở bán.')
    if(body.expectedPrice!==product.price)fail(409,'Giá sản phẩm vừa thay đổi. Tải lại cửa hàng trước khi đổi.')
    const series=Object.keys(blindBoxSeries).find(key=>blindBoxSeries[key].productId===product.id)
    if(!series)fail(400,'Không tìm thấy bộ sưu tập của túi mù.')
    const quantity=maximum?Math.floor(balance(user.id)/product.price):requested
    if(maximum&&quantity!==body.expectedQuantity)fail(409,'Số dư đã đổi. Hãy kiểm tra lại số túi trước khi xác nhận.')
    if(!Number.isSafeInteger(quantity)||quantity<1)fail(409,'Bạn chưa đủ DUA để mở túi.')
    if(quantity>largestPurchase)fail(409,'Số túi vượt quá 50.000 trong một lượt. Bạn có thể xé nhiều lượt.')
    const spent=quantity*product.price
    const pulls=[],groups=new Map()
    let garden=maximum?charge(user,{...product,price:spent,name:`${product.name} × ${quantity}`},randomUUID(),now):undefined
    const autoEquip=series!=='data'&&!companion(user.id)?.species
    for(let i=0;i<quantity;i++){
     const card={id:randomUUID(),species:pickBlindBox(undefined,series),price:product.price,createdAt:now}
     if(!maximum)garden=charge(user,product,card.id,now)
     insertPull.run(card.id,user.id,i===0?body.requestId:`${body.requestId}:${i}`,card.species,card.price,now,product.id)
     if(i===0&&autoEquip)equip(user.id,card)
     if(maximum){
      const group=groups.get(card.species)
      if(group)group.count++
      else groups.set(card.species,{pull:card,count:1})
     }else pulls.push(card)
    }
    const grouped=[...groups.values()]
    const result=maximum?{pull:grouped[0].pull,groups:grouped,quantity,spent}:{pull:pulls[0],pulls,quantity,spent}
    db.prepare('INSERT INTO blind_box_batches VALUES(?,?,?,?)').run(user.id,body.requestId,product.id,JSON.stringify(maximum?result:pulls))
    db.exec('COMMIT');return {...resultSnapshot(user),garden,...result,alreadyPurchased:false}
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  select(user,id){const card=collection(user.id).find(c=>c.id===id);if(!card)fail(404,'Bạn chưa sở hữu thẻ này.');if(duaStarterCatalog.outfits.some(item=>item.set===card.species))fail(400,'Mặc bộ này trong Trang phục.');equip(user.id,card);return snapshot(user)}
 }
}
