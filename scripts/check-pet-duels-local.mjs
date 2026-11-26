// Three synthetic users against the isolated localhost RAM-only QA server.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.PET_SOCIAL_QA_ORIGIN??'http://127.0.0.1:4196',browser=await chromium.launch({headless:true}),contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:1440,height:1000}}))),pages=await Promise.all(contexts.map(c=>c.newPage())),[a,b,c]=pages,errors=[]
for(const p of pages){p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message))}
const state=(p,id)=>p.evaluate(async id=>{const r=await fetch(`/api/pet-social/challenges/${id}`);return {status:r.status,body:await r.json()}},id)
const active=p=>p.evaluate(async()=>await(await fetch('/api/pet-social/challenges')).json())
async function incoming(p){await p.getByRole('button',{name:'Bạn bè và hộp thư riêng',exact:true}).click();await p.getByRole('button',{name:/^Đấu vui/}).click();await p.getByRole('button',{name:'Đồng ý chơi',exact:true}).waitFor()}
async function close(p){await p.getByRole('button',{name:'Đóng bạn bè và hộp thư',exact:true}).click()}
async function question(p,index){await p.waitForFunction(index=>{const area=document.querySelector('.pet-duel-question-meta');const button=document.querySelector('.pet-duel-options>button');return area?.textContent.includes(`Câu ${index+1} / 5`)&&button&&!button.disabled},index)}
try{
 await Promise.all(pages.map((p,i)=>p.goto(`${origin}/__test/login?as=${['a','b','c'][i]}`)))
 await Promise.all(pages.map(p=>p.locator('.pet-room-connection.is-online').waitFor({state:'attached'})))
 await Promise.all(pages.map(async p=>{const x=p.getByRole('button',{name:'Đóng điểm danh',exact:true});try{await x.waitFor({timeout:1500});await x.click()}catch{}}))
 await a.waitForTimeout(1100)
 for(const [i,p]of pages.entries())assert.equal(await p.evaluate(async x=>(await fetch('/api/pet-room/move',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({x,y:66})})).status,50+i*4),200)
 await a.getByRole('button',{name:'Tương tác với Bình Mây',exact:true}).click();await a.getByRole('button',{name:/^Thách đấu/}).click()
 for(const label of ['Python','SQL','Đố mẹo','Thuật ngữ Data Analyst'])assert.equal(await a.getByRole('button',{name:label,exact:true}).count(),1)
 await a.getByRole('button',{name:'Thuật ngữ Data Analyst',exact:true}).click();await a.getByRole('button',{name:'Mời bạn chơi',exact:true}).click();await a.getByRole('heading',{name:'Đang chờ bạn ấy đồng ý'}).waitFor()
 const match=(await active(a)).matches[0];assert.equal((await state(c,match.id)).status,404);assert.equal((await state(b,match.id)).body.question,undefined)
 await incoming(b);await b.getByRole('button',{name:'Đồng ý chơi',exact:true}).click()
 await b.setViewportSize({width:390,height:844})
 for(let i=0;i<5;i++){
  await Promise.all([question(a,i),question(b,i)])
  assert.deepEqual(await a.locator('.pet-duel-options>button').allTextContents(),await b.locator('.pet-duel-options>button').allTextContents())
  assert.equal(await a.locator('.pet-duel-question').textContent(),await b.locator('.pet-duel-question').textContent())
  if(i===1){await a.screenshot({path:'/tmp/dua-pet-duel-quiz-desktop.png'});await b.screenshot({path:'/tmp/dua-pet-duel-quiz-mobile.png'})}
  await a.locator('.pet-duel-options>button').first().click()
  const hidden=(await state(b,match.id)).body;assert.equal(hidden.correctAnswer,undefined);assert.ok(hidden.players.every(p=>!('choice'in p)))
  await b.locator('.pet-duel-options>button').first().click()
 }
 await Promise.all([a,b].map(p=>p.locator('.pet-duel-result').waitFor()));assert.equal(await a.locator('.pet-duel-review article').count(),5)
 const resultA=(await state(a,match.id)).body,resultB=(await state(b,match.id)).body
 assert.equal(resultA.status,'finished');assert.equal(resultA.players[0].correct,resultA.players[1].correct);assert.ok(resultA.outcome==='draw'&&resultB.outcome==='draw'||resultA.outcome==='won'&&resultB.outcome==='lost')
 await a.getByRole('button',{name:'Mời một ván nữa',exact:true}).click();await a.getByRole('button',{name:/Oẳn tù tì/}).click();await a.getByRole('button',{name:'Mời bạn chơi',exact:true}).click()
 await close(b);await incoming(b);await b.getByRole('button',{name:'Đồng ý chơi',exact:true}).click()
 await a.waitForFunction(()=>{const b=document.querySelector('.pet-duel-options>button');return b&&!b.disabled});await a.getByRole('button',{name:'✊ Búa',exact:true}).click()
 await b.waitForFunction(()=>{const b=document.querySelector('.pet-duel-options>button');return b&&!b.disabled});await b.getByRole('button',{name:'✌️ Kéo',exact:true}).click()
 await a.getByRole('heading',{name:'Bạn thắng rồi!',exact:true}).waitFor();await b.getByRole('heading',{name:'Hẹn bạn ván sau!',exact:true}).waitFor();await a.screenshot({path:'/tmp/dua-pet-duel-rps-result.png'})
 await b.setViewportSize({width:320,height:844});assert.ok(await b.getByRole('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await b.screenshot({path:'/tmp/dua-pet-duel-result-320.png'})
 await a.getByRole('button',{name:'Mời một ván nữa',exact:true}).click();await a.getByRole('button',{name:'Mời bạn chơi',exact:true}).click();await close(b);await incoming(b);await b.getByRole('button',{name:'Để lần sau',exact:true}).click();await a.getByText('Bạn ấy hẹn một dịp khác.',{exact:true}).waitFor()
 assert.equal((await active(c)).matches.length,0);assert.deepEqual(errors,[])
 console.log('PASS: real recipient consent, four selectable banks, five shared quiz questions, hidden answers, final ranking, real RPS rock/scissors result, rematch, decline, third-party privacy and 390/320 layouts.')
}finally{await browser.close()}
