import {randomBytes,randomUUID} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
const defaults=[
 {id:'scholarship-5',kind:'voucher',name:'Học bổng 5%',description:'Học bổng 5% lớp Bình dân học Data · Quà điểm danh ngày 14.',price:null,enabled:false,rewardOnly:true},
 {id:'background-meadow',kind:'background',name:'Đồng cỏ bình yên',description:'Nền hồ sơ xanh dịu với những triền đồi và nắng sớm. Sở hữu vĩnh viễn.',price:8000,enabled:true},
 {id:'background-sunset',kind:'background',name:'Chiều nắng ấm',description:'Nền hồ sơ sắc đào, mặt trời và những ngọn đồi lúc hoàng hôn. Sở hữu vĩnh viễn.',price:12000,enabled:true},
 {id:'background-starlight',kind:'background',name:'Đêm ngàn sao',description:'Nền hồ sơ xanh tím với trăng và những vì sao. Sở hữu vĩnh viễn.',price:18000,enabled:true},
 {id:'plus-7d',kind:'membership',name:'Plus 1 ngày',description:'Kích hoạt EduLab Plus trong 1 ngày. Nếu đang có Plus, thời gian được cộng thêm vào hạn hiện tại.',price:50000,enabled:true},
 {id:'scholarship-10',kind:'voucher',name:'Học bổng 10%',description:'Voucher học bổng 10% lớp Bình dân học Data.',price:100000,enabled:true},
 {id:'frame-leaf',kind:'frame',name:'Mầm xanh',description:'Một vòng lá xanh cho hành trình học mỗi ngày.',price:5000,enabled:true},
 {id:'frame-sun',kind:'frame',name:'Nắng vàng',description:'Khung ánh vàng dành cho một ngày rực rỡ.',price:10000,enabled:true},
 {id:'frame-sky',kind:'frame',name:'Bầu trời',description:'Sắc xanh trong trẻo quanh ảnh đại diện của bạn.',price:15000,enabled:true},
]
export function createShop(db,rankingRewards){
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
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 db.exec('CREATE TABLE IF NOT EXISTS shop_backgrounds(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,background TEXT NOT NULL)')
 const background=userId=>db.prepare('SELECT background FROM shop_backgrounds WHERE user_id=?').get(userId)?.background??null
 const products=()=>[...db.prepare('SELECT config FROM shop_products ORDER BY rowid').all().map(r=>JSON.parse(r.config)),...(rankingRewards?.products??[])]
 const frame=(userId,now=Date.now())=>{const id=db.prepare('SELECT frame FROM shop_equipped WHERE user_id=?').get(userId)?.frame??null;return id?.startsWith('frame-champion-')&&!(rankingRewards?.expiry(userId,id)>now)?null:id}
 const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
 const admin=user=>{if(user?.role!=='admin')fail(403,'Chỉ quản trị viên được thực hiện thao tác này.')}
 const snapshot=user=>({products:products(),orders:user?db.prepare('SELECT id,product_id AS productId,price,code,created_at AS createdAt,redeemed_at AS redeemedAt,description,NULL AS expiresAt FROM shop_orders WHERE user_id=? UNION ALL SELECT id,product_id AS productId,price,NULL AS code,created_at AS createdAt,created_at AS redeemedAt,description,expires_at AS expiresAt FROM shop_membership_orders WHERE user_id=? ORDER BY createdAt DESC,expiresAt DESC,id DESC').all(user.id,user.id).concat(rankingRewards?.orders(user.id)??[],db.prepare("SELECT 'attendance:' || day AS id,CASE WHEN slot=14 THEN 'scholarship-5' ELSE 'scholarship-10' END AS productId,0 AS price,code,CAST(strftime('%s',day) AS INTEGER)*1000 AS createdAt,redeemed_at AS redeemedAt,reward || ' lớp Bình dân học Data' AS description FROM attendance_gifts WHERE user_id=? AND code IS NOT NULL").all(user.id)).sort((a,b)=>(b.expiresAt??b.createdAt)-(a.expiresAt??a.createdAt)):[],coins:user?JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null')?.coins??0:null,frame:user?frame(user.id):null,background:user?background(user.id):null})
 const charge=(user,product,id,now)=>{
    const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id),garden=row?JSON.parse(row.state):initialGardenState()
    if(garden.coins<product.price)fail(409,'Bạn chưa đủ DUA để đổi món này.')
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(user.id,'opening',garden.coins)
    garden.coins-=product.price;garden.version++;garden.history.unshift({event:`shop:${id}`,label:`Đổi ${product.name} · −${product.price} DUA`,at:now});garden.history=garden.history.slice(0,20)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(user.id,`shop:${id}`,-product.price,now)
    db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(user.id,JSON.stringify(garden))
    return garden
 }
 const buyMembership=(user,body,product,now)=>{
  if(typeof body.requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.requestId))fail(400,'Yêu cầu mua gói không hợp lệ. Tải lại cửa hàng rồi thử lại.')
  db.exec('BEGIN IMMEDIATE')
  try{
   const account=db.prepare('SELECT role,disabled,plus_expires_at AS plusExpiresAt,pro_expires_at AS proExpiresAt FROM users WHERE id=?').get(user.id)
   if(!account||account.disabled)fail(403,'Tài khoản không khả dụng.')
   const previous=db.prepare('SELECT product_id AS productId,expires_at AS expiresAt FROM shop_membership_orders WHERE user_id=? AND request_id=?').get(user.id,body.requestId)
   if(previous){if(previous.productId!==product.id)fail(409,'Yêu cầu mua không khớp sản phẩm.');const garden=JSON.parse(db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'null');db.exec('COMMIT');return {...snapshot(user),garden,membership:{expiresAt:previous.expiresAt,alreadyPurchased:true}}}
   if(!product.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Sản phẩm chưa mở bán.')
   if(body.expectedPrice!==product.price)fail(409,'Giá sản phẩm vừa thay đổi. Tải lại cửa hàng trước khi đổi.')
   if(body.expectedDurationDays!==1)fail(409,'Thời hạn gói đã đổi thành Plus 1 ngày. Tải lại cửa hàng trước khi đổi.')
   if(account.role==='admin'||account.role==='student'&&(account.proExpiresAt==null||account.proExpiresAt>now))fail(409,'Bạn đang có quyền Pro hoặc quản trị, không cần mua gói Plus.')
   if(account.role==='plus'&&account.plusExpiresAt==null)fail(409,'Bạn đã có Plus không giới hạn thời gian.')
   const expiresAt=Math.max(now,account.role==='plus'?account.plusExpiresAt:now)+86400000,id=randomUUID()
   const garden=charge(user,product,id,now)
   db.prepare('INSERT INTO shop_membership_orders(id,user_id,request_id,product_id,price,created_at,expires_at,description) VALUES(?,?,?,?,?,?,?,?)').run(id,user.id,body.requestId,product.id,product.price,now,expiresAt,product.description)
   db.prepare("UPDATE users SET role='plus',plus_expires_at=?,pro_granted_at=NULL,pro_expires_at=NULL,pro_duration_months=NULL,updated_at=? WHERE id=?").run(expiresAt,now,user.id)
   db.exec('COMMIT');return {...snapshot(user),garden,membership:{expiresAt,alreadyPurchased:false}}
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 return {frame,background,snapshot,
  claimRankingReward(user,body,now=Date.now()){if(!rankingRewards)fail(404,'Không tìm thấy phần thưởng.');const reward=rankingRewards.claim(user,body?.rewardId,now);return {...snapshot(user),reward}},
  configure(user,body){admin(user);const item=products().find(p=>p.id===body?.id)
   if(!item||item.rewardOnly||!Number.isSafeInteger(body.price)||body.price<1||body.price>10000000||typeof body.description!=='string'||!body.description.trim()||body.description.length>1000||typeof body.enabled!=='boolean')fail(400,'Nhập giá DUA, mô tả và trạng thái hợp lệ.')
   db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...item,price:body.price,description:body.description.trim(),enabled:body.enabled}),item.id);return snapshot(user)
  },
  buy(user,body,now=Date.now()){
   const product=products().find(p=>p.id===body?.productId)
   if(product?.kind==='membership')return buyMembership(user,body,product,now)
   if(product?.rewardOnly||!product?.enabled||!Number.isSafeInteger(product.price)||product.price<1)fail(400,'Sản phẩm chưa mở bán.')
   if(body.expectedPrice!==product.price)fail(409,'Giá sản phẩm vừa thay đổi. Tải lại cửa hàng trước khi đổi.')
   db.exec('BEGIN IMMEDIATE')
   try{
    if(db.prepare('SELECT id FROM shop_orders WHERE user_id=? AND product_id=?').get(user.id,product.id))fail(409,'Bạn đã sở hữu món này.')
    const id=randomUUID(),code=product.kind==='voucher'?`DUA10-${randomBytes(16).toString('hex').toUpperCase()}`:null
    const garden=charge(user,product,id,now)
    db.prepare('INSERT INTO shop_orders(id,user_id,product_id,price,code,created_at,description) VALUES(?,?,?,?,?,?,?)').run(id,user.id,product.id,product.price,code,now,product.description)
    db.exec('COMMIT');return {...snapshot(user),garden}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  equip(user,body,now=Date.now()){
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
export async function handleShop({request,response,url,user,store,origin,json,readJson}){
 if(!url.pathname.startsWith('/api/shop'))return false
 try{
  if(request.method==='GET'&&url.pathname==='/api/shop'){json(response,200,store.shop.snapshot(user));return true}
  if(!user){json(response,401,{error:'Đăng nhập để mua sắm.'});return true}
  if(request.method==='GET'&&url.pathname==='/api/shop/vouchers'){json(response,200,store.shop.vouchers(user));return true}
  if(request.method!=='POST'){json(response,405,{error:'Phương thức không hợp lệ.'});return true}
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))){json(response,403,{error:'Yêu cầu không hợp lệ.'});return true}
  const operations={'/api/shop/buy':'buy','/api/shop/equip':'equip','/api/shop/configure':'configure','/api/shop/redeem':'redeem','/api/shop/claim-ranking-reward':'claimRankingReward'},action=operations[url.pathname]
  if(!action){json(response,404,{error:'Không tìm thấy thao tác.'});return true}
  json(response,200,store.shop[action](user,await readJson(request,4096)));return true
 }catch(error){if(!error.status)throw error;json(response,error.status,{error:error.message});return true}
}
