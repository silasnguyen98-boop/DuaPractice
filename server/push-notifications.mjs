import webPush from 'web-push'
import {createHash, randomUUID} from 'node:crypto'

const digest=value=>createHash('sha256').update(value).digest('hex')
const audienceFor=role=>role==='student'?'pro':role==='guest'?'free':role==='admin'?'admin':'visitor'
export function validatePushSubscription(value) {
  const endpoint=value?.endpoint
  if(typeof endpoint!=='string'||endpoint.length>2048)throw Error('Địa chỉ nhận thông báo không hợp lệ.')
  const url=new URL(endpoint)
  const host=url.hostname
  // Only browser-vendor push services; never allow arbitrary server-side requests.
  const trusted=host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||host.endsWith('.push.services.mozilla.com')||host==='web.push.apple.com'||host.endsWith('.push.apple.com')||host.endsWith('.notify.windows.com')
  if(!trusted||url.protocol!=='https:'||url.port||url.username||url.password||url.hash)throw Error('Dịch vụ nhận thông báo chưa được hỗ trợ.')
  const {p256dh,auth}=value.keys??{}
  if(typeof p256dh!=='string'||!/^[\w-]{87}$/.test(p256dh)||Buffer.from(p256dh,'base64url').length!==65||Buffer.from(p256dh,'base64url')[0]!==4||typeof auth!=='string'||!/^[\w-]{22}$/.test(auth)||Buffer.from(auth,'base64url').length!==16)throw Error('Khóa nhận thông báo không hợp lệ.')
  return {endpoint:url.href,keys:{p256dh,auth}}
}

export function createPushNotifications({db,origin,send=webPush.sendNotification,now=Date.now,log=console}) {
  db.exec(`CREATE TABLE IF NOT EXISTS push_settings(id INTEGER PRIMARY KEY CHECK(id=1), public_key TEXT NOT NULL, private_key TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS push_subscriptions(
      id TEXT PRIMARY KEY,endpoint TEXT NOT NULL UNIQUE,payload TEXT NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      session_hash TEXT NOT NULL REFERENCES sessions(token_hash) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,test_at INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS push_user ON push_subscriptions(user_id);
    CREATE TABLE IF NOT EXISTS push_outbox(
      id INTEGER PRIMARY KEY AUTOINCREMENT,subscription_id TEXT NOT NULL REFERENCES push_subscriptions(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,event_id TEXT NOT NULL,created_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,next_at INTEGER NOT NULL DEFAULT 0,lease TEXT,locked_until INTEGER NOT NULL DEFAULT 0,
      UNIQUE(subscription_id,kind,event_id));
    CREATE INDEX IF NOT EXISTS push_pending ON push_outbox(next_at,locked_until);
    DROP TRIGGER IF EXISTS push_notification_insert;
    DROP TRIGGER IF EXISTS push_notification_publish;
    CREATE TRIGGER push_notification_insert AFTER INSERT ON notifications WHEN NEW.published_at IS NOT NULL
      AND NEW.link<>'/profile#badges' AND NOT (NEW.link='/shop' AND NEW.cta_label='Nhận quà') BEGIN
      INSERT OR IGNORE INTO push_outbox(subscription_id,kind,event_id,created_at)
        SELECT p.id,'notification',NEW.id,NEW.published_at FROM push_subscriptions p JOIN users u ON u.id=p.user_id
        WHERE u.disabled=0 AND ((NEW.recipient_user_id IS NOT NULL AND NEW.recipient_user_id=u.id) OR
          (NEW.recipient_user_id IS NULL AND (NEW.audience='all' OR NEW.audience=CASE u.role WHEN 'student' THEN 'pro' WHEN 'guest' THEN 'free' WHEN 'admin' THEN 'admin' ELSE 'visitor' END)));
    END;
    CREATE TRIGGER push_notification_publish AFTER UPDATE OF published_at ON notifications WHEN OLD.published_at IS NULL AND NEW.published_at IS NOT NULL
      AND NEW.link<>'/profile#badges' AND NOT (NEW.link='/shop' AND NEW.cta_label='Nhận quà') BEGIN
      INSERT OR IGNORE INTO push_outbox(subscription_id,kind,event_id,created_at)
        SELECT p.id,'notification',NEW.id,NEW.published_at FROM push_subscriptions p JOIN users u ON u.id=p.user_id
        WHERE u.disabled=0 AND ((NEW.recipient_user_id IS NOT NULL AND NEW.recipient_user_id=u.id) OR
          (NEW.recipient_user_id IS NULL AND (NEW.audience='all' OR NEW.audience=CASE u.role WHEN 'student' THEN 'pro' WHEN 'guest' THEN 'free' WHEN 'admin' THEN 'admin' ELSE 'visitor' END)));
    END;
    CREATE TRIGGER IF NOT EXISTS push_inbox_insert AFTER INSERT ON inbox_messages BEGIN
      INSERT OR IGNORE INTO push_outbox(subscription_id,kind,event_id,created_at)
        SELECT p.id,'inbox',CAST(NEW.id AS TEXT),NEW.at FROM push_subscriptions p JOIN users u ON u.id=p.user_id
        WHERE u.disabled=0 AND u.id<>NEW.sender_id AND
          ((NEW.from_admin=1 AND NEW.user_id=u.id) OR (NEW.from_admin=0 AND u.role='admin'));
    END;`)
  if(!db.prepare('SELECT 1 FROM push_settings WHERE id=1').get()) {
    const keys=webPush.generateVAPIDKeys()
    db.prepare('INSERT OR IGNORE INTO push_settings VALUES(1,?,?)').run(keys.publicKey,keys.privateKey)
  }
  const keys=db.prepare('SELECT public_key,private_key FROM push_settings WHERE id=1').get()
  const options={vapidDetails:{subject:'mailto:datalab@duaedu.net',publicKey:keys.public_key,privateKey:keys.private_key},TTL:86400,timeout:10000,urgency:'normal'}
  let running=null,stopped=false
  const removeJob=id=>db.prepare('DELETE FROM push_outbox WHERE id=?').run(id)
  function payloadFor(job) {
    if(job.kind==='test')return {title:'Đã bật thông báo DuaEdu',body:'Thiết bị này đã sẵn sàng nhận thông báo mới và tin nhắn riêng.',url:'/?push=notifications',tag:'duaedu-test'}
    if(job.kind==='notification') {
      const n=db.prepare('SELECT * FROM notifications WHERE id=? AND published_at IS NOT NULL').get(job.event_id)
      // Badges and reward claims remain in the feed, including jobs queued before this policy.
      if(n&&(n.link==='/profile#badges'||(n.link==='/shop'&&n.cta_label==='Nhận quà')))return null
      if(!n||(n.recipient_user_id?n.recipient_user_id!==job.user_id:!['all',audienceFor(job.role)].includes(n.audience)))return null
      if(db.prepare('SELECT 1 FROM notification_views WHERE notification_id=? AND user_id=?').get(n.id,job.user_id)||n.published_at<=(db.prepare('SELECT read_through FROM notification_reads WHERE user_id=?').get(job.user_id)?.read_through??0))return null
      return {title:n.title,body:n.body.slice(0,180),url:'/?push=notifications',tag:'notification-'+n.id}
    }
    const m=db.prepare('SELECT * FROM inbox_messages WHERE id=?').get(job.event_id)
    if(!m||m.sender_id===job.user_id||!(m.from_admin?m.user_id===job.user_id:job.role==='admin'))return null
    if(m.id<=(db.prepare('SELECT last_id FROM inbox_reads WHERE viewer_id=? AND user_id=?').get(job.user_id,m.user_id)?.last_id??0))return null
    return {title:'Tin nhắn riêng mới',body:'Bạn có tin nhắn mới trên DuaEdu. Nhấn để mở cuộc trò chuyện.',url:'/?push=inbox',tag:'inbox-'+m.user_id}
  }
  async function drain() {
    db.prepare('DELETE FROM push_outbox WHERE created_at<? OR attempts>=5').run(now()-86400000)
    db.prepare('DELETE FROM push_subscriptions WHERE session_hash IN (SELECT token_hash FROM sessions WHERE expires_at<=?)').run(now())
    for(let i=0;i<30&&!stopped;i++) {
      const lease=randomUUID(),time=now()
      const job=db.prepare(`UPDATE push_outbox SET lease=?,locked_until=?,attempts=attempts+1
        WHERE id=(SELECT id FROM push_outbox WHERE next_at<=? AND locked_until<=? ORDER BY id LIMIT 1) RETURNING *`).get(lease,time+60000,time,time)
      if(!job)return
      const sub=db.prepare(`SELECT p.*,u.role FROM push_subscriptions p JOIN users u ON u.id=p.user_id JOIN sessions s ON s.token_hash=p.session_hash
        WHERE p.id=? AND u.disabled=0 AND s.user_id=p.user_id AND s.expires_at>?`).get(job.subscription_id,time)
      if(!sub){removeJob(job.id);continue}
      const payload=payloadFor({...job,...sub,id:job.id})
      if(!payload){removeJob(job.id);continue}
      try {
        await send(JSON.parse(sub.payload),JSON.stringify(payload),options)
        if(stopped)return
        removeJob(job.id)
      } catch(error) {
        if(stopped)return
        if([404,410].includes(error.statusCode))db.prepare('DELETE FROM push_subscriptions WHERE id=?').run(sub.id)
        else {
          db.prepare('UPDATE push_outbox SET lease=NULL,locked_until=0,next_at=? WHERE id=? AND lease=?').run(now()+Math.min(3600000,30000*2**job.attempts),job.id,lease)
          log.error('Web Push delivery will retry')
        }
      }
    }
  }
  const run=()=>{
    if(stopped)return Promise.resolve()
    if(!running)running=drain().catch(()=>log.error('Web Push worker temporarily unavailable')).finally(()=>{running=null})
    return running
  }
  return {
    run,
    async close(){stopped=true;await running},
    async handle({request,response,url,user,sessionToken,json,readJson}) {
      if(!user)return json(response,401,{error:'Vui lòng đăng nhập để bật thông báo.'})
      if(url.pathname==='/api/push'&&request.method==='GET')return json(response,200,{publicKey:keys.public_key})
      if(!['POST','DELETE'].includes(request.method))return json(response,405,{error:'Phương thức không hợp lệ.'})
      if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Nguồn yêu cầu không hợp lệ.'})
      let body;try{body=await readJson(request,6000)}catch{return json(response,400,{error:'Dữ liệu thông báo không hợp lệ.'})}
      if(url.pathname==='/api/push/status'&&request.method==='POST') {
        const sub=typeof body?.endpoint==='string'?db.prepare('SELECT id FROM push_subscriptions WHERE endpoint=? AND user_id=? AND session_hash=?').get(body.endpoint,user.id,digest(sessionToken)):null
        return json(response,200,{enabled:Boolean(sub)})
      }
      if(url.pathname==='/api/push/subscription'&&request.method==='DELETE') {
        if(typeof body?.endpoint!=='string')return json(response,400,{error:'Địa chỉ nhận thông báo không hợp lệ.'})
        db.prepare('DELETE FROM push_subscriptions WHERE endpoint=? AND user_id=?').run(body.endpoint,user.id)
        return json(response,200,{ok:true})
      }
      if(url.pathname==='/api/push/subscription'&&request.method==='POST') {
        let sub;try{sub=validatePushSubscription(body)}catch{return json(response,400,{error:'Đăng ký thông báo không hợp lệ hoặc trình duyệt chưa được hỗ trợ.'})}
        const exists=db.prepare('SELECT id,user_id,session_hash FROM push_subscriptions WHERE endpoint=?').get(sub.endpoint)
        if(exists?.user_id===user.id&&exists.session_hash===digest(sessionToken))return json(response,200,{enabled:true})
        if(db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id=?').get(user.id).n>=10)return json(response,429,{error:'Bạn đã bật thông báo trên tối đa 10 trình duyệt. Hãy tắt ở thiết bị cũ trước.'})
        // An explicit subscription click can move this browser to a different account/session.
        db.exec('BEGIN')
        try {
          db.prepare('DELETE FROM push_subscriptions WHERE endpoint=?').run(sub.endpoint)
          db.prepare('INSERT INTO push_subscriptions(id,endpoint,payload,user_id,session_hash,created_at) VALUES(?,?,?,?,?,?)').run(randomUUID(),sub.endpoint,JSON.stringify(sub),user.id,digest(sessionToken),now())
          db.exec('COMMIT')
        }catch(error){db.exec('ROLLBACK');throw error}
        return json(response,201,{enabled:true})
      }
      if(url.pathname==='/api/push/test'&&request.method==='POST') {
        const sub=typeof body?.endpoint==='string'?db.prepare('SELECT * FROM push_subscriptions WHERE endpoint=? AND user_id=? AND session_hash=?').get(body.endpoint,user.id,digest(sessionToken)):null
        if(!sub)return json(response,404,{error:'Hãy bật thông báo trên thiết bị này trước.'})
        if(sub.test_at>now()-60000)return json(response,429,{error:'Vui lòng chờ một phút trước khi gửi thử lại.'})
        db.prepare('UPDATE push_subscriptions SET test_at=? WHERE id=?').run(now(),sub.id)
        db.prepare("INSERT INTO push_outbox(subscription_id,kind,event_id,created_at) VALUES(?,'test',?,?)").run(sub.id,randomUUID(),now())
        void run()
        return json(response,202,{ok:true})
      }
      return json(response,404,{error:'Không tìm thấy chức năng thông báo.'})
    },
  }
}
