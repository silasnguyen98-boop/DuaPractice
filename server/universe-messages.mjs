import {readFileSync} from 'node:fs'
import {randomInt,randomUUID} from 'node:crypto'
export const universeMessageCatalog=JSON.parse(readFileSync(new URL('./universe-message-catalog.json',import.meta.url),'utf8'))
export function pickUniverseMessage(index=randomInt(universeMessageCatalog.length)){
 if(!Number.isInteger(index)||index<0||index>=universeMessageCatalog.length)throw Error('Invalid message index')
 return universeMessageCatalog[index]
}
const dayStart=now=>Math.floor((now+7*3600000)/86400000)*86400000-7*3600000
export const UNIVERSE_DAILY_LIMIT=3
const columns='id,card_id AS cardId,title,body,prompt,theme,price,created_at AS createdAt'
// Keep receipt/ownership fields intact while showing the edited wording on saved cards.
const catalogById=new Map(universeMessageCatalog.map(card=>[card.id,card]))
const readableDraw=row=>{const card=catalogById.get(row.cardId);return card?{...row,title:card.title,body:card.body,prompt:card.prompt}:{...row}}
export function createUniverseMessages(db,{charge,snapshot,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS universe_message_draws(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,card_id TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL,prompt TEXT NOT NULL,theme TEXT NOT NULL,price INTEGER NOT NULL,created_at INTEGER NOT NULL,UNIQUE(user_id,request_id));CREATE INDEX IF NOT EXISTS universe_message_history ON universe_message_draws(user_id,created_at DESC)`)
 const status=(userId,now=Date.now())=>{
  const owned=new Set(db.prepare('SELECT DISTINCT card_id FROM universe_message_draws WHERE user_id=?').all(userId??null).map(r=>r.card_id))
  const collected=universeMessageCatalog.filter(c=>owned.has(c.id)).length,start=dayStart(now)
  const drawsToday=db.prepare('SELECT COUNT(*) AS count FROM universe_message_draws WHERE user_id=? AND created_at>=? AND created_at<?').get(userId??null,start,start+86400000).count,drawnToday=drawsToday>0,remainingToday=Math.min(Math.max(0,UNIVERSE_DAILY_LIMIT-drawsToday),universeMessageCatalog.length-collected)
  return {serverNow:now,total:universeMessageCatalog.length,collected,remaining:universeMessageCatalog.length-collected,completed:collected===universeMessageCatalog.length,drawnToday,drawsToday,dailyLimit:UNIVERSE_DAILY_LIMIT,remainingToday,canDraw:remainingToday>0,nextDrawAt:drawsToday>=UNIVERSE_DAILY_LIMIT?start+86400000:null}
 }
 return {status,
  collection:userId=>db.prepare(`SELECT ${columns} FROM universe_message_draws WHERE user_id=? ORDER BY created_at DESC,rowid DESC`).all(userId).map(readableDraw),
  buy(user,body,product,now){
   if(typeof body?.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Yêu cầu rút lá không hợp lệ. Bạn tải lại tiệm nhé.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
    if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
    const previous=db.prepare(`SELECT ${columns} FROM universe_message_draws WHERE user_id=? AND request_id=?`).get(user.id,body.requestId)
    if(previous){const garden=JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null');db.exec('COMMIT');return {...snapshot(user),garden,universeMessageStatus:status(user.id,now),messageDraw:readableDraw(previous),alreadyPurchased:true}}
    if(!product.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Bộ bài đang tạm nghỉ. Bạn ghé lại sau nhé.')
    if(body.expectedPrice!==product.price)fail(409,'Giá lá bài vừa thay đổi. Bạn xem lại giá trước khi rút nhé.')
    const availability=status(user.id,now)
    if(availability.completed)fail(409,'Bạn đã nhận đủ 366 thông điệp. Bạn có thể đọc lại toàn bộ bộ sưu tập nhé.')
    if(!availability.canDraw)fail(429,'Bạn đã rút đủ 3 thông điệp hôm nay. Hẹn bạn sau 00:00 ngày mai theo giờ Việt Nam nhé.')
    const owned=new Set(db.prepare('SELECT DISTINCT card_id FROM universe_message_draws WHERE user_id=?').all(user.id).map(r=>r.card_id)),available=universeMessageCatalog.filter(c=>!owned.has(c.id))
    const card=available[randomInt(available.length)],draw={id:randomUUID(),cardId:card.id,title:card.title,body:card.body,prompt:card.prompt,theme:card.theme,price:product.price,createdAt:now}
    const garden=charge(user,product,draw.id,now)
    db.prepare('INSERT INTO universe_message_draws(id,user_id,request_id,card_id,title,body,prompt,theme,price,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(draw.id,user.id,body.requestId,draw.cardId,draw.title,draw.body,draw.prompt,draw.theme,draw.price,now)
    db.exec('COMMIT');return {...snapshot(user),garden,universeMessageStatus:status(user.id,now),messageDraw:draw,alreadyPurchased:false}
   }catch(error){db.exec('ROLLBACK');throw error}
  },
 }
}
