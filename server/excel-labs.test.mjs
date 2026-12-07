import {applyExcelCourseOpening} from './excel-course-opening.mjs'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {excelLabs,excelLabExercises} from './excel-labs.mjs'
import {evaluateFormula} from '../shared/excel-labs/formulas.mjs'
import {sameResult} from '../shared/excel-labs/compare.mjs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const workbook=excelLabs.get('excel-functions').workbook

test('both curricula have eight modules, three lessons per module and independently runnable exercises',()=>{
 const ids=new Set()
 for(const course of excelLabs.values()){
  assert.equal(course.modules.length,8)
  for(const m of course.modules){assert.equal(m.lessons.length,3);for(const l of m.lessons){assert.ok(l.explanation.length>50);assert.ok(l.exercises.length>=2);for(const e of l.exercises){assert.ok(!ids.has(e.id));ids.add(e.id);assert.ok(e.prompt&&e.hint&&e.solution);assert.ok(e.expected);assert.ok(!sameResult({value:null,artifact:null},e.expected))}}}
 }
 assert.equal(ids.size,100)
})
test('every Excel reference answer agrees with its persisted expected result',()=>{
 for(const e of excelLabExercises('practice/excel-functions'))assert.ok(sameResult(evaluateFormula(e.solution,workbook,e.sheet),e.expected.value),e.id)
})
test('formula interpreter supports independent known business totals, arrays and Excel references',()=>{
 const run=s=>evaluateFormula(s,workbook)
 assert.equal(run('=SUM(Sales[Revenue])'),2900)
 assert.equal(run('=SUMIFS(Sales[Revenue],Sales[Status],"Paid")'),2000)
 assert.equal(run('=SUMPRODUCT(Sales[Qty],Sales[Price])'),2900)
 assert.equal(run('=LET(total,SUM(Sales[Revenue]),total*(1+VAT))'),3190.0000000000005)
 assert.deepEqual(run('=FILTER(Sales[OrderID],Sales[Status]="Paid")'),[['S01'],['S02'],['S04'],['S05'],['S07'],['S08']])
 assert.equal(run('=Sales!$E$2*Sales!$F$2'),200)
 assert.equal(run('=xlookup("p02",Products[Product],Products[Cost])'),180)
 assert.equal(run('=IF(FALSE,1/0,42)'),42)
 assert.equal(run('=IFERROR(1/0,0)'),0)
 assert.deepEqual(run('=SEQUENCE(2,3,10,2)'),[[10,12,14],[16,18,20]])
 assert.equal(run('=DAY(EOMONTH(DATE(2024,2,1),0))'),29)
 assert.equal(run('=SUMIFS(Sales[Revenue],Sales[Revenue],">=400")'),1900)
})
test('negative conditional extrema, bad formulas, limits and missing lookups',()=>{
 const w={sheets:[{name:'Values',rows:[['N','Group'],[-3,'A'],[-8,'A']]}]}
 assert.equal(evaluateFormula('=MAXIFS(Values!A2:A3,Values!B2:B3,"A")',w),-3)
 assert.equal(evaluateFormula('=MINIFS(Values!A2:A3,Values!B2:B3,"A")',w),-8)
 for(const formula of ['SUM(1)','=1/0','=XLOOKUP("P99",Products[Product],Products[Cost])','=SEQUENCE(99999999)','=globalThis.constructor("return process")()','=SUM(1,2','=A0'])assert.throws(()=>evaluateFormula(formula,workbook),undefined,formula)
 assert.ok(sameResult({a:1,b:[2,3]},{b:[2,3],a:1+1e-10}));assert.ok(!sameResult([[1],[2]],[[2],[1]]))
})
test('Excel is available to all signed-in roles; Python Excel remains admin-only',async()=>{
 const s=createStore(':memory:'),origin='http://localhost',server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null})
 const users=new Map(['guest','plus','student','admin'].map(role=>{const session=s.signIn({sub:'excel-open-'+role,email:role+'@open.test',name:role,email_verified:true},86400000);s.db.prepare('UPDATE users SET role=? WHERE id=?').run(role,session.user.id);return [role,session]}))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const headers=role=>({cookie:`datalab_session=${users.get(role).sessionToken}`,origin,'Content-Type':'application/json'})
 try{
  const publicCatalog=await(await fetch(base+'/api/learning/courses')).json()
  const policy=publicCatalog.courses.find(c=>c.id==='practice/excel-functions');assert.equal(policy.title,'Phân tích dữ liệu trong Excel (Cơ bản)');assert.equal(policy.mode,'open');assert.equal(policy.pricing,'free')
  assert.ok(publicCatalog.practiceCards.some(c=>c.course==='practice/excel-functions'));assert.ok(!publicCatalog.practiceCards.some(c=>c.course==='practice/python-excel'))
  for(const slug of excelLabs.keys()){
   const course='practice/'+slug,endpoint='/api/learning/excel-labs/'+slug
   assert.equal((await fetch(base+endpoint)).status,401)
   for(const role of ['guest','plus','student','admin']){
    const allowed=slug==='excel-functions'||role==='admin'
    if(slug==='python-excel'&&role!=='admin')s.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,?)").run(users.get(role).user.id,course,Date.now(),'approved')
    assert.equal((await fetch(base+endpoint,{headers:headers(role)})).status,allowed?200:403)
    assert.equal((await fetch(base+'/api/auth/access',{method:'POST',headers:headers(role),body:JSON.stringify({course,action:'practice'})})).status,allowed?200:403)
    const payload={course,lesson:excelLabExercises(course)[0].id,completed:false,code:'=COUNTA(Sales!A2:A9)'}
    assert.equal((await fetch(base+'/api/learning/progress',{method:'PUT',headers:headers(role),body:JSON.stringify(payload)})).status,allowed?200:403)
    const enrolled=await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:headers(role),body:JSON.stringify({course})});assert.equal(enrolled.status,allowed?200:403)
    if(allowed){if(slug==='excel-functions')assert.equal((await enrolled.json()).enrollment.status,'approved');assert.equal((await fetch(base+'/api/learning/progress',{method:'PUT',headers:headers(role),body:JSON.stringify({...payload,lesson:'forged-exercise'})})).status,400)}
   }
  }
  const h={...headers('guest'),origin:'https://evil.test'}
  assert.equal((await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:h,body:JSON.stringify({course:'practice/excel-functions'})})).status,403)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(users.get('guest').user.id)
  assert.equal(s.hasCourseAccess(users.get('guest').user,'practice/excel-functions'),false)
  assert.equal((await fetch(base+'/api/learning/excel-labs/excel-functions',{headers:headers('guest')})).status,401)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('new routes round-trip and switching subject exits the selected lab',()=>{
 for(const slug of excelLabs.keys()){const path='/practice/'+slug,route=parseRoute(path);assert.equal(route.practiceCourse,slug);assert.equal(route.language,slug==='excel-functions'?'excel':'python');assert.equal(routePath(route),path);assert.equal(normalizeRoute({...route,language:'sql'}).practiceCourse,undefined)}
 assert.equal(routePath(parseRoute('/theory/excel')),'/theory/excel')
})

test('Excel beginner guidance covers every lesson/exercise and all small examples run correctly',()=>{
 const c=excelLabs.get('excel-functions');assert.ok(c.beginnerIntro.audience.includes('phần 1'));assert.ok(c.beginnerIntro.howTo.length>=5);assert.ok(c.beginnerIntro.glossary.length>=6)
 for(const m of c.modules){assert.ok(m.beginnerLevel);for(const l of m.lessons){assert.ok(l.explanation.trim());assert.ok(l.beginnerGuide.goal.trim());const sample=l.beginnerGuide.example;assert.ok(sameResult(evaluateFormula(sample.formula,c.workbook),sample.expected),l.id);for(const e of l.exercises){const g=e.beginnerGuide;assert.ok(g.article?.length,e.id);for(const block of g.article){assert.ok(['paragraph','code','steps','table','note','heading'].includes(block.kind),e.id);if(block.kind==='steps')assert.ok(block.items.every(x=>x.trim()),e.id);else if(block.kind==='table')assert.ok(block.rows.every(row=>row.length===block.headers.length),e.id);else assert.ok(block.text.trim(),e.id)}}}}
})

test('opening migration changes only Excel metadata/policy and runs once',()=>{
 const s=createStore(':memory:');try{
  const py=s.coursePolicies().find(c=>c.id==='practice/python-excel')
  s.db.prepare("DELETE FROM app_migrations WHERE scope='course-release'").run()
  s.db.prepare("UPDATE theory_courses SET title='Excel Functions cho Data Analyst',visible=0 WHERE id='excel-functions'").run()
  s.db.prepare("UPDATE course_policies SET mode='approval',pricing='members',price_vnd=100 WHERE course='practice/excel-functions'").run()
  applyExcelCourseOpening(s.db)
  const p=s.coursePolicies().find(c=>c.id==='practice/excel-functions');assert.equal(p.mode,'open');assert.equal(p.pricing,'free');assert.equal(p.priceVnd,null);assert.equal(p.title,'Phân tích dữ liệu trong Excel (Cơ bản)');assert.equal(s.practiceCourses().find(c=>c.id==='excel-functions').visible,true)
  assert.deepEqual(s.coursePolicies().find(c=>c.id==='practice/python-excel'),py)
  s.db.prepare("UPDATE theory_courses SET title='Tên chỉnh sau phát hành' WHERE id='excel-functions'").run();applyExcelCourseOpening(s.db);assert.equal(s.coursePolicies().find(c=>c.id==='practice/excel-functions').title,'Tên chỉnh sau phát hành')
 }finally{s.close()}
})
