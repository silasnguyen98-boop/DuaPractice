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
const enrollmentCatalog = learningCourses.filter(course => course.lessons.length).map(({ id, title, kind, path }) => ({ id, title, kind, path: path ?? `/${id}`, mode: requiresProAccount(id) || ['theory/data-driven', 'theory/growth-analytics', 'theory/python-data-analyst-advanced'].includes(id) || (id.startsWith('practice/') && !['practice/python', 'practice/sql'].includes(id)) || id.startsWith('certification/') ? 'approval' : 'open', ...(requiresProAccount(id) ? {pricing:'members'} : {}) }))
const classCatalog = JSON.parse(readFileSync('server/class-catalog.json', 'utf8'))
writeFileSync('server/course-catalog.json', JSON.stringify([...enrollmentCatalog, ...classCatalog], null, 2) + '\n')
const { theoryCatalog } = await import(moduleUrl('src/theoryCatalog.ts'))
writeFileSync('server/theory-catalog.json', JSON.stringify(theoryCatalog.filter(c=>c.group!=='practice').map(({id,title,description,level,tag,course,group,subject,cover},sortOrder)=>({id,title,description,level,tag,course,group,subject,cover,sortOrder,visible:true})),null,2)+'\n')

const { practiceCatalog } = await import(moduleUrl('src/practiceCatalog.ts'))
writeFileSync('server/practice-catalog.json', JSON.stringify(practiceCatalog.map(({id,title,description,level,tag,course,group,subject,cover},sortOrder)=>({id,title,description,level,tag,course,group,subject,cover,sortOrder,visible:true})),null,2)+'\n')
