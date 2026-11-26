import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sameResult} from '../shared/excel-labs/compare.mjs'
const origin=process.env.EXCEL_LABS_ORIGIN||'http://127.0.0.1:4197'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url))),practiceCards=JSON.parse(readFileSync(new URL('../server/practice-catalog.json',import.meta.url)))
const labs=Object.fromEntries(['excel-functions','python-excel'].map(s=>[s,JSON.parse(readFileSync(new URL('../server/'+s+'-lab.json',import.meta.url)))]))
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true}),page=await context.newPage()
page.setDefaultTimeout(25000)
let role='admin',progress=[],errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)})
page.on('console',msg=>{if(msg.type()==='error')console.log('BROWSER',msg.text())})
await page.route('**/api/**',async route=>{
 const req=route.request(),url=new URL(req.url()),path=url.pathname
 const reply=json=>route.fulfill({json})
 if(path.endsWith('/stream'))return route.fulfill({headers:{'Content-Type':'text/event-stream'},body:': preview\n\n'})
 if(path==='/api/auth/session')return reply({configured:true,user:{id:'excel-test-'+role,role,name:'Admin Lab',email:'lab@example.test',image:null}})
 if(path==='/api/learning/courses')return reply({courses:courses.filter(c=>role==='admin'||c.id!=='practice/python-excel'),theoryCards:[],practiceCards:practiceCards.filter(c=>role==='admin'||c.id!=='python-excel')})
 if(path==='/api/learning/enrollments'&&req.method()==='PUT')return reply({enrollment:{course:req.postDataJSON().course,status:'approved',enrolledAt:1}})
 if(path==='/api/learning/enrollments')return reply({enrollments:role==='admin'?[]:courses.map(c=>({course:c.id,status:'approved',enrolledAt:1}))})
 if(path==='/api/learning/progress'){if(req.method()==='PUT'){const entry=req.postDataJSON();progress=[{...entry,updatedAt:Date.now()},...progress.filter(x=>x.course!==entry.course||x.lesson!==entry.lesson)];return reply({ok:true})}return reply({progress})}
 if(path.startsWith('/api/learning/excel-labs/'))return (role==='admin'||path.endsWith('/excel-functions'))?reply({course:labs[path.split('/').at(-1)]}):route.fulfill({status:403,json:{error:'Chỉ admin'}})
 return reply({ok:true,coins:0,messages:[],notifications:[],unread:0,courses:[],events:[],rows:[],totals:{}})
})
const editor=()=>page.getByRole('textbox',{name:'Công thức Excel',exact:true})
try{
 await page.goto(origin+'/practice/excel-functions');await editor().waitFor();await page.getByText('Người mới bắt đầu: đọc phần này trước',{exact:true}).waitFor();assert.equal(await page.locator('.excel-beginner-start').getAttribute('open'),'')
 await page.getByText('Cách đọc ô, vùng và các tên tiếng Anh',{exact:true}).click();await page.getByText('Sales!A2:A9',{exact:true}).first().waitFor()
 await page.getByRole('button',{name:'Xem cách làm bài này'}).click();await page.locator('.excel-guide-article').waitFor();assert.match(await page.locator('.excel-guide-article').innerText(),/S01, S02/);assert.equal(await page.getByRole('heading',{name:'2. Viết công thức từng bước',exact:true}).count(),0)
 await page.locator('.excel-guide-article>figure code').first().waitFor();await page.locator('.excel-guide-reference summary').click();await page.locator('.excel-guide-reference code').waitFor();await page.locator('.excel-guide-reference summary').click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'/tmp/excel-beginner-first-guide.png',fullPage:true})
 // Checking a correct answer still works after adding the longer teaching material.
 await editor().fill('=COUNTA(Sales!A2:A9)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor()
 // Sample the teaching material across every module, including the advanced and final-project sections.
 for(const module of labs['excel-functions'].modules){const exercise=module.lessons[0].exercises[0];await page.goto(origin+'/practice/excel-functions?lesson='+exercise.id);await editor().waitFor();await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.locator('.excel-guide-article').waitFor();assert.ok((await page.locator('.excel-guide-article').innerText()).replace(/\s+/g,' ').includes(exercise.beginnerGuide.article[0].text.replace(/\s+/g,' ')),exercise.id);assert.equal(await page.locator('.excel-beginner-start').count(),exercise.id==='excel-functions-1-1-1'?1:0)}
 await page.goto(origin+'/practice/excel-functions?lesson=excel-functions-3-2-3');await editor().waitFor();await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.locator('.excel-guide-table table').waitFor();assert.equal(await page.locator('.excel-guide-table tbody tr').count(),3)
 await page.goto(origin+'/practice/excel-functions?lesson=excel-functions-4-3-1');await editor().waitFor();await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.locator('.excel-guide-article>ol').waitFor();assert.equal(await page.locator('.excel-guide-article>ol>li').count(),3)
 for(const width of [390,320]){await page.setViewportSize({width,height:850});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width))}
 await page.screenshot({path:'/tmp/excel-beginner-mobile.png',fullPage:true})
 await page.goto(origin+'/practice/python-excel');await page.locator('.lesson-panel').waitFor();await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.getByRole('heading',{name:'Gợi ý cách làm',exact:true}).waitFor();assert.equal(await page.locator('.excel-beginner-guide').count(),0)
 role='student';await page.goto(origin+'/practice/python-excel');await page.getByRole('heading',{name:'Bạn không có quyền truy cập'}).waitFor();assert.equal(await page.locator('.excel-beginner-guide').count(),0)
 assert.deepEqual(errors,[]);console.log('PASS: individual articles across 8 modules, no repeated headings, optional reference, onboarding only on first task, formula grading, 320/390px, Python fallback and private access.')
}finally{await context.close();await browser.close()}
