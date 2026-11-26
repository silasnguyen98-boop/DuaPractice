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
async function type(text){await editor().click();await editor().press('ControlOrMeta+a');await editor().press('Backspace');await editor().pressSequentially(text,{delay:65})}
try{
 await page.goto(origin+'/practice/excel-functions');await editor().waitFor()
 await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.locator('.excel-guide-article').waitFor();assert.match(await page.locator('#excel-reading-guide-panel').innerText(),/COUNTA/)
 await page.getByRole('tab',{name:'Đề bài',exact:true}).click()
 await type('=SU');await page.locator('.cm-tooltip-autocomplete').waitFor();await page.getByRole('option').filter({hasText:'SUM('}).first().click();assert.equal(await editor().innerText(),'=SUM()');assert.match(await page.locator('.excel-formula-signature').innerText(),/Cộng/)
 // The caret is inserted inside the parentheses. Complete a table column there.
 await editor().pressSequentially('Sales[Rev',{delay:65});await page.getByRole('option').filter({hasText:'Sales[Revenue]'}).first().waitFor();await page.locator('.cm-tooltip-autocomplete [aria-selected="true"]').waitFor();await page.waitForTimeout(150);await editor().press('Tab');assert.equal(await editor().innerText(),'=SUM(Sales[Revenue])')
 await page.getByRole('button',{name:'Chạy công thức',exact:true}).click();assert.equal(await page.locator('.excel-lab-result .excel-lab-scalar').innerText(),'2900')
 await type('=IF(TRUE,');await editor().press('Escape');assert.equal(await page.locator('.excel-formula-signature strong').innerText(),'value_if_true')
 await type('=IF(A1="SU');await page.waitForTimeout(500);assert.equal(await page.locator('.cm-tooltip-autocomplete').count(),0)
 // Explicit suggestions work without a hardware keyboard, including at the initial equals sign.
 await type('=');await page.getByRole('button',{name:/Gợi ý hàm/}).click();await page.getByRole('option').filter({hasText:'COUNTA('}).first().waitFor();await page.getByRole('option').filter({hasText:'COUNTA('}).first().click();await editor().pressSequentially('Sales!A2:A9',{delay:30});await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await page.locator('.excel-lab-pass').waitFor()
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'/tmp/excel-hints-desktop.png',fullPage:true})
 for(const width of [390,320]){await page.setViewportSize({width,height:850});await type('=SU');await page.locator('.cm-tooltip-autocomplete').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await editor().press('Escape')}
 await page.getByRole('button',{name:'Gợi ý bài',exact:true}).click();await page.locator('.excel-guide-article').waitFor();await page.screenshot({path:'/tmp/excel-hints-mobile.png',fullPage:true})
 assert.deepEqual(errors,[]);console.log('PASS: function/column completion, argument help, Tab selection, no suggestions inside strings, explicit mobile suggestions, hint shortcut, formula execution, 320/390px.')
}finally{await context.close();await browser.close()}
