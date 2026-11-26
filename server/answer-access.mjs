import {formatDua} from '../src/duaCurrency.mjs'
import {readFileSync} from 'node:fs'
import {initialGardenState} from './garden.mjs'
const duaPrices=JSON.parse(readFileSync(new URL('../src/duaPrices.json',import.meta.url),'utf8'))
export const answerPrice=duaPrices.answerUnlock
const priceLabel=formatDua(answerPrice)
const defaultCatalog=JSON.parse(readFileSync(new URL('./answer-content-catalog.json',import.meta.url),'utf8'))
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export function createAnswerAccess(db,{catalog=defaultCatalog,hasAccess=()=>true,apply=(course,lessons)=>lessons}={}){
 const courses=new Map(catalog.map(c=>[c.id,new Map(c.lessons.map(l=>[l.id,l]))]))
 db.exec(`CREATE TABLE IF NOT EXISTS answer_unlocks(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,course TEXT NOT NULL,lesson TEXT NOT NULL,price INTEGER NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,course,lesson))`)
 const account=(userId)=>{const u=db.prepare('SELECT id,role,disabled,plus_expires_at,pro_expires_at FROM users WHERE id=?').get(userId);if(!u||u.disabled)fail(401,'Vui lòng đăng nhập để mở lời giải.');return u}
 const source=(user,course,lesson)=>{const content=courses.get(course)?.get(lesson);if(!content)fail(404,'Không tìm thấy bài học.');if(!hasAccess(user,course))fail(403,'Bạn chưa có quyền học lớp này.');return content}
 const tier=(u,now)=>u.role==='admin'||u.role==='plus'&&(u.plus_expires_at==null||u.plus_expires_at>now)||u.role==='student'&&(u.pro_expires_at==null||u.pro_expires_at>now||u.plus_expires_at>now)
 const bought=(id,c,l)=>Boolean(db.prepare('SELECT 1 FROM answer_unlocks WHERE user_id=? AND course=? AND lesson=?').get(id,c,l))
 const present=(user,course,lesson,now)=>{
  const original=source(user,course,lesson),purchased=bought(user.id,course,lesson),allowed=purchased||tier(user,now)
  return {course,lesson,allowed,purchased,price:answerPrice,accessUntil:purchased||user.role==='admin'?null:user.role==='plus'?user.plus_expires_at:user.role==='student'?(user.pro_expires_at==null?null:Math.max(user.pro_expires_at,user.plus_expires_at??0)):null,...(allowed?{content:apply(course,[original])[0]}:{})}
 }
 return {
  view(userId,course,lesson,now=Date.now()){return present(account(userId),course,lesson,now)},
  check(userId,{course,lesson,stage,value,choice}={}){
   const user=account(userId),original=source(user,course,lesson)
   if(course!=='theory/applied-math'||!['foundation','case'].includes(stage)||typeof value!=='string'||value.length>128||!value.trim()||!Number.isFinite(Number(value.trim().replace(',','.'))))fail(400,'Nhập kết quả hợp lệ trước khi kiểm tra.')
   const content=apply(course,[original])[0],numeric=Number(value.trim().replace(',','.'))
   if(stage==='foundation')return {correct:Math.abs(numeric-content.answer)<0.00001}
   if(!lesson.endsWith('-3')||!content.depth||!Number.isInteger(choice)||choice<0||choice>=content.depth.choices.length)fail(400,'Chọn một kết luận hợp lệ trước khi kiểm tra.')
   const numericCorrect=Math.abs(numeric-content.depth.answer)<0.5*10**(-content.depth.precision)
   return {correct:numericCorrect&&choice===content.depth.correctChoice,numericCorrect}
  },
  purchase(userId,course,lesson,confirmed,now=Date.now(),expectedPrice){
   if(confirmed!==true)fail(400,`Xác nhận dùng ${priceLabel} DUA để mở lời giải bài này.`)
   db.exec('BEGIN IMMEDIATE')
   try{
    const user=account(userId);source(user,course,lesson)
    if(tier(user,now)||bought(user.id,course,lesson)){const result=present(user,course,lesson,now);db.exec('COMMIT');return {...result,charged:0}}
    if(expectedPrice!==undefined&&expectedPrice!==answerPrice)fail(409,`Giá mở lời giải hiện là ${priceLabel} DUA. Hãy tải lại trang trước khi mua.`)
    const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId),state=row?JSON.parse(row.state):initialGardenState()
    if(!Number.isSafeInteger(state.coins)||state.coins<answerPrice)fail(409,`Bạn chưa đủ ${priceLabel} DUA để mở lời giải. Học và chăm vườn để tích lũy thêm nhé!`)
    const event=`answer:${course}:${lesson}`
    db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(userId,'opening',state.coins)
    db.prepare('INSERT INTO answer_unlocks(user_id,course,lesson,price,created_at) VALUES(?,?,?,?,?)').run(userId,course,lesson,answerPrice,now)
    db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(userId,event,-answerPrice,now)
    state.coins-=answerPrice;state.version++;state.history.unshift({event,label:`Mở lời giải bài học · −${priceLabel} DUA`,at:now});state.history=state.history.slice(0,20)
    db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),userId)
    const result=present(user,course,lesson,now)
    db.exec('COMMIT');return {...result,charged:answerPrice,balance:state.coins}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
 }
}
