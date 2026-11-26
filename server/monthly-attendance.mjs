import {monthlyAttendanceDuaAmount,monthlyAttendanceReward} from '../src/monthlyAttendanceRewards.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {randomUUID,randomBytes} from 'node:crypto'
import {initialGardenState} from './garden.mjs'
const dayAt=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
const number=day=>Date.parse(`${day}T00:00:00Z`)/86400000
export function createMonthlyAttendance(db){
 db.exec(`CREATE TABLE IF NOT EXISTS attendance_cycles(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,start_day TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS attendance_gifts(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,cycle INTEGER NOT NULL,slot INTEGER NOT NULL,reward TEXT NOT NULL,code TEXT,redeemed_at INTEGER,PRIMARY KEY(user_id,day));`)
 if(!db.prepare('PRAGMA table_info(attendance_gifts)').all().some(c=>c.name==='redeemed_at'))db.exec('ALTER TABLE attendance_gifts ADD COLUMN redeemed_at INTEGER')
 return {visit(userId,now=Date.now()){
  const today=dayAt(now)
  db.exec('SAVEPOINT monthly_attendance')
  try{
   db.prepare('INSERT OR IGNORE INTO attendance_cycles(user_id,start_day) VALUES(?,?)').run(userId,today)
   const start=db.prepare('SELECT start_day FROM attendance_cycles WHERE user_id=?').get(userId).start_day
   const elapsed=Math.max(0,number(today)-number(start)),cycle=Math.floor(elapsed/28),slot=elapsed%28+1
   const amount=monthlyAttendanceDuaAmount(slot)
   const reward=monthlyAttendanceReward(slot)
   const code=[14,28].includes(slot)?`DUA${slot===14?5:10}-${randomBytes(16).toString('hex').toUpperCase()}`:null
   const claimed=db.prepare('INSERT OR IGNORE INTO attendance_gifts(user_id,day,cycle,slot,reward,code) VALUES(?,?,?,?,?,?)').run(userId,today,cycle,slot,reward,code).changes
   if(claimed){
    if(slot%7!==0){
     const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId),state=row?JSON.parse(row.state):initialGardenState()
     db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(userId,'opening',state.coins)
     state.coins+=amount;state.version++;state.history.unshift({event:`attendance:${today}`,label:`Điểm danh ngày ${slot} · +${formatDua(amount)} DUA`,at:now});state.history=state.history.slice(0,20)
     db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(userId,`attendance:${today}`,amount,now)
     db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify(state))
    }else if(slot===7){
     db.prepare('INSERT OR IGNORE INTO shop_orders(id,user_id,product_id,price,created_at,description) VALUES(?,?,?,0,?,?)').run(randomUUID(),userId,'frame-leaf',now,'Quà điểm danh ngày 7 · Khung Mầm xanh vĩnh viễn')
    }else if(slot===21){
     const user=db.prepare('SELECT role,plus_expires_at AS expiry FROM users WHERE id=?').get(userId)
     if(user.role==='guest'||user.role==='plus'&&user.expiry!=null)db.prepare("UPDATE users SET role='plus',plus_expires_at=?,updated_at=? WHERE id=?").run(Math.max(now,user.expiry??0)+86400000,now,userId)
    }
   }
   const gifts=db.prepare('SELECT slot,reward,code,day FROM attendance_gifts WHERE user_id=? AND cycle=? ORDER BY slot').all(userId,cycle)
   db.exec('RELEASE monthly_attendance')
   return {today,startDay:new Date((number(start)+cycle*28)*86400000).toISOString().slice(0,10),day:slot,cycle,gifts}
  }catch(error){db.exec('ROLLBACK TO monthly_attendance');db.exec('RELEASE monthly_attendance');throw error}
 }}
}
