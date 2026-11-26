import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {readFileSync} from 'node:fs'
const verify=Boolean(process.env.MOBILE_FIX_CSS||process.env.MOBILE_DEPLOYED)
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const posts=[]
const garden={water:123,fertilizer:56,coins:28415335,seeds:{daisy:3},plots:Array(12).fill(null),pets:[],animals:{},decorations:[],unlocks:[],harvested:0,history:[],version:1,welcomeGift:'cow',activeGarden:'meadow',missions:[]}
await page.route('**/api/**',r=>{
 const path=new URL(r.request().url()).pathname
 let value={ok:true,items:[],total:0,unreadCount:0,notifications:[],progress:[],courses:[],enrollments:[],badges:[],products:[],orders:[],coins:garden.coins,companion:{name:'Mèo Dứa',species:'cat',careDays:3,lastCareDay:null,hidden:false,resting:false,createdAt:Date.now(),cardId:'fixture-pet'},frame:null,collection:[],universeMessages:[]}
 if(path==='/api/auth/session')value={configured:true,user:{id:'mobile-layout-fixture',name:'Nguyễn Minh Anh',email:'mobile@example.test',role:'plus'}}
 if(path==='/api/learning/garden'){
 if(r.request().method()==='POST'){
 const body=r.request().postDataJSON();posts.push(body);
 for(const a of body.type==='plant-batch'?body.actions:[body]){
 if(a.type==='plant'){garden.plots[a.plot]={flower:a.flower,growth:0};garden.seeds[a.flower]--;}
 if(a.type==='water'){garden.plots[a.plot].growth++;garden.water--;}
 }garden.version++;
 }value={garden}
 }
 if(path.endsWith('/stream'))return r.fulfill({contentType:'text/event-stream',body:': fixture\n\n'})
 return r.fulfill({json:value})
})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.goto('https://duaedu.net/garden');await page.locator('.garden-explore-shell').waitFor();await page.waitForTimeout(1500)
if(process.env.MOBILE_FIX_CSS)await page.addStyleTag({content:readFileSync(process.env.MOBILE_FIX_CSS,'utf8')})
if(process.env.MOBILE_PLAY_JS){await page.addScriptTag({content:readFileSync(process.env.MOBILE_PLAY_JS,'utf8'),type:'module'});await page.waitForTimeout(300)}

async function checkControls(){
 const report=await page.evaluate(()=>{
  const field=document.querySelector('.garden-world-viewport').getBoundingClientRect();
  const nodes=[...document.querySelectorAll('.garden-play-hud button,.garden-tools-toggle,.garden-travel-dock .garden-travel-item,.garden-view-modes button,.garden-explore-controls>button,.world-chat-toggle')].filter(e=>e.getClientRects().length);
  const controls=nodes.map(e=>{const r=e.getBoundingClientRect();return {label:e.getAttribute('aria-label')||e.textContent.trim(),x:r.x,y:r.y,w:r.width,h:r.height,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});
  const overlaps=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;
  const collisions=[];for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++)if(overlaps(controls[i],controls[j]))collisions.push([controls[i].label,controls[j].label]);
  return {field:{x:field.x,y:field.y,w:field.width,h:field.height},controls,collisions,blocking:controls.filter(c=>overlaps(c,{x:field.x,y:field.y,w:field.width,h:field.height}))};
 });
 assert.deepEqual(report.collisions,[],'controls do not overlap');assert.deepEqual(report.blocking,[],'controls never cover the playing field');
 for(const c of report.controls){assert.ok(c.hit,`tap target is reachable: ${c.label}`);assert.ok(c.w>=43&&c.h>=43,`44px touch target: ${c.label}`);}
 assert.ok(report.field.h>=120,'playable field height');return report;
}
for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[568,320],[844,390]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(300);
 const report=await checkControls();
 await page.getByRole('button',{name:/Dạo vườn/}).click();await checkControls();await page.getByRole('button',{name:/Chăm vườn/}).click();
 console.log('PASS layout',width,height,report.field);await page.screenshot({path:`/tmp/farm-play-${width}.png`});
}
await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);
const viewport=page.locator('.garden-world-viewport');
const pan=await viewport.evaluate(e=>{e.scrollLeft+=40;e.scrollTop+=20;return [e.scrollLeft,e.scrollTop]});await page.waitForTimeout(300);assert.deepEqual(await viewport.evaluate(e=>[e.scrollLeft,e.scrollTop]),pan,'manual panning is preserved');
const visible=await page.locator('.garden-tile').evaluateAll(es=>{const v=document.querySelector('.garden-world-viewport').getBoundingClientRect();return es.findIndex(e=>{const r=e.getBoundingClientRect();return r.x>=v.x&&r.right<=v.right&&r.y>=v.y&&r.bottom<=v.bottom})});assert.ok(visible>=0,'visible playable tile');
await page.locator('.garden-tile').nth(visible).tap();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Gieo Cúc họa mi',exact:true}).tap();await page.waitForFunction(()=>!document.querySelector('.garden-seed-dialog[open]'));await page.waitForTimeout(1200);assert.ok(posts.some(p=>p.type==='plant-batch'||p.type==='plant'),'planting succeeds on fixture');
await page.locator('.garden-tools-toggle').tap();await page.locator('#garden-tools-panel').waitFor({state:'visible'});await page.screenshot({path:'/tmp/farm-play-tools.png'});await page.getByRole('button',{name:'Tưới nước',exact:true}).tap();await page.locator('.garden-tile').nth(visible).tap();await page.waitForTimeout(400);assert.ok(posts.some(p=>p.type==='water'),'watering succeeds on fixture');
assert.deepEqual(errors,[]);console.log('PASS: no overlapping controls, no controls on field, 44px reachable tap targets, portrait/landscape walking and farming, manual pan, plant and water via touch; fixture API only');await browser.close();
