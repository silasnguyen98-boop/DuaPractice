import {randomUUID} from 'node:crypto'
import {CAFE_DRINKS} from '../shared/pet-cafe.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
export function createCafeTreats(db,{players,active,orders,now,fail,notify}){
 db.exec(`CREATE TABLE IF NOT EXISTS cafe_treats(id TEXT PRIMARY KEY,giver_id TEXT NOT NULL REFERENCES users(id),recipient_id TEXT NOT NULL REFERENCES users(id),request_id TEXT NOT NULL,item_id TEXT NOT NULL,price INTEGER NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined','cancelled')),order_id TEXT,UNIQUE(giver_id,request_id));CREATE INDEX IF NOT EXISTS cafe_treat_recipient ON cafe_treats(recipient_id,created_at);CREATE INDEX IF NOT EXISTS cafe_treat_giver ON cafe_treats(giver_id,created_at)`)
 const get=id=>db.prepare('SELECT * FROM cafe_treats WHERE id=?').get(id)
 const name=id=>db.prepare('SELECT COALESCE(display_name,name) name FROM users WHERE id=?').get(id)?.name??'Bạn trong quán'
 const blocked=(a,b)=>!!db.prepare('SELECT 1 FROM pet_social_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').get(a,b,b,a)
 const available=id=>db.prepare('SELECT disabled FROM users WHERE id=?').get(id)?.disabled===0
 const present=(user,t)=>({id:t.id,incoming:t.recipient_id===user.id,peerName:t.peer_name??name(t.recipient_id===user.id?t.giver_id:t.recipient_id),drinkId:t.item_id,price:t.price,expiresAt:t.expires_at,status:t.status==='pending'&&t.expires_at<=now()?'expired':t.status,orderId:t.order_id})
 const ping=t=>notify([t.giver_id,t.recipient_id])
 const own=(user,id)=>{const t=get(id);if(!t||![t.giver_id,t.recipient_id].includes(user.id))fail(404,'Không tìm thấy lời mời của bạn.');return t}
 return {
  list(user){active(user);return {serverNow:now(),garden:orders.wallet(user.id),treats:db.prepare('SELECT t.*,CASE WHEN t.giver_id=? THEN COALESCE(r.display_name,r.name) ELSE COALESCE(g.display_name,g.name) END AS peer_name FROM cafe_treats t JOIN users g ON g.id=t.giver_id JOIN users r ON r.id=t.recipient_id WHERE t.giver_id=? OR t.recipient_id=? ORDER BY t.created_at DESC,t.rowid DESC LIMIT 30').all(user.id,user.id,user.id).map(t=>present(user,t))}},
  create(user,body){
   active(user);const recipient=[...players.values()].find(p=>p.id===body?.targetId&&p.userId!==user.id),item=CAFE_DRINKS.find(d=>d.id===body?.drinkId)
   if(!recipient)fail(404,'Bạn này không còn trong quán.');if(!item||body.expectedPrice!==item.price)fail(409,'Món hoặc giá đã thay đổi. Bạn xem lại menu nhé.')
   if(typeof body.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Mã lời mời không hợp lệ.')
   if(blocked(user.id,recipient.userId)||!available(user.id)||!available(recipient.userId))fail(403,'Không thể mời tài khoản này.')
   const old=db.prepare('SELECT * FROM cafe_treats WHERE giver_id=? AND request_id=?').get(user.id,body.requestId)
   if(old){if(old.recipient_id!==recipient.userId||old.item_id!==item.id||old.price!==item.price)fail(409,'Mã lời mời đã dùng cho món khác.');return present(user,old)}
   if(db.prepare('SELECT COUNT(*) n FROM cafe_treats WHERE giver_id=? AND created_at>?').get(user.id,now()-60000).n>=5)fail(429,'Bạn đã mời nhiều món. Chờ một chút nhé.')
   if(db.prepare("SELECT COUNT(*) n FROM cafe_treats WHERE recipient_id=? AND status='pending' AND expires_at>?").get(recipient.userId,now()).n>=3)fail(409,'Bạn ấy đang có vài lời mời. Bạn chờ một chút nhé.')
   if(orders.wallet(user.id).coins<item.price)fail(409,'Bạn chưa đủ DUA để mời món này.')
   const id=randomUUID(),at=now();db.prepare("INSERT INTO cafe_treats(id,giver_id,recipient_id,request_id,item_id,price,created_at,expires_at,status) VALUES(?,?,?,?,?,?,?,?,'pending')").run(id,user.id,recipient.userId,body.requestId,item.id,item.price,at,at+120000)
   const t=get(id);ping(t);return present(user,t)
  },
  close(user,body){const t=own(user,body?.id),action=body?.action;if(action!=='decline'&&action!=='cancel')fail(400,'Thao tác không hợp lệ.');if(action==='decline'?t.recipient_id!==user.id:t.giver_id!==user.id)fail(403,'Bạn không có quyền xử lý lời mời này.');if(t.status==='accepted')fail(409,'Món đã được nhận.');if(t.status==='pending'){db.prepare('UPDATE cafe_treats SET status=? WHERE id=?').run(action==='decline'?'declined':'cancelled',t.id);ping(t)}return present(user,get(t.id))},
  redeem(user,body,validateSeat){
   const t=own(user,body?.treatId);if(t.recipient_id!==user.id)fail(403,'Chỉ người được mời mới nhận món.')
   if(t.status==='accepted'){const order=orders.receipt(user.id,t.order_id);if(!order)fail(404,'Không tìm thấy đơn món.');return {order,alreadyPurchased:true}}
   const item=CAFE_DRINKS.find(d=>d.id===t.item_id);if(body.drinkId!==t.item_id||body.expectedPrice!==t.price||!item||item.price!==t.price)fail(409,'Món hoặc giá đã thay đổi. Nhờ bạn mời lại nhé.')
   const result=orders.buy(user,{...body,requestId:`treat-${t.id}`},()=>{
    const current=get(t.id);if(current.status!=='pending'||current.expires_at<=now())fail(409,'Lời mời đã hết hạn hoặc kết thúc.')
    active(user);if(!players.has(t.giver_id))fail(409,'Người mời đã rời quán.');if(!available(t.giver_id)||!available(user.id)||blocked(t.giver_id,user.id))fail(403,'Không thể nhận lời mời này.')
    if(orders.wallet(t.giver_id).coins<t.price)fail(409,'Người mời không còn đủ DUA. Bạn nhờ người ấy kiểm tra ví nhé.')
    validateSeat()
   },now(),{treatId:t.id,payerId:t.giver_id,label:`Mời ${name(user.id)} · ${item.name} · −${formatDua(item.price)} DUA`,onPurchased:order=>db.prepare("UPDATE cafe_treats SET status='accepted',order_id=? WHERE id=?").run(order.id,t.id)})
   ping(get(t.id));return {order:result.order,alreadyPurchased:result.alreadyPurchased}
  },
 }
}
