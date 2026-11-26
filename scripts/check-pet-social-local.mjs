// Isolated QA only: use three synthetic users, never production accounts.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.PET_SOCIAL_QA_ORIGIN??'http://127.0.0.1:4196'
const browser=await chromium.launch({headless:true}),contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:1440,height:1000}}))),pages=await Promise.all(contexts.map(c=>c.newPage())),[a,b,c]=pages,errors=[]
for(const p of pages){p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))}
const dialog=p=>p.getByRole('dialog'),log=p=>dialog(p).getByRole('log'),close=p=>p.getByRole('button',{name:'Đóng bạn bè và hộp thư',exact:true}).click()
async function post(p,path,body){return p.evaluate(async({path,body})=>{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()}},{path,body})}
async function count(p){return p.evaluate(async()=>await(await fetch('/api/pet-social/qa-count')).json())}
try{
 await Promise.all(pages.map((p,i)=>p.goto(`${origin}/__test/login?as=${['a','b','c'][i]}`)))
 await Promise.all(pages.map(p=>p.locator('.pet-room-connection.is-online').waitFor({state:'attached'})))
 await Promise.all(pages.map(async p=>{try{const close=p.getByRole('button',{name:'Đóng điểm danh',exact:true});await close.waitFor({timeout:5000});await close.click()}catch{ /* Existing daily reward dialog may already be acknowledged. */ }}))
 await a.waitForFunction(()=>document.querySelectorAll('.pet-room-player').length===3)
 await a.waitForTimeout(1200)
 for(const [i,p] of pages.entries())assert.equal((await post(p,'/api/pet-room/move',{x:50+i*4,y:66})).status,200)
 await a.getByRole('button',{name:'Tương tác với Bình Mây',exact:true}).click()
 await a.getByRole('button',{name:'Kết bạn',exact:true}).click()
 await a.getByRole('button',{name:'Đã gửi lời mời',exact:true}).waitFor()
 await b.getByRole('button',{name:'Tương tác với An Dứa',exact:true}).click()
 await b.getByRole('button',{name:'Chấp nhận kết bạn',exact:true}).click()
 await Promise.all([a,b].map(p=>p.getByRole('button',{name:'Đã là bạn bè',exact:true}).waitFor()))
 await a.screenshot({path:'/tmp/dua-pet-social-profile.png'})
 await Promise.all([a,b].map(p=>p.getByRole('button',{name:'Nhắn tin',exact:true}).click()))
 const before=await a.locator('.pet-room-player.is-you').evaluate(el=>({left:el.style.left,top:el.style.top}))
 const secret=`Xin chào wasd WASD <img src=x onerror=alert(1)> ${Date.now()}`
 await a.getByRole('textbox',{name:'Nhắn riêng cho Bình Mây',exact:true}).fill(secret)
 await a.getByRole('button',{name:'Gửi tin nhắn riêng',exact:true}).click()
 await log(b).getByText(secret,{exact:true}).waitFor()
 assert.equal(await log(b).locator('img').count(),0)
 assert.deepEqual(await a.locator('.pet-room-player.is-you').evaluate(el=>({left:el.style.left,top:el.style.top})),before,'typing does not move the pet')
 assert.equal(await c.getByText(secret,{exact:true}).count(),0)
 assert.equal(await a.locator('.pet-room-speech').filter({hasText:secret}).count(),0,'DM does not become public/table speech')
 const reply=`Chào bạn Dứa ${Date.now()}`
 await b.getByRole('textbox',{name:'Nhắn riêng cho An Dứa',exact:true}).fill(reply);await b.getByRole('button',{name:'Gửi tin nhắn riêng',exact:true}).click();await log(a).getByText(reply,{exact:true}).waitFor()
 // Delay the summary refresh until after our own send response: an earlier
 // incoming message must not be skipped by an optimistic outgoing message ID.
 await a.waitForTimeout(800)
 let holdSummary=true;const held=[]
 await a.route('**/api/pet-social',route=>{if(route.request().method()==='GET'&&holdSummary){held.push(route);return}return route.continue()})
 const racingPeer=`Tin đến trước khi gửi ${Date.now()}`,racingOwn=`Tin gửi cùng lúc ${Date.now()}`
 await b.getByRole('textbox',{name:'Nhắn riêng cho An Dứa',exact:true}).fill(racingPeer);await b.getByRole('button',{name:'Gửi tin nhắn riêng',exact:true}).click();await log(b).getByText(racingPeer,{exact:true}).waitFor()
 await a.waitForTimeout(350)
 await a.getByRole('textbox',{name:'Nhắn riêng cho Bình Mây',exact:true}).fill(racingOwn);await a.getByRole('button',{name:'Gửi tin nhắn riêng',exact:true}).click();await log(a).getByText(racingOwn,{exact:true}).waitFor()
 holdSummary=false;await Promise.all(held.map(r=>r.continue()));await a.unroute('**/api/pet-social')
 await log(a).getByText(racingPeer,{exact:true}).waitFor()
 await a.waitForTimeout(800)
 // Drop the response after a successful server commit, then retry the same UUID.
 const oldCount=(await count(a)).messages;let drop=true,blockReads=false
 await a.route('**/api/pet-social/*/messages*',async route=>{
  if(route.request().method()==='POST'&&drop){drop=false;const r=await route.fetch();assert.equal(r.status(),200);blockReads=true;return route.abort('connectionfailed')}
  if(route.request().method()==='GET'&&blockReads)return route.abort('connectionfailed')
  return route.continue()
 })
 const retry=`Tin nhắn gửi lại an toàn ${Date.now()}`
 await a.getByRole('textbox',{name:'Nhắn riêng cho Bình Mây',exact:true}).fill(retry);await a.getByRole('button',{name:'Gửi tin nhắn riêng',exact:true}).click()
 await a.getByRole('button',{name:'Gửi lại tin nhắn riêng',exact:true}).waitFor();assert.equal((await count(a)).messages,oldCount+1)
 await a.getByRole('button',{name:'Gửi lại tin nhắn riêng',exact:true}).click();await log(a).getByText(retry,{exact:true}).waitFor();assert.equal((await count(a)).messages,oldCount+1)
 blockReads=false;await a.unroute('**/api/pet-social/*/messages*')
 await log(b).getByText(retry,{exact:true}).waitFor()
 assert.equal(await log(a).getByText(retry,{exact:true}).count(),1)
 await b.getByLabel('Tùy chọn cuộc trò chuyện',{exact:true}).click();await b.getByRole('button',{name:'Chặn tài khoản',exact:true}).click()
 await a.waitForFunction(()=>document.querySelector('.pet-social-compose input')?.disabled===true)
 await b.getByRole('button',{name:'Bỏ chặn',exact:true}).click();await a.waitForFunction(()=>document.querySelector('.pet-social-compose input')?.disabled===false)
 await a.setViewportSize({width:390,height:844});await a.screenshot({path:'/tmp/dua-pet-social-mobile.png'})
 for(const width of [390,320]){await a.setViewportSize({width,height:844});assert.ok(await dialog(a).evaluate(el=>el.scrollWidth<=el.clientWidth),'dialog does not overflow');const box=await dialog(a).boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width)}
 await close(a);await a.reload();await a.locator('.pet-room-connection.is-online').waitFor({state:'attached'});await a.getByRole('button',{name:'Bạn bè và hộp thư riêng',exact:true}).click();await a.locator('.pet-social-contact').filter({hasText:'Bình Mây'}).click();await log(a).getByText(secret,{exact:true}).waitFor();await log(a).getByText(retry,{exact:true}).waitFor()
 const people=await a.evaluate(async()=>await(await fetch('/api/pet-social')).json()),peer=people.contacts.find(p=>p.name==='Bình Mây')
 assert.equal(await c.evaluate(async id=>(await fetch(`/api/pet-social/${id}/messages`)).status,peer.id),404)
 await c.getByRole('button',{name:'Bạn bè và hộp thư riêng',exact:true}).click();assert.equal(await c.locator('.pet-social-contact').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS: real three-user cafe interaction, recipient-approved friends, private live DM, WASD input isolation, HTML stays text, lost-response retry without duplicates, block/unblock, persisted history after reload, outsider denial, mobile 390/320 layouts.')
}finally{await browser.close()}
