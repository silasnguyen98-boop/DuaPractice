import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('./lesson-content-catalog.json',import.meta.url),'utf8'))
const byCourse=new Map(catalog.map(course=>[course.id,course]))
const locked=new Set(['id','type','language','category','round','kind','url','href','src','image','youtubeId','sqlServerLessonId','source','link','imageUrl'])
export function editableFields(value,path=[]){
 if(typeof value==='string')return locked.has(path.at(-1))?[]:[{path,label:path.join(' › '),value}]
 if(!value||typeof value!=='object')return []
 return Object.entries(value).flatMap(([key,child])=>editableFields(child,[...path,key]))
}
export function applyLessonChanges(lesson,changes){
 const result=structuredClone(lesson)
 for(const {path,value} of changes){let target=result;for(const key of path.slice(0,-1))target=target&&typeof target==='object'?target[key]:undefined;const key=path.at(-1);if(target&&typeof target==='object'&&Object.hasOwn(target,key)&&typeof target[key]==='string')target[key]=value}
 return result
}
export function createLessonContent(db){
 db.exec(`CREATE TABLE IF NOT EXISTS lesson_content_edits(course TEXT NOT NULL,lesson TEXT NOT NULL,changes TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 1,updated_at INTEGER NOT NULL,updated_by TEXT NOT NULL,PRIMARY KEY(course,lesson))`)
 const rows=course=>db.prepare('SELECT lesson,changes,revision,updated_at AS updatedAt FROM lesson_content_edits WHERE course=?').all(course).map(row=>({...row,changes:JSON.parse(row.changes)}))
 return {
  courses:()=>catalog.map(({lessons,...course})=>({...course,lessonCount:lessons.length})),
  has:course=>byCourse.has(course),
  read(course){const source=byCourse.get(course);if(!source)return null;const edits=rows(course);return {...source,lessons:source.lessons.map(lesson=>{const edit=edits.find(e=>e.lesson===lesson.id);return {id:lesson.id,title:edit?applyLessonChanges(lesson,edit.changes).title:lesson.title,revision:edit?.revision??0,fields:editableFields(edit?applyLessonChanges(lesson,edit.changes):lesson)}})}},
  changes:rows,
  apply(course,lessons){const edits=rows(course);return lessons.map(lesson=>{const edit=edits.find(e=>e.lesson===lesson.id);return edit?applyLessonChanges(lesson,edit.changes):lesson})},
  save(course,lesson,fields,revision,actor){
   const source=byCourse.get(course)?.lessons.find(item=>item.id===lesson)
   if(!source)return {status:404,error:'Không tìm thấy bài học.'}
   if(!Number.isInteger(revision)||revision<0||!Array.isArray(fields))return {status:400,error:'Dữ liệu bài học không hợp lệ.'}
   const allowed=new Map(editableFields(source).map(field=>[JSON.stringify(field.path),field]))
   const seen=new Set(),changes=[]
   for(const field of fields){
    const key=JSON.stringify(field?.path),original=allowed.get(key)
    if(!original||seen.has(key)||typeof field.value!=='string'||field.value.length>100000||(field.path.length===1&&field.path[0]==='title'&&!field.value.trim()))return {status:400,error:'Nội dung hoặc trường chỉnh sửa không hợp lệ.'}
    seen.add(key);if(field.value!==original.value)changes.push({path:original.path,value:field.value})
   }
   db.exec('BEGIN IMMEDIATE')
   try{
    const old=db.prepare('SELECT revision FROM lesson_content_edits WHERE course=? AND lesson=?').get(course,lesson)
    if((old?.revision??0)!==revision){db.exec('ROLLBACK');return {status:409,error:'Bài đã được sửa ở phiên khác. Hãy tải lại trước khi lưu.'}}
    db.prepare(`INSERT INTO lesson_content_edits(course,lesson,changes,revision,updated_at,updated_by) VALUES(?,?,?,?,?,?) ON CONFLICT(course,lesson) DO UPDATE SET changes=excluded.changes,revision=excluded.revision,updated_at=excluded.updated_at,updated_by=excluded.updated_by`).run(course,lesson,JSON.stringify(changes),revision+1,Date.now(),actor)
    db.exec('COMMIT');return {status:200,revision:revision+1}
   }catch(error){db.exec('ROLLBACK');throw error}
  },
 }
}
