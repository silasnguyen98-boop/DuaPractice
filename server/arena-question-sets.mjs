import {randomBytes} from 'node:crypto'
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export function createArenaQuestionSets(db){
 db.exec(`CREATE TABLE IF NOT EXISTS arena_question_sets(id TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,questions_json TEXT NOT NULL,created_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS arena_custom_rooms(id TEXT PRIMARY KEY REFERENCES arena_friend_rooms(id) ON DELETE CASCADE,set_id TEXT NOT NULL REFERENCES arena_question_sets(id),public INTEGER NOT NULL DEFAULT 0);`)
 const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''
 return {
  list(user){return db.prepare('SELECT id,title,questions_json FROM arena_question_sets WHERE owner_id=? ORDER BY created_at DESC,id').all(user.id).map(row=>({id:row.id,title:row.title,questions:JSON.parse(row.questions_json)}))},
  save(user,body,now){
   if(db.prepare('SELECT COUNT(*) AS n FROM arena_question_sets WHERE owner_id=?').get(user.id).n>=50)fail(400,'Bạn đã có đủ 50 bộ câu hỏi.')
   const title=text(body?.title,100),raw=body?.questions
   if(!title||!Array.isArray(raw)||raw.length<5||raw.length>50)fail(400,'Nhập tên bộ và từ 5 đến 50 câu hỏi.')
   const questions=raw.map(q=>{
    const question={text:text(q?.text,1000),options:Array.isArray(q?.options)?q.options.map(o=>text(o,300)):[],answer:q?.answer,explanation:text(q?.explanation,2000)}
    if(!question.text||question.options.length!==4||question.options.some(o=>!o)||new Set(question.options).size!==4||!Number.isInteger(question.answer)||question.answer<0||question.answer>3)fail(400,'Mỗi câu cần nội dung, 4 đáp án khác nhau và một đáp án đúng.')
    return question
   })
   const id=randomBytes(12).toString('hex')
   db.prepare('INSERT INTO arena_question_sets VALUES(?,?,?,?,?)').run(id,user.id,title,JSON.stringify(questions),now)
   return {id,title,questions}
  },
  owned(id,user){const row=db.prepare('SELECT * FROM arena_question_sets WHERE id=? AND owner_id=?').get(id,user.id);if(!row)fail(404,'Không tìm thấy bộ câu hỏi của bạn.');return row},
  room(id){const row=db.prepare('SELECT s.title,s.questions_json,r.set_id,r.public FROM arena_custom_rooms r JOIN arena_question_sets s ON s.id=r.set_id WHERE r.id=?').get(id);return row?{id,topicId:`set-${row.set_id}`,title:row.title,description:'Bộ câu hỏi do người chơi tạo',color:'#688f66',questions:JSON.parse(row.questions_json),custom:true,private:!row.public}:null},
 }
}
