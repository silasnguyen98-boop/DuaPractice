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
const title='Phân tích dữ liệu trong Excel (Cơ bản)'
try{
 await page.goto(origin+'/practice');await page.getByRole('heading',{name:title,exact:true}).waitFor();assert.equal(await page.locator('a[href="/practice/python-excel"]').count(),0)
 await page.getByRole('link',{name:'Bắt đầu học: '+title,exact:true}).click();const editor=page.getByRole('textbox',{name:'Công thức Excel',exact:true});await editor.waitFor();await page.waitForTimeout(500);assert.equal(joins,1);assert.equal(await page.locator('.course-enrollment-bar').count(),0);assert.ok(!await page.locator('.learning-overview').innerText().then(t=>t.includes('CHỈ ADMIN')))
 await editor.fill('=COUNTA(Sales!A2:A9)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor();await page.waitForTimeout(900);assert.ok(progress.some(e=>e.course==='practice/excel-functions'&&e.completed))
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'/tmp/excel-open-guest.png',fullPage:true})
 await page.goto(origin+'/practice/python-excel');await page.getByRole('heading',{name:'Bạn không có quyền truy cập'}).waitFor()
 role='anonymous';enrolled=[];await page.goto(origin+'/practice/excel-functions');await page.getByRole('heading',{name:'Đăng nhập để làm bài thực hành cơ bản'}).waitFor();assert.equal(await page.getByRole('textbox',{name:'Công thức Excel',exact:true}).count(),0)
 assert.deepEqual(errors,[]);console.log('PASS: new name, free guest entry, one automatic approved enrollment, grading/progress, anonymous sign-in gate; Python still private.')
}finally{await context.close();await browser.close()}
