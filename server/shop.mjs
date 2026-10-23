import {randomBytes,randomUUID} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
const defaults=[
 {id:'scholarship-10',kind:'voucher',name:'Học bổng 10%',description:'Voucher học bổng 10% lớp Bình dân học Data.',price:null,enabled:false},
 {id:'frame-leaf',kind:'frame',name:'Mầm xanh',description:'Một vòng lá xanh cho hành trình học mỗi ngày.',price:150,enabled:true},
 {id:'frame-sun',kind:'frame',name:'Nắng vàng',description:'Khung ánh vàng dành cho một ngày rực rỡ.',price:250,enabled:true},
 {id:'frame-sky',kind:'frame',name:'Bầu trời',description:'Sắc xanh trong trẻo quanh ảnh đại diện của bạn.',price:250,enabled:true},
]
export function createShop(db){
 db.exec(`CREATE TABLE IF NOT EXISTS shop_products(id TEXT PRIMARY KEY,config TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS shop_orders(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,product_id TEXT NOT NULL,price INTEGER NOT NULL,code TEXT UNIQUE,created_at INTEGER NOT NULL,redeemed_at INTEGER,description TEXT NOT NULL DEFAULT '',UNIQUE(user_id,product_id));
 CREATE TABLE IF NOT EXISTS shop_equipped(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,frame TEXT NOT NULL);`)
 for(const p of defaults)db.prepare('INSERT OR IGNORE INTO shop_products(id,config) VALUES(?,?)').run(p.id,JSON.stringify(p))
 const products=()=>db.prepare('SELECT config FROM shop_products ORDER BY rowid').all().map(r=>JSON.parse(r.config))
 const frame=userId=>db.prepare('SELECT frame FROM shop_equipped WHERE user_id=?').get(userId)?.frame??null
 const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
 const admin=user=>{if(user?.role!=='admin')fail(403,'Chỉ quản trị viên được thực hiện thao tác này.')}
 const snapshot=user=>({products:products(),orders:user?db.prepare('SELECT id,product_id AS productId,price,code,created_at AS createdAt,redeemed_at AS redeemedAt,description FROM shop_orders WHERE user_id=? ORDER BY created_at DESC').all(user.id):[],coins:user?JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null')?.coins??0:null,frame:user?frame(user.id):null})
 return {frame,snapshot,
  configure(user,body){admin(user);const item=products().find(p=>p.id===body?.id)
   if(!item||!Number.isSafeInteger(body.price)||body.price<1||body.price>10000000||typeof body.description!=='string'||!body.description.trim()||body.description.length>1000||typeof body.enabled!=='boolean')fail(400,'Nhập giá DUA, mô tả và trạng thái hợp lệ.')
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...item,price:body.price,description:body.description.trim(),enabled:body.enabled}),item.id);return snapshot(user)
  },
  buy(user,body,now=Date.now()){
   const product=products().find(p=>p.id===body?.productId)
   if(!product?.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Sản phẩm chưa mở bán.')
   if(body.expectedPrice!==product.price)fail(409,'Giá sản phẩm vừa thay đổi. Tải lại cửa hàng trước khi đổi.')
   db.exec('BEGIN IMMEDIATE')
   try{
    if(db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,product.id))fail(409,'Bạn đã sở hữu món này.')
    const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id),garden=row?JSON.parse(row.state):initialGardenState()
    if(garden.coins<product.price)fail(409,'Bạn chưa đủ DUA để đổi món này.')
    const id=randomUUID(),code=product.kind==='voucher'?`DUA10-${randomBytes(16).toString('hex').toUpperCase()}`:null
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(user.id,'opening',garden.coins)
    garden.coins-=product.price;garden.version++;garden.history.unshift({event:`shop:${id}`,label:`Đổi ${product.name} · −${product.price} DUA`,at:now});garden.history=garden.history.slice(0,20)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(user.id,`shop:${id}`,-product.price,now)
    db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(user.id,JSON.stringify(garden))
    db.prepare('INSERT INTO shop_orders(id,user_id,product_id,price,code,created_at,description) VALUES(?,?,?,?,?,?,?)').run(id,user.id,product.id,product.price,code,now,product.description)
    db.exec('COMMIT');return {...snapshot(user),garden}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  equip(user,body){const id=body?.frame
   if(id!==null&&(!defaults.some(p=>p.id===id&&p.kind==='frame')||!db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,id)))fail(400,'Bạn chưa sở hữu khung này.')
   if(id===null)db.prepare('DELETE FROM shop_equipped WHERE user_id=?').run(user.id)
   else db.prepare('INSERT INTO shop_equipped(user_id,frame) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET frame=excluded.frame').run(user.id,id)
   return snapshot(user)
  },
  vouchers(user){admin(user);return {vouchers:db.prepare('SELECT o.id,o.code,o.created_at AS createdAt,o.redeemed_at AS redeemedAt,u.name,u.email FROM shop_orders o JOIN users u ON u.id=o.user_id WHERE o.code IS NOT NULL ORDER BY o.created_at DESC LIMIT 200').all()}},
  redeem(user,body,now=Date.now()){admin(user);if(typeof body?.code!=='string')fail(400,'Nhập mã voucher.')
   const order=db.prepare('SELECT id,redeemed_at FROM shop_orders WHERE code=?').get(body.code.trim().toUpperCase())
   if(!order)fail(404,'Không tìm thấy voucher.');if(order.redeemed_at)fail(409,'Voucher đã được sử dụng.')
   db.prepare('UPDATE shop_orders SET redeemed_at=? WHERE id=? AND redeemed_at IS NULL').run(now,order.id);return this.vouchers(user)
  },
 }
}
export async function handleShop({request,response,url,user,store,origin,json,readJson}){
 if(!url.pathname.startsWith('/api/shop'))return false
 try{
  if(request.method==='GET'&&url.pathname==='/api/shop'){json(response,200,store.shop.snapshot(user));return true}
  if(!user){json(response,401,{error:'Đăng nhập để mua sắm.'});return true}
  if(request.method==='GET'&&url.pathname==='/api/shop/vouchers'){json(response,200,store.shop.vouchers(user));return true}
  if(request.method!=='POST'){json(response,405,{error:'Phương thức không hợp lệ.'});return true}
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))){json(response,403,{error:'Yêu cầu không hợp lệ.'});return true}
  const operations={'/api/shop/buy':'buy','/api/shop/equip':'equip','/api/shop/configure':'configure','/api/shop/redeem':'redeem'},action=operations[url.pathname]
  if(!action){json(response,404,{error:'Không tìm thấy thao tác.'});return true}
  json(response,200,store.shop[action](user,await readJson(request,4096)));return true
 }catch(error){if(!error.status)throw error;json(response,error.status,{error:error.message});return true}
}
