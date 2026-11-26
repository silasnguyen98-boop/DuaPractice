import assert from 'node:assert/strict'
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import ts from 'typescript'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const require=createRequire(import.meta.url)
const dir=await mkdtemp('/tmp/thinking-content-check-')
const names=['dataDrivenLessons','growthLessons','growthJourney','thinkingLessonDetails','thinkingCharts','ThinkingVisual','thinkingCaseWorkshops','ThinkingCharacters','thinkingCharactersContent']
try{
 for(const name of names){
  let code=ts.transpileModule(await readFile(`src/${name}.${['ThinkingVisual','ThinkingCharacters'].includes(name)?'tsx':'ts'}`,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText
  code=code.replace(/import ['"]\.\/Thinking(?:Visual|Characters).css['"];?/g,'')
  for(const dep of ['react','react/jsx-runtime'])code=code.replaceAll(`from '${dep}'`,`from '${pathToFileURL(require.resolve(dep)).href}'`).replaceAll(`from "${dep}"`,`from '${pathToFileURL(require.resolve(dep)).href}'`)
  for(const dep of names)code=code.replaceAll(`'./${dep}'`,`'./${dep}.mjs'`)
  await writeFile(`${dir}/${name}.mjs`,code)
 }
 const load=name=>import(pathToFileURL(`${dir}/${name}.mjs`).href)
 const {dataDrivenLessons}=await load('dataDrivenLessons'),{growthLessons}=await load('growthLessons'),{thinkingLessonDetails:details}=await load('thinkingLessonDetails'),{thinkingCharts:charts}=await load('thinkingCharts'),{default:Visual}=await load('ThinkingVisual')
 const {default:Characters}=await load('ThinkingCharacters')
 const {thinkingCharacterStories:stories}=await load('thinkingCharactersContent')
 assert.equal(Object.keys(stories).length,45)
 assert.equal(new Set(Object.values(stories).map(story=>story.scene)).size,10)
 const lessons=[...dataDrivenLessons,...growthLessons]
 assert.equal(lessons.length,45);assert.equal(Object.keys(details).length,45)
 for(const lesson of lessons){
  assert.ok(stories[lesson.id],lesson.id)
  const drawing=renderToStaticMarkup(createElement(Characters,{lessonId:lesson.id}));assert.ok(drawing.includes('<svg'));assert.ok(drawing.includes(stories[lesson.id].question));assert.ok(drawing.includes(stories[lesson.id].description))
  const detail=details[lesson.id];assert.ok(detail,lesson.id)
  assert.equal(lesson.sections.length,2,lesson.id);assert.ok(detail.conclusion?.trim(),lesson.id);assert.equal(detail.review,undefined,lesson.id)
  for(const row of detail.table.rows)assert.equal(row.length,detail.table.columns.length,lesson.id)
  const csv=await readFile(`public/datasets/thinking/${lesson.id}.csv`,'utf8');assert.ok(csv.includes(detail.table.columns[0]),lesson.id)
  const html=renderToStaticMarkup(createElement(Visual,{lessonId:lesson.id}));assert.ok(html.includes('<figure'));assert.ok(!html.includes('NaN')&&!html.includes('undefined'),lesson.id)
 }
 for(const [id,chart] of Object.entries(charts))for(const s of chart.series){assert.equal(s.values.length,chart.labels.length,id);assert.ok(s.values.every(Number.isFinite),id)}
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9)
 near((800*220000-1000*200000)/1e6,-24)
 near(1000*.01*.6*.75,4.5)
 near(140/300*100,46.666666666666664)
 near(15000*.14*.25,525)
 near(.11*170000,18700)
 const se=Math.sqrt(.1*.9/1000+.12*.88/1000)
 near(Math.round((.02-1.96*se)*10000)/100,-.74)
 near(Math.round((.02+1.96*se)*10000)/100,4.74)
 const {thinkingCaseWorkshops}=await load('thinkingCaseWorkshops')
 assert.equal(Object.keys(thinkingCaseWorkshops).length,6)
 const coverage=lessons.map(l=>({id:l.id,length:[...l.sections.map(s=>s.text),details[l.id].explanation.text,details[l.id].worked.text,details[l.id].pitfall,details[l.id].conclusion,...(thinkingCaseWorkshops[l.id]??[]).map(s=>s.text)].join(' ').split(/\s+/).length}))
 console.log(`PASS: ${lessons.length} complete lessons, CSVs, 45 rendered figures, chart data and worked calculations.`)
 console.log(`Vietnamese text length (space-separated units, not linguistic words): ${Math.min(...coverage.map(x=>x.length))}-${Math.max(...coverage.map(x=>x.length))} per lesson.`)
}finally{await rm(dir,{recursive:true,force:true})}
