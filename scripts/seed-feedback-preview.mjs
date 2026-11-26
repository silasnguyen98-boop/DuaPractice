// Synthetic data for the isolated local preview only. Never called by production startup.
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
export function seedFeedbackPreview(store){
 const catalog=JSON.parse(readFileSync(new URL('../server/lesson-content-catalog.json',import.meta.url),'utf8'))
 const selected=['theory/sql','theory/data-driven','theory/da101'].map(id=>catalog.find(c=>c.id===id)).filter(Boolean)
 const samples=[...Array.from({length:9},()=>({stars:5,comment:'',tags:[]})),...Array.from({length:3},()=>({stars:4,comment:'',tags:[]})),
  {stars:5,comment:'Phần giải thích rõ ràng. Mình mong có thêm một ví dụ từ tình huống bán hàng để tự đối chiếu.',tags:[]},
  {stars:2,comment:'Mình chưa hiểu khi nào nên dùng chỉ số này. Có thể thêm phần so sánh hai cách chọn không?',tags:['Diễn đạt khó hiểu','Thiếu ví dụ']},
  {stars:1,comment:'Bảng ví dụ bị tràn trên điện thoại khi xem các cột cuối.',tags:['Lỗi kỹ thuật']},
  {stars:3,comment:'',tags:['Thiếu ví dụ']},{stars:2,comment:'',tags:[]},
  {stars:4,comment:'Mong bài học bổ sung một ví dụ làm từng bước trước khi đi vào phần tổng kết.',tags:[]}]
 const now=Date.now()
 for(const [i,item] of samples.entries()){
  const course=selected[i%selected.length],lesson=course.lessons[Math.floor(i/selected.length)%2]
  const {user}=store.signIn({sub:`local-feedback-demo-${i}`,email:`demo-feedback-${i}@example.test`,email_verified:true,name:`Học viên xem thử ${String(i+1).padStart(2,'0')}`},86400000)
  store.db.prepare(`INSERT OR IGNORE INTO lesson_feedback(id,user_id,course,lesson,stars,comment,tags,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)`).run(randomUUID(),user.id,course.id,lesson.id,item.stars,item.comment,JSON.stringify(item.tags),now-i*480000,now-i*480000)
 }
 console.log('Synthetic lesson feedback preview data ready.')
}
