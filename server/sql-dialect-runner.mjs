import {readFileSync} from 'node:fs'
import mysql from 'mysql2'

export const dialectLessons=JSON.parse(readFileSync(new URL('../src/sqlDialectLessons.json',import.meta.url),'utf8'))

const practiceCatalog=JSON.parse(readFileSync(new URL('./sql-dialect-practice.json',import.meta.url),'utf8'))

const statusError=(status,message)=>Object.assign(new Error(message),{status})
export function validateDialectRequest(body,practice=false){
 if(!body||!Object.hasOwn(practice?practiceCatalog.lessons:dialectLessons,body.lessonId)||!['sqlserver','mysql'].includes(body.engine)){
  throw statusError(400,'Bài học chưa hỗ trợ hệ SQL này.')
 }
 const code=typeof body.code==='string'?body.code.trim():''
 const unquoted=code.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`(?:[^`]|``)*`|\[(?:[^\]]|\]\])*\]/g,'')
 if(code.length>4000||!/^(?:SELECT|WITH)\b/i.test(code)||/\/\*|--|#|\u0000/.test(code)||unquoted.replace(/;\s*$/,'').includes(';')){
  throw statusError(400,'Chế độ so sánh hỗ trợ một truy vấn SELECT hoặc WITH, tối đa 4.000 ký tự và không có chú thích.')
 }
 return code
}

const poolLimit=2
export function createMysqlDialectRunner({host=process.env.MYSQL_LAB_HOST,password=process.env.MYSQL_LAB_PASSWORD}={}){
 if(!host||!password)return null
 let active=0
 return async function run(lessonId,code){
  if(active>=poolLimit)throw statusError(429,'MySQL đang bận. Bạn thử lại sau vài giây.')
  active++
  try{
   return await new Promise((resolve,reject)=>{
    const connection=mysql.createConnection({host,user:'dua_learner',password,database:'lab_'+lessonId.replaceAll('-','_'),multipleStatements:false,rowsAsArray:true,connectTimeout:3000,charset:'utf8mb4',decimalNumbers:true,dateStrings:true})
    let settled=false,columns=[],bytes=0
    const values=[]
    const done=(error)=>{
     if(settled)return
     settled=true;clearTimeout(timeout);connection.destroy()
     if(error)reject(error)
     else if(!columns.length)reject(statusError(400,'Truy vấn cần trả về một bảng kết quả.'))
     else resolve({result:{columns,values}})
    }
    const timeout=setTimeout(()=>done(statusError(408,'Truy vấn MySQL vượt quá thời gian cho phép.')),6500)
    connection.once('error',()=>done(statusError(503,'MySQL chưa sẵn sàng. Vui lòng thử lại.')))
    connection.query({sql:code,timeout:5500})
     .on('fields',fields=>{columns=fields.map(field=>field.name)})
     .on('result',row=>{
      if(!Array.isArray(row))return done(statusError(400,'Chế độ này chỉ dùng để đọc dữ liệu.'))
      bytes+=Buffer.byteLength(JSON.stringify(row))
      if(values.length>=1000||bytes>1_000_000)return done(statusError(400,'Kết quả quá lớn. Hãy dùng LIMIT để thu gọn.'))
      values.push(row)
     })
     .on('error',error=>done(error.code?.startsWith('ER_')&&error.code!=='ER_ACCESS_DENIED_ERROR'?
      statusError(400,String(error.sqlMessage??'Không chạy được truy vấn.').slice(0,500)):
      statusError(503,'MySQL chưa sẵn sàng. Vui lòng thử lại.')))
     .on('end',()=>done())
   })
  }finally{active--}
 }
}

export async function runDialectPractice({engine,lessonId,check},code,{mysql,sqlserver}){
 if(typeof check!=='boolean')throw statusError(400,'Yêu cầu chạy bài SQL không hợp lệ.')
 const lesson=practiceCatalog.lessons[lessonId]
 const fixtures=check?practiceCatalog.fixtures:practiceCatalog.fixtures.slice(0,1)
 const tests=[]
 let result
 for(const [index,fixture] of fixtures.entries()){
  const actual=engine==='mysql'?await mysql(fixture.database,code):
   await sqlserver.runDialectExample(fixture.tables.filter(table=>lesson.tables.includes(table.name)),code)
  result??=actual.result
  if(check){
   const expected=lesson.expected[index]
   const passed=JSON.stringify(actual.result)===JSON.stringify(expected)
   tests.push({label:fixture.label,passed,...(!passed&&{error:'Đối chiếu thứ tự cột, giá trị và cách sắp xếp theo đề bài.'})})
  }
 }
 return {result,tests:check?tests:null}
}
