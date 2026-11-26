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
const luminance=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
try{
 for(const theme of ['dark','light']){
 await context.addInitScript(t=>localStorage.setItem('dua-color-theme',t),theme)
 await page.goto(origin+'/practice/excel-functions');await page.getByRole('textbox',{name:'Công thức Excel',exact:true}).waitFor()
 for(const width of [1440,390,320]){
 await page.setViewportSize({width,height:1000})
 for(const sheet of ['Sales','Products','Raw','Targets']){
 await page.locator('.excel-lab-sheet-tabs').getByRole('tab',{name:sheet,exact:true}).click()
 const cells=await page.locator('.dataset-block .excel-lab-grid :is(th,td)').evaluateAll(els=>els.filter(e=>e.textContent.trim()).map(e=>{const s=getComputedStyle(e);let p=e,bg=s.backgroundColor;while(bg==='rgba(0, 0, 0, 0)'&&p.parentElement){p=p.parentElement;bg=getComputedStyle(p).backgroundColor}return {text:e.textContent,color:s.color,bg}}))
 assert.ok(cells.length>3)
 for(const c of cells){const a=luminance(c.color),b=luminance(c.bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);assert.ok(ratio>=4.5,JSON.stringify({theme,width,sheet,...c,ratio}))}
 }
 if(theme==='dark'&&width===390){await page.locator('.excel-lab-sheet-tabs').getByRole('tab',{name:'Products',exact:true}).click();await page.locator('.dataset-block').screenshot({path:'/tmp/excel-table-dark-fixed.png'})}
 }
 console.log('PASS table contrast >=4.5:1:',theme,'all sheets at desktop/390/320')
 }
 assert.deepEqual(errors,[])
}finally{await context.close();await browser.close()}
