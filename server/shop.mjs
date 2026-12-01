import {isDuaCharacter,outfitSlots,wornPieces} from '../shared/data-outfits.mjs'
import {createBlindBox,pickBlindBox,duaStarterCatalog} from './blind-box.mjs'
import {createUniverseMessages} from './universe-messages.mjs'
import {createPetBank} from './pet-bank.mjs'
import {duaMinor,formatDua} from '../src/duaCurrency.mjs'
import {readFileSync} from 'node:fs'
const duaPrices=JSON.parse(readFileSync(new URL('../src/duaPrices.json',import.meta.url),'utf8'))
import {randomBytes,randomUUID} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
const schoolFrameId='frame-hoc-gioi'
const schoolFrameStart=Date.parse('2026-11-19T00:00:00+07:00')
const schoolFrameEnd=Date.parse('2026-11-21T00:00:00+07:00')
const schoolFrameDescription='Khung avatar vĩnh viễn tặng người học nhân ngày Nhà giáo Việt Nam 20/11.'
const defaults=[
 ...duaStarterCatalog.outfits.map(item=>({...item,price:item.price===null?null:duaMinor(item.price),kind:'outfit',enabled:item.price!==null})),
 {id:'universe-message',kind:'message',name:'Thông điệp vũ trụ',description:'Rút một lá bài ngẫu nhiên để nhận một lời nhắn nhỏ. Bộ 366 thông điệp không trùng. Mỗi ngày rút tối đa 3 lá theo giờ Việt Nam. Lá đã rút được lưu để đọc lại.',price:duaPrices.shop['universe-message'],enabled:true},
 {id:'mystery-egg',kind:'pet',name:'Blind Box - Dứa & Friend',description:'Một túi, một người bạn bất ngờ. Bộ sưu tập 7 bé thường (14% mỗi bé) và 1 Secret (2%). Mở ngay, có thể trùng thẻ; mỗi lần mở độc lập.',price:duaPrices.shop['mystery-egg'],enabled:true},
 {id:'data-squad-box',kind:'pet',name:'Blind Box - Biệt Đội Data',description:'7 bé Dứa làm Data và 1 Secret Dứa Oracle. Mỗi bé thường 14%, Secret 2%; xé trùng để lên cấp.',price:duaPrices.shop['data-squad-box'],enabled:true},
 {id:'dreamers-box',kind:'pet',name:'Blind Box - Những kẻ mộng mơ',description:'The Dreamers gồm 7 bé Dứa và 1 Secret. Mỗi bé thường 14%, Secret 2%.',price:duaPrices.shop['dreamers-box'],enabled:true},
 {id:'fallen-box',kind:'pet',name:'Blind Box - Những kẻ phản diện',description:'The Fallen kể lại 8 câu chuyện về những bé Dứa từng đánh mất điều quý giá. Mỗi bé thường 14%, Secret 2%.',price:duaPrices.shop['fallen-box'],enabled:true},
 {id:'choice-box',kind:'pet',name:'Blind Box - Sự lựa chọn',description:'The Choice gồm 8 bé Dứa đứng trước những ngã rẽ khác nhau. Mỗi thẻ thường 14%, Secret 2%.',price:duaPrices.shop['choice-box'],enabled:true},
 {id:'noel-box',kind:'pet',name:'Blind Box - Dứa Đêm Noel',description:'7 bé Dứa hóa trang Giáng sinh và một Secret Nữ Hoàng Băng. Mở trùng để tăng hạn mức hũ DUA.',price:duaPrices.shop['noel-box'],enabled:true},
 {id:'scholarship-5',kind:'voucher',name:'Học bổng 5%',description:'Học bổng 5% lớp Bình dân học Data · Quà điểm danh ngày 14.',price:null,enabled:false,rewardOnly:true},
 {id:'background-meadow',kind:'background',name:'Đồng cỏ bình yên',description:'Nền hồ sơ xanh dịu với những triền đồi và nắng sớm. Sở hữu vĩnh viễn.',price:duaPrices.shop['background-meadow'],enabled:true},
 {id:'background-sunset',kind:'background',name:'Chiều nắng ấm',description:'Nền hồ sơ sắc đào, mặt trời và những ngọn đồi lúc hoàng hôn. Sở hữu vĩnh viễn.',price:duaPrices.shop['background-sunset'],enabled:true},
 {id:'background-starlight',kind:'background',name:'Đêm ngàn sao',description:'Nền hồ sơ xanh tím với trăng và những vì sao. Sở hữu vĩnh viễn.',price:duaPrices.shop['background-starlight'],enabled:true},
 {id:'plus-7d',kind:'membership',name:'Plus 1 ngày',description:'Kích hoạt EduLab Plus trong 1 ngày. Nếu đang có Plus, thời gian được cộng thêm vào hạn hiện tại.',price:duaPrices.shop['plus-7d'],enabled:false},
 {id:'scholarship-10',kind:'voucher',name:'Học bổng 10%',description:'Voucher học bổng 10% lớp Bình dân học Data.',price:duaPrices.shop['scholarship-10'],enabled:true},
 {id:schoolFrameId,kind:'frame',name:'Học Giỏi',description:schoolFrameDescription,price:null,enabled:false,rewardOnly:true,eventGift:true},
 {id:'frame-leaf',kind:'frame',name:'Mầm xanh',description:'Một vòng lá xanh cho hành trình học mỗi ngày.',price:duaPrices.shop['frame-leaf'],enabled:true},
 {id:'frame-sun',kind:'frame',name:'Nắng vàng',description:'Khung ánh vàng dành cho một ngày rực rỡ.',price:duaPrices.shop['frame-sun'],enabled:true},
 {id:'frame-sky',kind:'frame',name:'Bầu trời',description:'Sắc xanh trong trẻo quanh ảnh đại diện của bạn.',price:duaPrices.shop['frame-sky'],enabled:true},
]
export function createShop(db,rankingRewards){
 db.exec(`CREATE TABLE IF NOT EXISTS learning_companions(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,state TEXT NOT NULL)`)
 const companion=userId=>{
  const row=db.prepare('SELECT state FROM learning_companions WHERE user_id=?').get(userId)
  const state=row?JSON.parse(row.state):null
  if(state?.species!=='sprout'&&isDuaCharacter(state?.species))return {...state,name:'Dứa'}
  return state
 }

 db.exec(`CREATE TABLE IF NOT EXISTS shop_products(id TEXT PRIMARY KEY,config TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS shop_orders(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,product_id TEXT NOT NULL,price INTEGER NOT NULL,code TEXT UNIQUE,created_at INTEGER NOT NULL,redeemed_at INTEGER,description TEXT NOT NULL DEFAULT '',UNIQUE(user_id,product_id));
 CREATE TABLE IF NOT EXISTS shop_equipped(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,frame TEXT NOT NULL);`)
 db.exec(`CREATE TABLE IF NOT EXISTS shop_membership_orders(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,product_id TEXT NOT NULL,price INTEGER NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,description TEXT NOT NULL,UNIQUE(user_id,request_id))`)
 for(const p of defaults)db.prepare('INSERT OR IGNORE INTO shop_products(id,config) VALUES(?,?)').run(p.id,JSON.stringify(p))
 // Apply this price release once, including products already configured in production.
 db.exec('CREATE TABLE IF NOT EXISTS shop_catalog_updates(id TEXT PRIMARY KEY)')
 db.exec('BEGIN IMMEDIATE')
 try{
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get('20261025-scholarship-frame-prices')){
   for(const [id,price] of [['scholarship-10',100000],['frame-leaf',5000],['frame-sun',10000],['frame-sky',15000]]){
    const product=JSON.parse(db.prepare('SELECT config FROM shop_products WHERE id=?').get(id).config)
    db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...product,price,...(id==='scholarship-10'?{enabled:true}:{})}),id)
   }
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run('20261025-scholarship-frame-prices')
  }
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get('20261027-plus-one-day')){
   const product=JSON.parse(db.prepare('SELECT config FROM shop_products WHERE id=?').get('plus-7d').config)
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...product,name:'Plus 1 ngày',description:defaults.find(p=>p.id==='plus-7d').description}),'plus-7d')
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run('20261027-plus-one-day')
  }
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get(duaPrices.version)){
   for(const [id,price] of Object.entries(duaPrices.shop)){
    const row=db.prepare('SELECT config FROM shop_products WHERE id=?').get(id)
    if(row)db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...JSON.parse(row.config),price}),id)
   }
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(duaPrices.version)
  }
  const outfitPriceRelease='20261125-outfit-prices'
  if(!db.prepare('SELECT 1 FROM shop_catalog_updates WHERE id=?').get(outfitPriceRelease)){
   const update=db.prepare("UPDATE shop_products SET config=json_set(config,'$.price',?) WHERE id=?")
   for(const item of duaStarterCatalog.outfits){
    if(item.price!==null&&['top','bottom','accessory'].includes(item.slot))update.run(duaMinor(item.price),item.id)
   }
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(outfitPriceRelease)
  }
  const dreamersRelease='dreamers-box-500k'
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get(dreamersRelease)){
   const product=JSON.parse(db.prepare('SELECT config FROM shop_products WHERE id=?').get('dreamers-box').config)
   if(product.price===2000000){
    db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...product,price:duaPrices.shop['dreamers-box']}),product.id)
   }
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(dreamersRelease)
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get('20261107-blind-box-v1')){
  const row=db.prepare('SELECT config FROM shop_products WHERE id=?').get('mystery-egg'),old=JSON.parse(row.config),item=defaults.find(p=>p.id==='mystery-egg')
  db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...old,name:item.name,description:item.description}),'mystery-egg')
  db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run('20261107-blind-box-v1')
 }
 // Apply the requested collection name/price once; retain receipts and later admin edits.
 db.exec('BEGIN IMMEDIATE')
 try{
  const release='20261108-blind-box-dua-friend-200k'
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get(release)){
   const row=db.prepare('SELECT config FROM shop_products WHERE id=?').get('mystery-egg'),item=defaults.find(p=>p.id==='mystery-egg')
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...JSON.parse(row.config),name:item.name,price:item.price}),'mystery-egg')
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(release)
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 // Upgrade this product once without touching existing receipts or other prices.
 db.exec('BEGIN IMMEDIATE')
 try{
  const release='20261108-universe-366-daily-50k'
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get(release)){
   const item=defaults.find(p=>p.id==='universe-message'),old=JSON.parse(db.prepare('SELECT config FROM shop_products WHERE id=?').get(item.id).config)
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...old,price:item.price,description:item.description}),item.id)
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(release)
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 db.exec('BEGIN IMMEDIATE')
 try{
  const release='20261108-universe-3-per-day'
  if(!db.prepare('SELECT id FROM shop_catalog_updates WHERE id=?').get(release)){
   const row=db.prepare('SELECT config FROM shop_products WHERE id=?').get('universe-message'),item=defaults.find(p=>p.id==='universe-message')
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...JSON.parse(row.config),description:item.description}),item.id)
   db.prepare('INSERT INTO shop_catalog_updates(id) VALUES(?)').run(release)
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 db.exec('CREATE TABLE IF NOT EXISTS shop_backgrounds(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,background TEXT NOT NULL)')
 const background=userId=>db.prepare('SELECT background FROM shop_backgrounds WHERE user_id=?').get(userId)?.background??null
 const products=()=>[...db.prepare('SELECT config FROM shop_products ORDER BY rowid').all().map(r=>JSON.parse(r.config)),...(rankingRewards?.products??[])]
 const frame=(userId,now=Date.now())=>{const id=db.prepare('SELECT frame FROM shop_equipped WHERE user_id=?').get(userId)?.frame??null;return id?.startsWith('frame-champion-')&&!(rankingRewards?.expiry(userId,id)>now)?null:id}
 const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
 const admin=user=>{if(user?.role!=='admin')fail(403,'Chỉ quản trị viên được thực hiện thao tác này.')}
 const visibleProducts=()=>products().map(product=>product.kind==='membership'?{...product,enabled:false}:product)
 const ownsSet=(userId,set)=>blindBox.collection(userId).some(card=>card.species===set)
 const unlockedOutfits=userId=>{
  const cards=new Set(blindBox.collection(userId).map(card=>card.species))
  return duaStarterCatalog.outfits.filter(item=>item.set&&cards.has(item.set)).map(item=>item.id)
 }
 const snapshot=user=>({unlockedOutfits:user?unlockedOutfits(user.id):[],universeMessageStatus:universeMessages.status(user?.id),universeMessages:user?universeMessages.collection(user.id):[],collection:user?blindBox.collection(user.id):[],companion:user?companion(user.id):null,products:visibleProducts(),orders:user?db.prepare('SELECT id,product_id AS productId,price,code,created_at AS createdAt,redeemed_at AS redeemedAt,description,NULL AS expiresAt FROM shop_orders WHERE user_id=? UNION ALL SELECT id,product_id AS productId,price,NULL AS code,created_at AS createdAt,created_at AS redeemedAt,description,expires_at AS expiresAt FROM shop_membership_orders WHERE user_id=? ORDER BY createdAt DESC,expiresAt DESC,id DESC').all(user.id,user.id).concat(rankingRewards?.orders(user.id)??[],db.prepare("SELECT 'attendance:' || day AS id,CASE WHEN slot=14 THEN 'scholarship-5' ELSE 'scholarship-10' END AS productId,0 AS price,code,CAST(strftime('%s',day) AS INTEGER)*1000 AS createdAt,redeemed_at AS redeemedAt,reward || ' lớp Bình dân học Data' AS description FROM attendance_gifts WHERE user_id=? AND code IS NOT NULL").all(user.id)).sort((a,b)=>(b.expiresAt??b.createdAt)-(a.expiresAt??a.createdAt)):[],coins:user?JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null')?.coins??0:null,frame:user?frame(user.id):null,background:user?background(user.id):null})
 const charge=(user,product,id,now)=>{
    const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id),garden=row?JSON.parse(row.state):initialGardenState()
    if(garden.coins<product.price)fail(409,'Bạn chưa đủ DUA để đổi món này.')
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(user.id,'opening',garden.coins)
    garden.coins-=product.price;garden.version++;garden.history.unshift({event:`shop:${id}`,label:`Đổi ${product.name} · −${formatDua(product.price)} DUA`,at:now});garden.history=garden.history.slice(0,20)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(user.id,`shop:${id}`,-product.price,now)
    db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(user.id,JSON.stringify(garden))
    return garden
 }
 const blindBox=createBlindBox(db,{charge,companion,snapshot,fail})
 const universeMessages=createUniverseMessages(db,{charge,snapshot,fail})
 const petBank=createPetBank(db,{collection:blindBox.collection,companion,fail})
 const outfitById=new Map(duaStarterCatalog.outfits.map(item=>[item.id,item]))
 function outfitPet(userId,cardId){
  const state=companion(userId),targetId=cardId??state?.cardId
  const card=typeof targetId==='string'&&blindBox.collection(userId).find(item=>item.id===targetId&&isDuaCharacter(item.species))
  if(card)return {cardId:card.id,outfits:state?.outfits}
  if(cardId===undefined&&isDuaCharacter(state?.species)&&state.cardId)return state
  fail(409,'Chọn một bé Dứa Biệt Đội Data bạn sở hữu để mặc đồ.')
 }
 function savePieces(userId,pet,pieces){
  const outfits={...pet.outfits}
  if(Object.keys(pieces).length)outfits[pet.cardId]=pieces
  else delete outfits[pet.cardId]
  const state=companion(userId)??{name:'',species:null,careDays:0,lastCareDay:null,hidden:false,resting:false}
  db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify({...state,outfits}))
 }
 function saveOutfit(userId,pet,slot,id){
  const pieces=wornPieces(pet.outfits?.[pet.cardId])
  if(id===null)delete pieces[slot]
  else pieces[slot]=id
  savePieces(userId,pet,pieces)
 }
 const replayMembership=(user,body,product)=>{
  const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
  if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
  const previous=typeof body?.requestId==='string'&&db.prepare('SELECT product_id AS productId,expires_at AS expiresAt FROM shop_membership_orders WHERE user_id=? AND request_id=?').get(user.id,body.requestId)
  if(!previous)fail(409,'Tiệm DUA đã ngừng bán gói Plus.')
  if(previous.productId!==product.id)fail(409,'Yêu cầu mua không khớp sản phẩm.')
  const garden=JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null')
  return {...snapshot(user),garden,membership:{expiresAt:previous.expiresAt,alreadyPurchased:true}}
 }
 return {frame,background,snapshot,
  backfillSchoolFrames(now=Date.now()){
   if(now<schoolFrameStart||now>=schoolFrameEnd)return 0
   const eligible=db.prepare(`WITH visitors AS (
     SELECT user_id FROM daily_attendance WHERE day IN ('2026-11-19','2026-11-20')
     UNION SELECT id FROM users WHERE last_login_at BETWEEN ? AND ?
    ) SELECT v.user_id FROM visitors v JOIN users ON users.id=v.user_id
    WHERE users.disabled=0 AND NOT EXISTS (
     SELECT 1 FROM shop_orders WHERE id='teacher-day-2026:' || v.user_id
    )`).all(schoolFrameStart,now)
   return eligible.reduce((count,{user_id})=>count+Number(this.grantSchoolFrame(user_id,now)),0)
  },
  grantSchoolFrame(userId,now=Date.now()){
   if(now<schoolFrameStart||now>=schoolFrameEnd)return false
   const id=`teacher-day-2026:${userId}`
   db.exec('SAVEPOINT school_frame')
   try{
    const result=db.prepare(`INSERT INTO shop_orders(id,user_id,product_id,price,created_at,description)
     SELECT ?,id,?,0,?,? FROM users WHERE id=? AND disabled=0
     ON CONFLICT(id) DO NOTHING`).run(id,schoolFrameId,now,schoolFrameDescription,userId)
    if(result.changes){
     const publishedAt=db.prepare('UPDATE notification_clock SET value=MAX(value+1,?) WHERE id=1 RETURNING value').get(now).value
     db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
      VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(id,'Bạn vừa nhận khung Học Giỏi!',
       'Mừng ngày Nhà giáo Việt Nam 20/11! Khung Học Giỏi đã có trong Túi đồ của bạn và có thể dùng vĩnh viễn.',
       '/shop?tab=owned#frame-hoc-gioi','Dùng khung',userId,publishedAt,now,now)
    }
    db.exec('RELEASE school_frame')
    return Boolean(result.changes)
   }catch(error){
    db.exec('ROLLBACK TO school_frame')
    db.exec('RELEASE school_frame')
    throw error
   }
  },
  claimStarter:(user,body)=>blindBox.claimStarter(user,body),
  petBankSnapshot:(user,now)=>petBank.snapshot(user,now),
  petBankAct:(user,body,now)=>petBank.act(user,body,now),
  careCompanion(user,body,now=Date.now()){
   if(body?.action==='select'){if(petBank.selectLegacy(user,body.cardId))return snapshot(user);return blindBox.select(user,body.cardId)}
   db.exec('BEGIN IMMEDIATE')
   try{
    const pet=companion(user.id)
    if(!pet)fail(404,'Bạn chưa sở hữu trứng thú.')
    if(body?.action==='care'){
     const day=new Date(now+7*3600000).toISOString().slice(0,10)
     if(pet.lastCareDay!==day){pet.lastCareDay=day;pet.careDays=Math.min(3,pet.careDays+1);if(pet.careDays===3&&!pet.species)pet.species=pickBlindBox()}
    }else if(body?.action==='rename'){
     if(typeof body.name!=='string'||!body.name.trim()||[...body.name.trim()].length>24)fail(400,'Tên thú cần từ 1 đến 24 ký tự.')
     pet.name=body.name.trim()
    }else if(body?.action==='visibility'&&typeof body.hidden==='boolean')pet.hidden=body.hidden
    else if(body?.action==='rest'&&typeof body.resting==='boolean')pet.resting=body.resting
    else fail(400,'Thao tác chăm thú không hợp lệ.')
    db.prepare('UPDATE learning_companions SET state=? WHERE user_id=?').run(JSON.stringify(pet),user.id)
    db.exec('COMMIT');return snapshot(user)
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  claimRankingReward(user,body,now=Date.now()){if(!rankingRewards)fail(404,'Không tìm thấy phần thưởng.');const reward=rankingRewards.claim(user,body?.rewardId,now);return {...snapshot(user),reward}},
  configure(user,body){admin(user);const item=products().find(p=>p.id===body?.id)
   if(!item||item.kind==='membership'||item.set||item.rewardOnly||!Number.isSafeInteger(body.price)||body.price<1||body.price>10000000||typeof body.description!=='string'||!body.description.trim()||body.description.length>1000||typeof body.enabled!=='boolean')fail(400,'Nhập giá DUA, mô tả và trạng thái hợp lệ.')
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...item,price:body.price,description:body.description.trim(),enabled:body.enabled}),item.id);return snapshot(user)
  },
  buy(user,body,now=Date.now()){
   const product=products().find(p=>p.id===body?.productId)
   if(product?.kind==='membership')return replayMembership(user,body,product)
   if(product?.kind==='pet')return blindBox.buy(user,body,product,now)
   if(product?.kind==='message')return universeMessages.buy(user,body,product,now)
   if(product?.rewardOnly||!product?.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Sản phẩm chưa mở bán.')
   if(body.expectedPrice!==product.price)fail(409,'Giá sản phẩm vừa thay đổi. Tải lại cửa hàng trước khi đổi.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const clothing=outfitById.get(product.id)
    const pet=clothing?outfitPet(user.id,body.cardId):null
    if(db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,product.id))fail(409,'Bạn đã sở hữu món này.')
    const id=randomUUID(),code=product.kind==='voucher'?`DUA10-${randomBytes(16).toString('hex').toUpperCase()}`:null
    const garden=charge(user,product,id,now)
    db.prepare('INSERT INTO shop_orders(id,user_id,product_id,price,code,created_at,description) VALUES(?,?,?,?,?,?,?)').run(id,user.id,product.id,product.price,code,now,product.description)
    if(clothing&&pet)saveOutfit(user.id,pet,clothing.slot,clothing.id)
    db.exec('COMMIT');return {...snapshot(user),garden}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  equip(user,body,now=Date.now()){
   if(typeof body?.outfitSet==='string'){
    db.exec('BEGIN IMMEDIATE')
    try{
     const pieces=duaStarterCatalog.outfits.filter(item=>item.set===body.outfitSet)
     if(!pieces.length||!ownsSet(user.id,body.outfitSet))fail(400,'Bạn chưa mở khóa bộ đồ này.')
     const pet=outfitPet(user.id,body.cardId)
     savePieces(user.id,pet,{...wornPieces(pet.outfits?.[pet.cardId]),...Object.fromEntries(pieces.map(item=>[item.slot,item.id]))})
     db.exec('COMMIT')
    }catch(error){db.exec('ROLLBACK');throw error}
    return snapshot(user)
   }
   if(body&&Object.hasOwn(body,'outfit')){
    db.exec('BEGIN IMMEDIATE')
    try{
     const pet=outfitPet(user.id,body.cardId),id=body.outfit
     const item=outfitById.get(id),slot=id===null?(body.slot??'top'):item?.slot
     if(id!==null&&(!item||!(item.set?ownsSet(user.id,item.set):db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,id))))fail(400,'Bạn chưa sở hữu trang phục này.')
     if(!outfitSlots.includes(slot))fail(400,'Loại trang phục không hợp lệ.')
     saveOutfit(user.id,pet,slot,id)
     db.exec('COMMIT')
    }catch(error){db.exec('ROLLBACK');throw error}
    return snapshot(user)
   }

   if(body&&Object.hasOwn(body,'background')){
    const id=body.background
    if(id!==null&&(!defaults.some(p=>p.id===id&&p.kind==='background')||!db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,id)))fail(400,'Bạn chưa sở hữu nền hồ sơ này.')
    if(id===null)db.prepare('DELETE FROM shop_backgrounds WHERE user_id=?').run(user.id)
    else db.prepare('INSERT INTO shop_backgrounds(user_id,background) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET background=excluded.background').run(user.id,id)
    return snapshot(user)
   }
   const id=body?.frame
   const rewardFrame=rankingRewards?.products.some(p=>p.id===id)
   if(id!==null&&(rewardFrame?!(rankingRewards.expiry(user.id,id)>now):(!defaults.some(p=>p.id===id&&p.kind==='frame')||!db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,id))))fail(400,'Bạn chưa sở hữu khung này hoặc khung đã hết hạn.')
   if(id===null)db.prepare('DELETE FROM shop_equipped WHERE user_id=?').run(user.id)
   else db.prepare('INSERT INTO shop_equipped(user_id,frame) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET frame=excluded.frame').run(user.id,id)
   return snapshot(user)
  },
  vouchers(user){admin(user);return {vouchers:db.prepare(`SELECT o.id,o.code,o.created_at AS createdAt,o.redeemed_at AS redeemedAt,u.name,u.email FROM shop_orders o JOIN users u ON u.id=o.user_id WHERE o.code IS NOT NULL UNION ALL SELECT 'attendance:' || g.day,g.code,CAST(strftime('%s',g.day) AS INTEGER)*1000,g.redeemed_at,u.name,u.email FROM attendance_gifts g JOIN users u ON u.id=g.user_id WHERE g.code IS NOT NULL ORDER BY createdAt DESC LIMIT 200`).all()}},
  redeem(user,body,now=Date.now()){admin(user);if(typeof body?.code!=='string')fail(400,'Nhập mã voucher.')
   const order=db.prepare('SELECT id,redeemed_at FROM shop_orders WHERE code=?').get(body.code.trim().toUpperCase())
   if(!order){
    const gift=db.prepare('SELECT redeemed_at FROM attendance_gifts WHERE code=?').get(body.code.trim().toUpperCase())
    if(!gift)fail(404,'Không tìm thấy voucher.')
    if(gift.redeemed_at)fail(409,'Voucher đã được sử dụng.')
    db.prepare('UPDATE attendance_gifts SET redeemed_at=? WHERE code=? AND redeemed_at IS NULL').run(now,body.code.trim().toUpperCase());return this.vouchers(user)
   }if(order.redeemed_at)fail(409,'Voucher đã được sử dụng.')
   db.prepare('UPDATE shop_orders SET redeemed_at=? WHERE id=? AND redeemed_at IS NULL').run(now,order.id);return this.vouchers(user)
  },
 }
}
export async function handleShop({request,response,url,user,store,origin,json,readJson,refreshCompanion}){
 if(!url.pathname.startsWith('/api/shop'))return false
 try{
  if(request.method==='GET'&&url.pathname==='/api/shop'){json(response,200,store.shop.snapshot(user));return true}
  if(!user){json(response,401,{error:'Đăng nhập để mua sắm.'});return true}
  if(request.method==='GET'&&url.pathname==='/api/shop/pet-bank'){json(response,200,store.shop.petBankSnapshot(user));return true}
  if(request.method==='GET'&&url.pathname==='/api/shop/vouchers'){json(response,200,store.shop.vouchers(user));return true}
  if(request.method!=='POST'){json(response,405,{error:'Phương thức không hợp lệ.'});return true}
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))){json(response,403,{error:'Yêu cầu không hợp lệ.'});return true}
  const operations={'/api/shop/starter-pet':'claimStarter','/api/shop/pet-bank':'petBankAct','/api/shop/companion':'careCompanion','/api/shop/buy':'buy','/api/shop/equip':'equip','/api/shop/configure':'configure','/api/shop/redeem':'redeem','/api/shop/claim-ranking-reward':'claimRankingReward'},action=operations[url.pathname]
  if(!action){json(response,404,{error:'Không tìm thấy thao tác.'});return true}
  const body=await readJson(request,4096)
  if(action==='claimStarter'&&!['cafe','bank','outfit','garden'].includes(body?.feature)&&!duaStarterCatalog.starters.some(pet=>pet.id===body?.species)){
   json(response,400,{error:'Chọn một trong hai bé Dứa khởi đầu.'});return true
  }
  const value=store.shop[action](user,body)
  if((action==='equip'&&body&&(Object.hasOwn(body,'outfit')||Object.hasOwn(body,'outfitSet')))||(action==='buy'&&duaStarterCatalog.outfits.some(item=>item.id===body?.productId)))refreshCompanion?.(user)
  json(response,200,value);return true
 }catch(error){if(!error.status)throw error;json(response,error.status,{error:error.message});return true}
}
