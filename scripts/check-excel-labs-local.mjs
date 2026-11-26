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
const go=async path=>{await page.goto(origin+path);await page.locator('.excel-lab-problem').waitFor()}
const solve=async()=>{await page.getByRole('button',{name:'Xem lời giải',exact:true}).click();await page.getByRole('button',{name:'Đưa lời giải vào trình soạn thảo'}).click()}
try{
 console.log('Excel UI checks starting');await page.goto(origin+'/practice');await page.getByRole('heading',{name:'Chọn bài thực hành Data'}).waitFor();await page.locator('a[href="/practice/excel-functions"]').first().waitFor();await page.locator('a[href="/practice/python-excel"]').first().waitFor();await go('/practice/excel-functions');assert.equal(await page.locator('.excel-lab-outline .track-link').count(),8)
 assert.equal(await page.locator('.course-enrollment-bar').count(),0);const lessonBox=await page.locator('.lesson-panel').boundingBox(),editorBox=await page.locator('.lab-panel').boundingBox();assert.ok(lessonBox.x<editorBox.x,'same two-column workspace as existing practice classes');await page.locator('.python-outline-button').click();assert.equal(await page.locator('.sidebar').isVisible(),false);await page.locator('.python-outline-button').click();assert.equal(await page.locator('.sidebar').isVisible(),true);await page.getByRole('tab',{name:'Hướng dẫn',exact:true}).click();await page.locator('.excel-guide-article').waitFor();await page.getByRole('tab',{name:'Đề bài',exact:true}).click()
 await page.getByRole('textbox',{name:'Công thức Excel',exact:true}).fill('=COUNTA(Sales!A2:A9)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor();assert.equal(await page.locator('.excel-lab-result .excel-lab-scalar').innerText(),'8')
 await page.waitForTimeout(1000);assert.ok(progress.some(p=>p.lesson==='excel-functions-1-1-1'&&p.completed));await page.reload();await page.locator('.excel-lab-problem').waitFor();assert.equal(await page.getByRole('textbox',{name:'Công thức Excel',exact:true}).inputValue(),'=COUNTA(Sales!A2:A9)')
 await page.getByRole('textbox',{name:'Công thức Excel',exact:true}).fill('=1/0');await page.getByRole('button',{name:'Chạy công thức'}).click();await page.getByRole('alert').filter({hasText:'#DIV/0!'}).waitFor()
 await go('/practice/excel-functions?lesson=excel-functions-6-1-1');await solve();await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor();assert.equal(await page.locator('.excel-lab-result td').count(),6)
 await page.getByRole('tab',{name:'Raw',exact:true}).click();assert.match(await page.locator('.excel-lab-data-panel').innerText(),/Lan/)
 await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/excel-functions-lab-desktop.png',fullPage:true})
 for(const width of [390,320]){await page.setViewportSize({width,height:850});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`)}
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/excel-functions-lab-mobile.png',fullPage:true})
 console.log('Excel UI checks passed; Python UI starting');await page.setViewportSize({width:1440,height:1000});await go('/practice/python-excel?lesson=python-excel-2-2-1');await solve();await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor({timeout:180000});assert.equal(await page.locator('.excel-lab-result .excel-lab-scalar').innerText(),'2900')
 // Validate every Python answer in the actual browser runtime, not a mocked worker.
 console.log('Python xl() UI passed; executing all browser solutions');const outcomes=await page.evaluate(async course=>{
  const exercises=course.modules.flatMap(m=>m.lessons.flatMap(l=>l.exercises));const w=new Worker('/excel-labs/python-worker.js');let id=0;const results=[]
  try{for(const e of exercises){const result=await new Promise((resolve,reject)=>{const request=++id;const timer=setTimeout(()=>reject(new Error('Timeout '+e.id)),120000);w.onerror=ev=>{clearTimeout(timer);reject(new Error(ev.message))};w.onmessage=({data})=>{if(data.id!==request||data.status)return;clearTimeout(timer);data.error?reject(new Error(e.id+': '+data.error)):resolve(data.result)};w.postMessage({id:request,code:e.solution,workbook:course.workbook})});results.push({id:e.id,result,expected:e.expected})}return results}finally{w.terminate()}
 },labs['python-excel'])
 console.log('Python browser solutions returned',outcomes.length);for(const row of outcomes)assert.ok(sameResult(row.result,row.expected),row.id)
 await go('/practice/python-excel?lesson=python-excel-8-3-1');await solve();await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor({timeout:180000});const event=page.waitForEvent('download');await page.getByRole('button',{name:'Tải report.xlsx'}).click();const dl=await event;assert.equal(dl.suggestedFilename(),'report.xlsx');await dl.saveAs('/tmp/excel-lab-report.xlsx');assert.equal(readFileSync('/tmp/excel-lab-report.xlsx').subarray(0,2).toString(),'PK');await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/python-excel-lab-desktop.png',fullPage:true})
 // Cancellation must recover a blocked Python run.
 await page.getByRole('button',{name:'Đưa lời giải vào trình soạn thảo'}).click();const editor=page.getByRole('textbox',{name:'Mã Python',exact:true});await editor.fill('while True:\n    pass');await page.getByRole('button',{name:'Chạy Python',exact:true}).click();await page.getByRole('button',{name:'Dừng',exact:true}).click();await page.getByRole('alert').filter({hasText:'Đã dừng'}).waitFor()
 // Non-admins stay blocked even with the mocked enrollment list claiming approval.
 role='student';await page.goto(origin+'/practice/python-excel');await page.getByRole('heading',{name:'Bạn không có quyền truy cập'}).waitFor();assert.equal(await page.locator('.excel-lab-problem').count(),0)
 await page.goto(origin+'/practice');await page.getByRole('heading',{name:'Chọn bài thực hành Data'}).first().waitFor();assert.equal(await page.locator('a[href="/practice/python-excel"]').count(),0)
 assert.deepEqual(errors,[])
 console.log(`PASS: Excel run/check/draft restoration, dynamic arrays, 320/390px, ${outcomes.length} real Pyodide solutions, report.xlsx download, cancellation, admin-only UI.`)
}finally{await context.close();await browser.close()}
