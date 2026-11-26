import {randomUUID} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {CAFE_DRINKS,CAFE_DRINK_DURATION_MS} from '../shared/pet-cafe.mjs'
const columns='id,request_id AS requestId,item_id AS itemId,item_name AS itemName,price,table_id AS tableId,seat,created_at AS createdAt,expires_at AS expiresAt'
export function createCafeOrders(db,{fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS cafe_orders(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,item_id TEXT NOT NULL,item_name TEXT NOT NULL,price INTEGER NOT NULL,table_id TEXT NOT NULL,seat INTEGER NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,UNIQUE(user_id,request_id));CREATE INDEX IF NOT EXISTS cafe_orders_user ON cafe_orders(user_id,created_at DESC)`)
 if(!db.prepare('PRAGMA table_info(cafe_orders)').all().some(c=>c.name==='ended_at'))db.exec('ALTER TABLE cafe_orders ADD COLUMN ended_at INTEGER')
 db.exec('CREATE TABLE IF NOT EXISTS cafe_order_presence(order_id TEXT PRIMARY KEY REFERENCES cafe_orders(id) ON DELETE CASCADE,table_id TEXT,seat INTEGER)')
 const wallet=userId=>JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId)?.state??'null')??initialGardenState()
 return {wallet,
  receipt(userId,id){return db.prepare(`SELECT ${columns} FROM cafe_orders WHERE user_id=? AND id=?`).get(userId,id)},
  active(userId,now){return db.prepare(`SELECT o.id,o.item_id AS itemId,o.expires_at AS expiresAt,CASE WHEN p.order_id IS NULL THEN o.table_id ELSE p.table_id END AS tableId,CASE WHEN p.order_id IS NULL THEN o.seat ELSE p.seat END AS seat FROM cafe_orders o LEFT JOIN cafe_order_presence p ON p.order_id=o.id WHERE o.user_id=? AND o.ended_at IS NULL AND o.expires_at>? ORDER BY o.created_at DESC,o.rowid DESC LIMIT 1`).get(userId,now)},
  remember(id,tableId,seat){db.prepare('INSERT INTO cafe_order_presence VALUES(?,?,?) ON CONFLICT(order_id) DO UPDATE SET table_id=excluded.table_id,seat=excluded.seat').run(id,tableId??null,seat??null)},
  end(userId,now){db.prepare('UPDATE cafe_orders SET ended_at=? WHERE user_id=? AND ended_at IS NULL').run(now,userId)},
  buy(user,body,validateSeat,now,options={}){
   const payerId=options.payerId??user.id
   if(body?.requestId?.startsWith?.('treat-')&&!options.treatId)fail(400,'Mã đặt món dành riêng cho lời mời.')
   if(typeof body?.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Mã đặt món không hợp lệ. Bạn mở lại menu nhé.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const account=db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id)
    if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
    const previous=db.prepare(`SELECT ${columns} FROM cafe_orders WHERE user_id=? AND request_id=?`).get(user.id,body.requestId)
    if(previous){
     if(previous.itemId!==body.drinkId||previous.tableId!==body.tableId||previous.seat!==body.seat||previous.price!==body.expectedPrice)fail(409,'Mã đặt món đã dùng cho một đơn khác. Bạn kiểm tra lại nhé.')
     const garden=wallet(payerId);db.exec('COMMIT');return {order:{...previous},garden,alreadyPurchased:true}
    }
    const item=CAFE_DRINKS.find(i=>i.id===body.drinkId)
    if(!item||!Number.isSafeInteger(item.price)||item.price<1)fail(400,'Món này không có trong menu hoặc đang tạm nghỉ. Bạn chọn lại nhé.')
    if(body.expectedPrice!==item.price)fail(409,'Giá món vừa thay đổi. Bạn xem lại menu trước khi đặt nhé.')
    validateSeat()
    const garden=wallet(payerId)
    if(!Number.isSafeInteger(garden.coins)||garden.coins<item.price)fail(409,`Bạn chưa đủ DUA để đặt ${item.name}.`)
    if(payerId!==user.id){const payer=db.prepare('SELECT disabled FROM users WHERE id=?').get(payerId);if(!payer||payer.disabled)fail(403,'Tài khoản người mời không khả dụng.')}
    const order={id:randomUUID(),requestId:body.requestId,itemId:item.id,itemName:item.name,price:item.price,tableId:body.tableId,seat:body.seat,createdAt:now,expiresAt:now+CAFE_DRINK_DURATION_MS}
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(payerId,'opening',garden.coins)
    garden.coins-=item.price;garden.version=(garden.version??0)+1;garden.history.unshift({event:`cafe:${order.id}`,label:options.label??`Đặt ${item.name} · −${formatDua(item.price)} DUA`,at:now});garden.history=garden.history.slice(0,20)
    db.prepare('UPDATE cafe_orders SET ended_at=? WHERE user_id=? AND ended_at IS NULL').run(now,user.id)
    db.prepare('INSERT INTO cafe_orders(id,user_id,request_id,item_id,item_name,price,table_id,seat,created_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(order.id,user.id,order.requestId,item.id,item.name,item.price,order.tableId,order.seat,now,order.expiresAt)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(payerId,`cafe:${order.id}`,-item.price,now)
    db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(payerId,JSON.stringify(garden))
    options.onPurchased?.(order)
    db.exec('COMMIT');return {order,garden,alreadyPurchased:false}
   }catch(error){db.exec('ROLLBACK');throw error}
  },
 }
}
