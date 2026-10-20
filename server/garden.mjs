import {readFileSync} from 'node:fs'
export const gardenCatalog=JSON.parse(readFileSync(new URL('../src/gardenCatalog.json',import.meta.url),'utf8'))
const dayAt=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export function createGarden(db,catalog) {
 db.exec(`CREATE TABLE IF NOT EXISTS gardens(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,state TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS garden_rewards(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,event TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,event));`)
 function initial(){return {water:4,fertilizer:1,coins:0,seeds:{daisy:3,sunflower:0,rose:0,orchid:0},plots:[null,null,null],decorations:[],unlocks:[],harvested:0,history:[],version:0}}
 function transact(userId,operation) {
  db.exec('BEGIN IMMEDIATE')
  try {
   const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(userId)
   const state=row?JSON.parse(row.state):initial()
   const result=operation(state)
   if(!row || JSON.stringify(state)!==row.state)state.version++
   db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(userId,JSON.stringify(state))
   db.exec('COMMIT')
   return result??state
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 function sync(userId,now=Date.now()) {
  return transact(userId,state=>{
   const reward=(event,label,apply)=>{
    if(!db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) VALUES(?,?,?)').run(userId,event,now).changes)return
    apply();state.history.unshift({event,label,at:now});state.history=state.history.slice(0,20)
   }
   const days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? ORDER BY day').all(userId)
   // Only today's login grants a seed; lesson rewards also recognize existing progress once.
   if(days.some(({day})=>day===dayAt(now)))reward(`login:${dayAt(now)}`,'Điểm danh hôm nay · +1 hạt cúc',()=>state.seeds.daisy++)
   let run=0,longest=0,previous=null
   for(const {day} of days){run=previous&&Date.parse(day)-Date.parse(previous)===86400000?run+1:1;longest=Math.max(longest,run);previous=day}
   if(longest>=7)reward('streak:7','Chuỗi 7 ngày · chậu gốm đặc biệt',()=>{if(!state.decorations.includes('pot'))state.decorations.push('pot')})
   const entries=db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1').all(userId).filter(p=>catalog[p.course]?.includes(p.lesson))
   for(const p of entries){
    reward(`lesson:${p.course}:${p.lesson}`,'Hoàn thành bài học · +2 nước',()=>state.water+=2)
    if(p.course.startsWith('practice/'))reward(`exercise:${p.course}:${p.lesson}`,'Vượt qua bài thực hành · +1 phân bón',()=>state.fertilizer++)
   }
   for(const [course,lessons] of Object.entries(catalog))if(lessons.length && lessons.every(lesson=>entries.some(p=>p.course===course&&p.lesson===lesson)))reward(`course:${course}`,'Hoàn thành lớp · mở khóa lan ánh trăng và +1 hạt',()=>{if(!state.unlocks.includes('orchid'))state.unlocks.push('orchid');state.seeds.orchid++})
  })
 }
 function action(userId,body) {
  if(!body || typeof body!=='object')throw new Error('Thao tác không hợp lệ.')
  return transact(userId,state=>{
   if(!Number.isSafeInteger(body.version)||body.version!==state.version)throw new Error('Khu vườn đã thay đổi. Hãy thử lại với dữ liệu mới nhất.')
   const flower=gardenCatalog.flowers.find(f=>f.id===body.flower)
   if(['plant','water','fertilize','harvest'].includes(body.type)) {
    if(!Number.isInteger(body.plot)||body.plot<0||body.plot>=state.plots.length)throw new Error('Ô đất không hợp lệ.')
    const plant=state.plots[body.plot]
    if(body.type==='plant'){
     if(plant)throw new Error('Ô đất đã có cây.')
     if(!flower || (flower.rare&&!state.unlocks.includes(flower.id)))throw new Error('Loài hoa chưa được mở khóa.')
     if(!(state.seeds[flower.id]>0))throw new Error('Bạn đã hết hạt giống này.')
     state.seeds[flower.id]--;state.plots[body.plot]={flower:flower.id,growth:0}
    }else{
     if(!plant)throw new Error('Hãy gieo hạt trước nhé.')
     const species=gardenCatalog.flowers.find(f=>f.id===plant.flower)
     if(body.type==='harvest'){
      if(plant.growth<species.growth)throw new Error('Hoa chưa nở để thu hoạch.')
      state.coins+=species.coins;state.harvested++;state.plots[body.plot]=null
     }else{
      if(plant.growth>=species.growth)throw new Error('Hoa đã nở. Bạn có thể thu hoạch!')
      const resource=body.type==='water'?'water':'fertilizer'
      if(state[resource]<1)throw new Error(body.type==='water'?'Hết nước rồi. Hoàn thành bài học để nhận thêm nhé.':'Hết phân bón. Làm đúng bài thực hành để nhận thêm nhé.')
      state[resource]--;plant.growth=Math.min(species.growth,plant.growth+(body.type==='water'?1:2))
     }
    }
   }else if(body.type==='buy-seed'){
    if(!flower || (flower.rare&&!state.unlocks.includes(flower.id)))throw new Error('Loài hoa chưa được mở khóa.')
    if(state.coins<flower.price)throw new Error('Chưa đủ DUA Coins.')
    state.coins-=flower.price;state.seeds[flower.id]++
   }else if(body.type==='expand'){
    if(state.plots.length>=12)throw new Error('Khu vườn đã có đủ 12 ô đất.')
    const cost=30+(state.plots.length-3)*10
    if(state.coins<cost)throw new Error('Chưa đủ DUA Coins để mở đất.')
    state.coins-=cost;state.plots.push(null)
   }else if(body.type==='buy-decoration'){
    const decoration=gardenCatalog.decorations.find(d=>d.id===body.decoration)
    if(!decoration||state.decorations.includes(decoration.id))throw new Error('Vật phẩm không hợp lệ hoặc đã sở hữu.')
    if(state.coins<decoration.price)throw new Error('Chưa đủ DUA Coins.')
    state.coins-=decoration.price;state.decorations.push(decoration.id)
   }else throw new Error('Thao tác không hợp lệ.')
  })
 }
 return {sync,action}
}
