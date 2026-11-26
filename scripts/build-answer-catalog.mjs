import {writeFileSync} from 'node:fs'
import initSqlJs from 'sql.js'
import {redactSolutions} from '../server/answer-content-policy.mjs'
const files=['lessons','sqlLessons','sqlAdvancedLessons','sqlCreditLessons','sqlRetailBankingLessons','sqlProductLessons','sqlMarketingLessons','pythonDataAnalystLessons','pythonVisualizationLessons','pythonThinkingLessons','excelLessons','sheetsLessons','da101Lessons','da101EditableLessons','mathEditableLessons','appliedMathLessons','appliedMathDepth','statisticsEditableLessons','statisticsContent','dataVisualizationLessons','mlLessons','interviewHandbookLessons','cvPortfolioLessons','workedExampleData','pythonWorkedExamples']
export async function buildAnswerCatalog({moduleUrl,learningCourses,editableCourses}){
 const load=path=>import(moduleUrl(path))
 const [{examples},{pythonWorkedExamples},analyst,foundation]=await Promise.all([load('src/workedExampleData.ts'),load('src/pythonWorkedExamples.ts'),load('src/pythonAnalystExamples.json'),load('src/pythonFoundationExamples.json')])
 const worked={...examples,...pythonWorkedExamples,...foundation.default,...analyst.default}
 const courses=learningCourses.map(c=>({...c,lessons:editableCourses.find(e=>e.id===c.id)?.lessons??c.lessons})).map(c=>({...c,lessons:c.lessons.map(l=>({...l,...(worked[l.id]?{workedExample:worked[l.id]}:{})}))}))
 writeFileSync('server/answer-content-catalog.json',JSON.stringify(courses)+'\n')
 const SQL=await initSqlJs(),{getSqlFixtures}=await load('src/sqlDatasets.ts'),{normalizePracticeSql,registerPracticeFunctions}=await load('src/sqlCompatibility.ts')
 const columnsOf=t=>t.columns.map((col,i)=>{const values=t.rows.map(r=>r[i]).filter(v=>v!=null);return `"${col}" ${values.length&&values.every(v=>typeof v==='number')?'REAL':'TEXT'}`}).join(',')
 const expected=new Map()
 for(const c of learningCourses.filter(c=>c.id.startsWith('practice/sql'))){for(const l of c.lessons){
  if(l.engine==='sqlserver')continue
  const results=getSqlFixtures(l).map(f=>{
   const db=new SQL.Database();registerPracticeFunctions(db)
   try{
    for(const t of f.tables){db.run(`CREATE TABLE "${t.name}" (${columnsOf(t)})`);for(const row of t.rows)db.run(`INSERT INTO "${t.name}" VALUES (${t.columns.map(()=>'?').join(',')})`,row)}
    const stmt=db.prepare(normalizePracticeSql(l.answer)),columns=stmt.getColumnNames(),values=[]
    try{while(stmt.step())values.push(stmt.get())}finally{stmt.free()}
    return {columns,values}
   }finally{db.close()}
  });expected.set(l.id,results)
 }}
 const modules={}
 for(const name of files){
  const exports=await load(`src/${name}.ts`),clean={}
  for(const [key,value] of Object.entries(exports)){
   if(typeof value==='function')throw Error(`Answer source ${name}.${key} must be serializable`)
   clean[key]=redactSolutions(value)
   if(['workedExampleData','pythonWorkedExamples'].includes(name))for(const e of Object.values(clean[key])){e.output=[];e.explanation='';e.note=''}
   if(Array.isArray(clean[key]))for(const lesson of clean[key])if(lesson&&typeof lesson==='object'&&expected.has(lesson.id))lesson.expectedResults=expected.get(lesson.id)
  }
  modules[`src/${name}.ts`]=Object.entries(clean).map(([key,value])=>`export const ${key}=${JSON.stringify(value)};`).join('\n')
 }
 for(const name of ['pythonAnalystExamples','pythonFoundationExamples']){
  const values=structuredClone((await load(`src/${name}.json`)).default)
  for(const e of Object.values(values)){e.output=[];e.explanation='';e.note=''}
  modules[`src/${name}.json`]='export default '+JSON.stringify(values)
 }
 const banking=redactSolutions((await load('src/sqlBankingCourses.json')).default)
 modules['src/sqlBankingCourses.json']='export default '+JSON.stringify(banking)
 writeFileSync('server/public-answer-modules.json',JSON.stringify(modules)+'\n')
 console.log(`Answer access catalog: ${courses.length} courses; ${Object.keys(modules).length} public modules without solution text.`)
}
