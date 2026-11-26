import './build-thinking-foundations.mjs'
import { requiresProAccount } from '../server/pro-only-courses.mjs'
import ts from 'typescript'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
const cache = new Map()
function moduleUrl(path) {
  path = resolve(path)
  if (cache.has(path)) return cache.get(path)
  const source = readFileSync(path, 'utf8')
  let code = path.endsWith('.json') ? `export default ${source}` : ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  code = code.replace(/from ['"](.\/.+?)['"](?:\s+with\s+\{\s*type:\s*['"]json['"]\s*\})?/g, (_, dependency) => `from '${moduleUrl(resolve(dirname(path), dependency.endsWith('.json') ? dependency : dependency + '.ts'))}'`)
  const url = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
  cache.set(path, url)
  return url
}
const { learningCourses } = await import(moduleUrl('src/learningCourses.ts'))
const catalog = Object.fromEntries(learningCourses.map(course => [course.id, course.lessons.map(lesson => lesson.id)]))
writeFileSync('server/ranking-catalog.json', JSON.stringify(catalog, null, 2) + '\n')
const enrollmentCatalog = learningCourses.filter(course => course.lessons.length).map(({ id, title, kind, path }) => ({ id, title, kind, path: path ?? `/${id}`, mode: requiresProAccount(id) || ['theory/growth-analytics', 'theory/python-data-analyst-advanced'].includes(id) || (id.startsWith('practice/') && !['practice/python', 'practice/sql', 'practice/excel-functions'].includes(id)) || id.startsWith('certification/') ? 'approval' : 'open', ...(['theory/da-interview-intern','theory/cv-portfolio-da','practice/excel-functions'].includes(id)?{pricing:'free'}:requiresProAccount(id) ? {pricing:'members'} : {}) }))
const classCatalog = JSON.parse(readFileSync('server/class-catalog.json', 'utf8'))
writeFileSync('server/course-catalog.json', JSON.stringify([...enrollmentCatalog, ...classCatalog], null, 2) + '\n')
const { theoryCatalog } = await import(moduleUrl('src/theoryCatalog.ts'))
writeFileSync('server/theory-catalog.json', JSON.stringify(theoryCatalog.filter(c=>c.group!=='practice').map(({id,title,description,level,tag,course,group,subject,cover},sortOrder)=>({id,title,description,level,tag,course,group,subject,cover,sortOrder,visible:true})),null,2)+'\n')

const { practiceCatalog } = await import(moduleUrl('src/practiceCatalog.ts'))
writeFileSync('server/practice-catalog.json', JSON.stringify(practiceCatalog.map(({id,title,description,level,tag,course,group,subject,cover},sortOrder)=>({id,title,description,level,tag,course,group,subject,cover,sortOrder,visible:true})),null,2)+'\n')

// Page lists need titles and lesson IDs, never lesson bodies or runtime datasets.
const summarizeLessons=lessons=>lessons.map(({id,title})=>({id,title}))
writeFileSync('src/courseSummaries.json',JSON.stringify(learningCourses.map(({id,title,kind,path,lessons})=>({id,title,kind,path:path??`/${id}`,lessons:summarizeLessons(lessons)})))+'\n')
writeFileSync('src/libraryCards.json',JSON.stringify({theory:theoryCatalog.map(card=>({...card,lessons:summarizeLessons(card.lessons)})),practice:practiceCatalog.map(card=>({...card,lessons:summarizeLessons(card.lessons)}))})+'\n')
const {courseIntroductions}=await import(moduleUrl('src/courseIntroductions.ts'))
writeFileSync('src/courseIntroductionKeys.json',JSON.stringify(Object.keys(courseIntroductions))+'\n')

// Editable lesson sources retain their original schema and stable lesson IDs.
const editableCourses = learningCourses.filter(c => c.id.startsWith('theory/') || c.id.startsWith('certification/')).map(c => ({...c, lessons:c.id==='certification/power-bi'?JSON.parse(readFileSync('src/pl300Lessons.json','utf8')):c.lessons}))
const {statisticsEditableLessons}=await import(moduleUrl('src/statisticsEditableLessons.ts'))
const {mathEditableLessons}=await import(moduleUrl('src/mathEditableLessons.ts'))
const {da101EditableLessons}=await import(moduleUrl('src/da101EditableLessons.ts'))
for (const course of editableCourses) {
  if(course.id==='theory/da101')course.lessons=da101EditableLessons
  if(course.id==='theory/statistics')course.lessons=statisticsEditableLessons
  if(course.id==='theory/applied-math')course.lessons=[course.lessons[0],...mathEditableLessons]
  const name=course.id.slice('theory/'.length)
  if (['domain-knowledge','data-driven-marketing','financial-analytics','banking-analytics','ecommerce-analytics','operations-analytics','product-analytics'].includes(name)) course.lessons=JSON.parse(readFileSync(`server/${name}.json`,'utf8')).lessons
}
writeFileSync('server/lesson-content-catalog.json', JSON.stringify(editableCourses)+'\n')
const {buildAnswerCatalog}=await import('./build-answer-catalog.mjs')
await buildAnswerCatalog({moduleUrl,learningCourses,editableCourses})
