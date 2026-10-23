import sql from 'mssql'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('./sql-advanced-catalog.json',import.meta.url),'utf8'))
export const marketingCatalog=JSON.parse(readFileSync(new URL('./sql-marketing-catalog.json',import.meta.url),'utf8'))
const theoryLessons=JSON.parse(readFileSync(new URL('./sql-theory-catalog.json',import.meta.url),'utf8'))
let goldens={}
try { goldens=JSON.parse(readFileSync(new URL('./sql-advanced-expected.json',import.meta.url),'utf8')) } catch { /* validation generates reference results before deployment */ }
try{Object.assign(goldens,JSON.parse(readFileSync(new URL('./sql-marketing-expected.json',import.meta.url),'utf8')))}catch{/* Reference validation writes the Marketing key before release. */}
export const advancedCatalog=catalog
export function splitBatches(code) {
  const chunks=[]; let lines=[], quoted=false, block=false
  for(const line of code.split(/\r?\n/)) {
    if(!quoted&&!block&&/^\s*GO\s*(?:--.*)?$/i.test(line)){if(lines.join('\n').trim())chunks.push(lines.join('\n'));lines=[];continue}
    lines.push(line)
    for(let i=0;i<line.length;i++) {
      const c=line[i],n=line[i+1]
      if(block){if(c==='*'&&n==='/'){block=false;i++}continue}
      if(quoted){if(c==="'"&&n==="'"){i++;continue}if(c==="'")quoted=false;continue}
      if(c==='-'&&n==='-')break
      if(c==='/'&&n==='*'){block=true;i++;continue}
      if(c==="'")quoted=true
    }
  }
  if(lines.join('\n').trim())chunks.push(lines.join('\n'))
  if(quoted||block)throw new Error('Chuỗi hoặc comment SQL chưa đóng.')
  if(chunks.length>24)throw new Error('Tối đa 24 batch GO mỗi lượt chạy.')
  return chunks
}
const val=value=>value===undefined||value===null?null:value instanceof Date?(value.toISOString().endsWith('T00:00:00.000Z')?value.toISOString().slice(0,10):value.toISOString().replace('T',' ').replace('Z','')):typeof value==='boolean'?Number(value):typeof value==='bigint'?String(value):Buffer.isBuffer(value)?value.toString('hex'):value
function batch(pool,code,deadline) {
  const left=deadline-Date.now()
  if(left<=0)throw new Error('Lượt chạy vượt giới hạn 45 giây.')
  return new Promise((resolve,reject)=>{
    const request=pool.request();request.stream=true;request.overrides.requestTimeout=Math.min(6000,left)
    const sets=[],plans=[],messages=[];let current=null,total=0,bytes=0,infos=0,limitError=null,streamError=null
    request.on('recordset',metadata=>{
      const columns=Array.isArray(metadata)?metadata:Object.values(metadata).sort((a,b)=>a.index-b.index)
      current={columns:columns.map(c=>c.name),values:[]};sets.push(current)
      if(sets.length>50){limitError=new Error('Tối đa 50 bảng kết quả mỗi batch.');request.cancel()}
    })
    request.on('row',row=>{
      total++
      if(total>1000){limitError=new Error('Tối đa 1000 dòng kết quả mỗi batch. Hãy giới hạn truy vấn.');request.cancel();return}
      const values=(Array.isArray(row)?row:current.columns.map(name=>row[name])).map(val)
      if(current.columns.some(c=>/Showplan/i.test(c))){if(String(values[0]).length>500000){limitError=new Error('Execution plan quá lớn. Hãy đơn giản hóa truy vấn.');request.cancel();return}if(plans.length<4)plans.push(String(values[0]));return}
      bytes+=JSON.stringify(values).length
      if(bytes>2000000){limitError=new Error('Kết quả vượt giới hạn 2 MB mỗi batch.');request.cancel();return}
      if(values.some(v=>typeof v==='string'&&v.length>250000)){limitError=new Error('Một ô kết quả quá lớn.');request.cancel();return}
      current.values.push(values)
    })
    request.on('info',info=>{infos++;if(infos>100){limitError=new Error('Quá nhiều thông báo SQL. Hãy giảm PRINT trong vòng lặp.');request.cancel();return}if(messages.length<10)messages.push(info.message.slice(0,1000))})
    // Error events may fire more than once; the callback settles the promise once.
    request.on('error',error=>{streamError??=error})
    request.batch(code,(error)=>{
      if(limitError||error||streamError)return reject(limitError||error||streamError)
      const results=sets.filter(set=>!set.columns.some(c=>/Showplan/i.test(c)))
      resolve({result:results.at(-1)??null,plans,messages})
    })
  })
}
const literal=value=>value===null?'NULL':typeof value==='number'?String(value):"N'"+String(value).replaceAll("'","''")+"'"
const ident=name=>'['+name.replaceAll(']',']]')+']'
function setupSql(tables){
  return 'SET NOCOUNT ON;\n'+tables.map(table=>{
    const cols=table.columns.map((name,i)=>{
      if(table.types?.[i])return ident(name)+' '+table.types[i]
      let type
      if(/Date$|MonthStart|SignupDate/.test(name))type='DATE'
      else if(table.rows.some(row=>typeof row[i]==='number'))type=/ID$|Quantity|Stock/.test(name)?'INT':'DECIMAL(18,2)'
      else if(/ID$/.test(name)&&name!=='RegionID')type='INT'
      else if(/Revenue|Price|Cost|Salary|Balance|Discount|^Q[1-4]$/.test(name))type='DECIMAL(18,2)'
      else type='NVARCHAR(200)'
      return ident(name)+' '+type+' NULL'
    })
    const inserts=table.rows.length?'\nINSERT INTO dbo.'+ident(table.name)+' VALUES '+table.rows.map(row=>'('+row.map(literal).join(',')+')').join(',')+';':''
    return 'CREATE TABLE dbo.'+ident(table.name)+'('+[...cols,...(table.constraints??[])].join(',')+');'+inserts
  }).join('\n')
}
function signature(result,ordered){
  const values=result.values.map(row=>JSON.stringify(row.map(val)))
  return JSON.stringify({columns:result.columns,values:ordered?values:values.sort()})
}
export function createAdvancedRunner(config={}){
  const server=config.server??process.env.SQL_SANDBOX_HOST
  const password=config.password??process.env.MSSQL_SA_PASSWORD
  const port=Number(config.port??process.env.SQL_SANDBOX_PORT??1433)
  if(!server||!password)return null
  let managerPromise,active=0
  const common={server,port,options:{encrypt:true,trustServerCertificate:true,useUTC:true,cancelTimeout:2000},connectionTimeout:15000,requestTimeout:6000,arrayRowMode:true}
  const manager=()=>managerPromise??=new sql.ConnectionPool({...common,user:'sa',password,database:'master',pool:{max:2,min:0,idleTimeoutMillis:10000}}).connect().catch(error=>{managerPromise=undefined;throw error})
  async function runFixture(lesson,code,index,jobDeadline=Date.now()+45000){
    const source=lesson.datasetId==='marketing'?marketingCatalog:catalog
    const fixture=source.fixtures[index]
    const name='lab_'+randomBytes(12).toString('hex'),login=name+'_u',pass='Dua!'+randomBytes(24).toString('hex')
    const owner=await manager();let learner=null,setup=null,created=false,loginCreated=false
    const deadline=Math.min(Date.now()+45000,jobDeadline)
    try{
      await owner.request().batch(`CREATE DATABASE ${ident(name)};`);created=true
      await owner.request().batch(`CREATE LOGIN ${ident(login)} WITH PASSWORD='${pass}',CHECK_POLICY=OFF,DEFAULT_DATABASE=${ident(name)};`);loginCreated=true
      setup=await new sql.ConnectionPool({...common,user:'sa',password,database:name,pool:{max:1,min:0}}).connect()
      const tables=fixture.tables.filter(table=>(lesson.tables??[]).includes(table.name))
      await setup.request().batch(setupSql(tables))
      await setup.request().batch(`CREATE USER ${ident(login)} FOR LOGIN ${ident(login)} WITH DEFAULT_SCHEMA=dbo; ALTER ROLE db_ddladmin ADD MEMBER ${ident(login)}; ALTER ROLE db_datareader ADD MEMBER ${ident(login)}; ALTER ROLE db_datawriter ADD MEMBER ${ident(login)}; GRANT EXECUTE,SHOWPLAN TO ${ident(login)};`)
      learner=await new sql.ConnectionPool({...common,user:login,password:pass,database:name,pool:{max:1,min:1}}).connect()
      let result=null;const plans=[],messages=[]
      for(const chunk of splitBatches(code)){
        const response=await batch(learner,chunk,deadline)
        if(response.result)result=response.result
        plans.push(...response.plans);messages.push(...response.messages)
      }
      if(!result)throw new Error('Script cần trả ít nhất một bảng kết quả SELECT.')
      const tx=await batch(learner,'SELECT @@TRANCOUNT AS OpenTransactions;',deadline)
      if(tx.result.values[0][0]!==0)throw new Error('Script còn transaction mở. Hãy COMMIT hoặc ROLLBACK trước khi kết thúc.')
      const inspections=[]
      for(const check of lesson.checks??[]){
        try {
        if(check.kind==='plan'){inspections.push({label:'Execution plan do SQL Server tạo',value:plans.some(plan=>plan.includes('ShowPlanXML'))});continue}
        if(check.kind==='object'){
          const object=await setup.request().input('name',sql.NVarChar,check.name).input('type',sql.VarChar,check.type).query('SELECT COUNT(*) AS N FROM sys.objects WHERE schema_id=SCHEMA_ID(\'dbo\') AND name=@name AND type=@type;')
          inspections.push({label:'Đối tượng '+check.name+' ('+check.type+')',value:Number(object.recordset[0][0])===1});continue
        }
        if(check.kind==='index'){
          const metadata=await setup.request().input('table',sql.NVarChar,check.table).input('name',sql.NVarChar,check.name).query(`SELECT c.name,ic.is_included_column,ic.key_ordinal FROM sys.indexes i JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id WHERE i.object_id=OBJECT_ID(@table) AND i.name=@name ORDER BY ic.is_included_column,ic.key_ordinal,c.name;`)
          const keys=metadata.recordset.filter(r=>!r[1]).map(r=>r[0]),include=metadata.recordset.filter(r=>r[1]).map(r=>r[0]).sort()
          inspections.push({label:'Index '+check.name,value:JSON.stringify(keys)===JSON.stringify(check.keys)&&JSON.stringify(include)===JSON.stringify([...check.include].sort())});continue
        }
        if(check.kind==='state'||check.kind==='call'){
          const state=await batch(learner,check.query,deadline)
          inspections.push({label:check.kind==='call'?'Gọi đối tượng với tham số kiểm chứng':'Trạng thái dữ liệu sau script',value:state.result??{columns:[],values:[]}})
        }
        } catch(error) { inspections.push({label:'Kiểm chứng '+(check.name??check.kind),value:false,error:String(error.message).slice(0,1000)}) }
      }
      return {result,inspections,plans:plans.slice(0,4),messages:messages.slice(0,10)}
    } finally {
      if(learner)await learner.close().catch(()=>{})
      if(setup)await setup.close().catch(()=>{})
      if(created)await owner.request().batch(`ALTER DATABASE ${ident(name)} SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE ${ident(name)};`).catch(()=>{})
      if(loginCreated)await owner.request().batch(`DROP LOGIN ${ident(login)};`).catch(()=>{})
    }
  }
  return {
    async validateReference(lesson,index){return runFixture(lesson,lesson.answer,index)},
    async run({lessonId,code,check=false}){
      const lesson=catalog.lessons.find(l=>l.id===lessonId)??theoryLessons.find(l=>l.id===lessonId)??marketingCatalog.lessons.find(l=>l.id===lessonId)
      const source=lesson?.datasetId==='marketing'?marketingCatalog:catalog
      if(!lesson)throw Object.assign(new Error('Bài SQL nâng cao không hợp lệ.'),{status:400})
      if(typeof code!=='string'||!code.trim()||code.length>40000)throw Object.assign(new Error('SQL cần có nội dung và tối đa 40000 ký tự.'),{status:400})
      if(active>=1)throw Object.assign(new Error('SQL lab đang có lượt chạy. Hãy thử lại sau vài giây.'),{status:429})
      if(check&&!goldens[lessonId])throw Object.assign(new Error('Bộ kiểm chứng bài đang cập nhật.'),{status:503})
      active++
      try{
        let first;const tests=[];const jobDeadline=Date.now()+45000
        for(let i=0;i<(check?source.fixtures.length:1);i++){
          try{
            const actual=await runFixture(lesson,code,i,jobDeadline);first??=actual
            if(check){
              const expected=goldens[lessonId][i]
              tests.push({label:source.fixtures[i].label,passed:signature(actual.result,lesson.ordered)===signature(expected.result,lesson.ordered)})
              actual.inspections.forEach((inspection,j)=>{
                const expectedValue=expected.inspections[j].value
                const passed=typeof inspection.value==='boolean'?inspection.value:signature(inspection.value,lesson.checks[j].kind==='call'?Boolean(lesson.ordered):true)===signature(expectedValue,lesson.checks[j].kind==='call'?Boolean(lesson.ordered):true)
                tests.push({label:source.fixtures[i].label+' · '+inspection.label,passed,...(inspection.error?{error:inspection.error}:{})})
              })
            }
          }catch(error){
            if(!check||i===0)throw error
            tests.push({label:source.fixtures[i].label,passed:false,error:error.message.slice(0,1000)})
          }
        }
        return {...first,tests:check?tests:null}
      }finally{active--}
    },
    async close(){if(managerPromise)await (await managerPromise).close()}
  }
}
