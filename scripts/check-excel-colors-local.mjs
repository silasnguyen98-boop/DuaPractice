import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sameResult} from '../shared/excel-labs/compare.mjs'
const origin=process.env.EXCEL_LABS_ORIGIN||'http://127.0.0.1:4197'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url))),practiceCards=JSON.parse(readFileSync(new URL('../server/practice-catalog.json',import.meta.url)))
const labs=Object.fromEntries(['excel-functions','python-excel'].map(s=>[s,JSON.parse(readFileSync(new URL('../server/'+s+'-lab.json',import.meta.url)))]))
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true}),page=await context.newPage()
page.setDefaultTimeout(25000)
let role='guest',progress=[],errors=[],enrolled=[],joins=0
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)})
page.on('console',msg=>{if(msg.type()==='error')console.log('BROWSER',msg.text())})
await page.route('**/api/**',async route=>{
 const req=route.request(),url=new URL(req.url()),path=url.pathname
 const reply=json=>route.fulfill({json})
 if(path.endsWith('/stream'))return route.fulfill({headers:{'Content-Type':'text/event-stream'},body:': preview\n\n'})
 if(path==='/api/auth/session')return reply({configured:true,user:role==='anonymous'?null:{id:'excel-test-'+role,role,name:'Người học',email:'lab@example.test',image:null}})
 if(path==='/api/learning/courses')return reply({courses:courses.filter(c=>role==='admin'||c.id!=='practice/python-excel'),theoryCards:[],practiceCards:practiceCards.filter(c=>role==='admin'||c.id!=='python-excel')})
 if(path==='/api/learning/enrollments'){if(req.method()==='PUT'){joins++;const e={course:req.postDataJSON().course,status:'approved',enrolledAt:1};enrolled=[e];return reply({enrollment:e})}return reply({enrollments:enrolled})}
 if(path==='/api/learning/progress'){if(req.method()==='PUT'){const entry=req.postDataJSON();progress=[{...entry,updatedAt:Date.now()},...progress.filter(x=>x.course!==entry.course||x.lesson!==entry.lesson)];return reply({ok:true})}return reply({progress})}
 if(path.startsWith('/api/learning/excel-labs/'))return (role!=='anonymous'&&(role==='admin'||path.endsWith('/excel-functions')))?reply({course:labs[path.split('/').at(-1)]}):route.fulfill({status:403,json:{error:'Chỉ admin'}})
 return reply({ok:true,coins:0,messages:[],notifications:[],unread:0,courses:[],events:[],rows:[],totals:{}})
})
try{
 for(const theme of ['light','dark']){
 await context.addInitScript(t=>localStorage.setItem('dua-color-theme',t),theme)
 await page.goto(origin+'/practice/excel-functions');const editor=page.getByRole('textbox',{name:'Công thức Excel',exact:true});await editor.waitFor()
 await editor.fill('=IF(Sales!$A$2>10,"Đạt ""KPI""",FALSE)');await page.waitForTimeout(250)
 for(const kind of ['function','reference','number','string','boolean','operator','punctuation'])assert.ok(await editor.locator('.excel-token-'+kind).count()>0,kind)
 const colors=await editor.locator('[class*=excel-token-]').evaluateAll(es=>es.map(e=>({text:e.textContent,color:getComputedStyle(e).color})));assert.ok(new Set(colors.map(c=>c.color)).size>=5);console.log('PASS',theme,JSON.stringify(colors))
 await editor.fill('=COUNTA(Sales!A2:A9)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor()
 }
 assert.deepEqual(errors,[])
}finally{await context.close();await browser.close()}
